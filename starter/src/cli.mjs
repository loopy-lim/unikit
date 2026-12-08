import { parseArgs } from "node:util";
import { realpathSync, readFileSync, readdirSync } from "node:fs";
import { createInterface } from "node:readline/promises";
import { resolve } from "node:path";
import {
  plan,
  apply,
  json,
  projectRoot,
  readProject,
  result,
  run,
  stat,
} from "./files.mjs";
import { otaKeys, PLACEHOLDER_PUBKEY } from "../ota/index.mjs";
import { uiAdd } from "../registry/index.mjs";
import { transition } from "./transition.mjs";
import { adopt } from "./adopt.mjs";
import { resourceFiles } from "./resource.mjs";
import { files, generate, slug, validate } from "./project.mjs";

const help = `create-unikit [name] | unikit new [name]
  --toolchain vite|vite-plus --web vite|next [--libraries query,zustand,zod] [--mobile expo] [--desktop tauri] [--nsh]
  [--ota-url https://updates.example.com] --package-manager npm|bun --ui none|unikit|registry
  [--bridge rustra] [--scriptca] --example | --no-example --config <manifest.json> --skip-git --skip-install
unikit add ui|mobile|desktop|nsh|ota --url https://updates.example.com|rustra|scriptca|query|zustand|zod | migrate --toolchain vite-plus
unikit ota keys [tauri|nsh] [--force] | deploy | publish|list|activate expo|tauri|nsh [--platform android|ios] [--channel NAME] [--build N] [--id ID] [--notes TEXT] [--dry-run]
unikit generate|g feature|module|component|screen|hook|service|repository|resource|query|store NAME [--feature NAME]
unikit ui add button\nunikit init | info | config | doctor | codegen [rustra|scriptca]\nunikit dev|build [web|mobile|desktop|nsh] | test | check
  --dry-run --no-interactive --json; --force permits overwriting conflicting template files`;
const bools = [
  "nsh",
  "scriptca",
  "skip-git",
  "skip-install",
  "dry-run",
  "no-interactive",
  "force",
  "json",
  "example",
  "no-example",
  "no-activate",
  "skip-export",
  "help",
];
const strings = [
  "libraries",
  "bridge",
  "mobile",
  "desktop",
  "toolchain",
  "web",
  "package-manager",
  "ui",
  "feature",
  "config",
  "ota-url",
  "url",
  "platform",
  "channel",
  "dir",
  "notes",
  "version",
  "build",
  "arch",
  "id",
];
async function newConfig(name, v) {
  const seed = v.config
    ? validate(JSON.parse(readFileSync(v.config, "utf8")))
    : {};
  if (seed.layout === "existing")
    throw Error("Use init to adopt an existing app, not new");
  const prompt =
    process.stdin.isTTY &&
    process.stdout.isTTY &&
    !v["no-interactive"] &&
    !v.json &&
    !v.config
      ? createInterface({ input: process.stdin, output: process.stdout })
      : null;
  async function get(label, value, fallback) {
    return (
      value ??
      (prompt
        ? (await prompt.question(`${label} [${fallback}]: `)).trim() || fallback
        : fallback)
    );
  }
  async function yes(label, value, fallback) {
    const choice = await get(label, value, fallback ? "yes" : "no");
    if (!["yes", "no"].includes(choice))
      throw Error(`${label}: expected yes or no`);
    return choice === "yes";
  }
  try {
    if (v.bridge && v.bridge !== "rustra")
      throw Error("Only --bridge rustra is supported");
    const framework = await get(
      "Web: vite / next",
      v.web ??
        (seed.platforms
          ? seed.platforms.web === "nextjs"
            ? "next"
            : "vite"
          : undefined),
      "vite",
    );
    if (!["vite", "next"].includes(framework))
      throw Error("Expected --web vite or next");
    const selected = await get(
      "Libraries (comma-separated query,zustand,zod or none)",
      v.libraries ?? seed.libraries?.join(","),
      "none",
    );
    const libraries = selected === "none" ? [] : selected.split(",");
    if (v.example && v["no-example"]) throw Error("Conflicting example flags");
    const extras = { ...seed.platforms };
    for (const [key, adapter] of [
      ["mobile", "expo"],
      ["desktop", "tauri"],
    ]) {
      if (v[key] && v[key] !== adapter)
        throw Error(`Expected --${key} ${adapter}`);
      if (
        await yes(
          `Include ${adapter}? yes / no`,
          v[key] || extras[key] ? "yes" : undefined,
          false,
        )
      )
        extras[key] = adapter;
    }
    if (
      await yes(
        "Include NSH native app? yes / no",
        v.nsh || extras.nsh ? "yes" : undefined,
        false,
      )
    )
      extras.nsh = "nsh";
    const otaUrl = await get(
      "OTA updates origin (https://host, blank to skip)",
      v["ota-url"] ?? seed.ota?.url,
      "",
    );
    const rustra = await yes(
      "Include Rustra native consumer? yes / no",
      v.bridge || seed.rustra ? "yes" : undefined,
      false,
    );
    const scriptca = await yes(
      "Include Scriptca native consumer? yes / no",
      v.scriptca || seed.scriptca ? "yes" : undefined,
      false,
    );
    const c = validate({
      ...(seed.features && { features: true }),
      ...(libraries.length && { libraries }),
      ...(rustra && { rustra }),
      ...(scriptca && { scriptca }),
      ...(otaUrl && { ota: { url: otaUrl } }),
      schemaVersion: 1,
      templateVersion: "0.1.0",
      migrationVersion: 1,
      name: await get("Project name", name ?? seed.name, "my-app"),
      toolchain: await get(
        "Toolchain: vite / vite-plus",
        v.toolchain ?? seed.toolchain,
        "vite",
      ),
      packageManager: await get(
        "Package manager: npm / bun",
        v["package-manager"] ?? seed.packageManager,
        "npm",
      ),
      platforms: {
        ...extras,
        web: framework === "vite" ? "vite-react" : "nextjs",
      },
      ui: await get("UI: none / unikit / registry", v.ui ?? seed.ui, "none"),
      example: await yes(
        "Include Notes example? yes / no",
        v.example
          ? "yes"
          : v["no-example"]
            ? "no"
            : seed.example === undefined
              ? undefined
              : seed.example
                ? "yes"
                : "no",
        false,
      ),
    });
    return [
      c,
      await yes(
        "Initialize Git? yes / no",
        v["skip-git"] ? "no" : undefined,
        true,
      ),
    ];
  } finally {
    prompt?.close();
  }
}
export async function main(args) {
  const {
    values: v,
    positionals: [command, ...parts],
  } = parseArgs({
    args,
    allowPositionals: true,
    options: Object.fromEntries([
      ...bools.map((k) => [k, { type: "boolean" }]),
      ...strings.map((k) => [k, { type: "string" }]),
    ]),
  });
  if (v.help || !command) return console.log(help);
  const machine = v.json,
    out = (x) =>
      console.log(machine || typeof x !== "string" ? json(x).trimEnd() : x);
  const allowed =
    {
      ui: ["force", "skip-install"],
      new: [
        "libraries",
        "bridge",
        "scriptca",
        "mobile",
        "desktop",
        "nsh",
        "config",
        "package-manager",
        "web",
        "ui",
        "toolchain",
        "example",
        "no-example",
        "skip-install",
        "skip-git",
        "ota-url",
      ],
      add: ["skip-install", "force", "ui", "url"],
      ota: [
        "force",
        "skip-export",
        "no-activate",
        "platform",
        "channel",
        "dir",
        "notes",
        "version",
        "build",
        "arch",
        "id",
      ],
      migrate: ["toolchain", "skip-install", "force"],
      generate: ["feature", "force", "skip-install"],
      g: ["feature", "force", "skip-install"],
    }[command] ?? [];
  for (const key of Object.keys(v))
    if (
      ![
        "no-interactive",
        "json",
        ...([
          "ui",
          "new",
          "init",
          "add",
          "migrate",
          "generate",
          "g",
          "ota",
        ].includes(command)
          ? ["dry-run"]
          : []),
        ...allowed,
      ].includes(key)
    )
      throw Error(`--${key} is not valid for ${command}`);
  let root = realpathSync("."),
    changes,
    c,
    git = false,
    install = false;
  if (command === "init" && !parts.length) {
    ({ c, changes } = adopt(root));
  } else if (command === "new") {
    if (parts.length > 1) throw Error("Expected one project name");
    [c, git] = await newConfig(parts[0], v);
    root = projectRoot(root, c.name);
    if (stat(root) && (!stat(root).isDirectory() || readdirSync(root).length))
      throw Error("New project requires a new or empty directory");
    changes = plan(root, files(c));
    install = true;
  } else {
    if (
      ![
        "ui",
        "info",
        "config",
        "doctor",
        "codegen",
        "dev",
        "build",
        "check",
        "test",
        "add",
        "migrate",
        "g",
        "generate",
        "ota",
      ].includes(command)
    )
      throw Error(`Unsupported command: ${command}`);
    const raw = readProject(root, "unikit.config.json");
    if (!raw) throw Error("Run this command at a Starter project root");
    c = validate(JSON.parse(raw));
    if (command === "ui" && parts.length === 2 && parts[0] === "add")
      return out(await uiAdd(root, c, parts[1], v));
    if (command === "ota") {
      const [action, target] = parts;
      if (!c.ota)
        throw Error("Run unikit add ota --url https://<origin> first");
      if (
        action === "keys" &&
        (parts.length === 1 ||
          (parts.length === 2 && ["tauri", "nsh"].includes(target)))
      )
        return out(
          otaKeys(root, c, { force: v.force, target }, machine),
        );
      const managed = ["publish", "list", "activate"].includes(action);
      if (
        !(action === "deploy" && parts.length === 1) &&
        !(managed && parts.length === 2 && ["expo", "tauri", "nsh"].includes(target))
      )
        throw Error(
          "Expected unikit ota keys [tauri|nsh], deploy, or publish|list|activate expo|tauri|nsh",
        );
      const pass = [];
      for (const key of [
        "platform",
        "channel",
        "dir",
        "notes",
        "version",
        "build",
        "arch",
        "id",
      ])
        if (v[key] !== undefined) pass.push(`--${key}`, v[key]);
      for (const key of ["skip-export", "no-activate", "dry-run"])
        if (v[key]) pass.push(`--${key}`);
      const args = ["run", action, "--", ...(managed ? [target] : []), ...pass];
      if (!managed || !machine)
        return run(c.packageManager, args, resolve(root, "updates"), machine);
      return out(
        result(
          run(c.packageManager, args, resolve(root, "updates"), false, true),
        ),
      );
    }
    if (["info", "config"].includes(command) && !parts.length) return out(c);
    if (command === "doctor" && !parts.length) {
      const expectedFiles = files(c);
      const missing = Object.keys(expectedFiles).filter(
        (key) => readProject(root, key) === null,
      );
      const issues = [];
      if (
        c.layout === "existing" &&
        !JSON.parse(
          readProject(root, "package.json") ?? "{}",
        ).workspaces?.includes("apps/*")
      )
        issues.push("package.json: missing apps/* workspace");
      if (c.ota && c.platforms.desktop) {
        const config = JSON.parse(
          readProject(root, "apps/desktop/src-tauri/tauri.conf.json") ?? "{}",
        );
        if (config.plugins?.updater?.pubkey === PLACEHOLDER_PUBKEY)
          issues.push(
            "apps/desktop/src-tauri/tauri.conf.json: updater pubkey is the template placeholder (run unikit ota keys)",
          );
      }
      if (c.ota && c.platforms.nsh) {
        const config = JSON.parse(
          readProject(root, "apps/nsh/nsh.json") ?? "{}",
        );
        if (
          config.updater?.publicKey === PLACEHOLDER_PUBKEY ||
          config.updater?.packages?.roots?.includes(PLACEHOLDER_PUBKEY)
        )
          issues.push(
            "apps/nsh/nsh.json: updater public key or package root is the template placeholder (run unikit ota keys)",
          );
      }
      for (const path of Object.keys(expectedFiles).filter(
        (k) => k === "package.json" || k.endsWith("/package.json"),
      )) {
        const actual = JSON.parse(readProject(root, path) ?? "{}"),
          expected = JSON.parse(expectedFiles[path]);
        for (const section of ["dependencies", "devDependencies", "scripts"])
          for (const [k, val] of Object.entries(expected[section] ?? {}))
            if (actual[section]?.[k] !== val)
              issues.push(`${path}: ${section}.${k}`);
      }
      out({ ok: !missing.length && !issues.length, missing, issues });
      if (missing.length || issues.length) process.exitCode = 1;
      return;
    }
    if (command === "codegen") {
      const targets = ["rustra", "scriptca"].filter(
        (k) => c[k] && (!parts.length || parts.join(" ") === k),
      );
      if (!targets.length)
        throw Error("No matching native integration enabled");
      for (const key of targets)
        run(
          "bun",
          ["run", key === "rustra" ? "setup" : "build"],
          resolve(root, "native", key),
          machine,
        );
      return out({ generated: targets });
    }
    if (
      ["dev", "build"].includes(command) &&
      parts.length === 1 &&
      ["mobile", "desktop", "nsh"].includes(parts[0]) &&
      c.platforms[parts[0]]
    )
      return run(
        c.packageManager,
        ["run", command],
        resolve(root, "apps", parts[0]),
        machine,
      );
    if (
      ["dev", "build", "check", "test"].includes(command) &&
      (!parts.length || parts.join(" ") === "web")
    )
      return run(c.packageManager, ["run", command], root, machine);
    if (["generate", "g"].includes(command) && parts.length === 2) {
      const overlay = ["resource", "store", "query"].includes(parts[0])
        ? resourceFiles(...parts, v.feature, c)
        : generate(...parts, v.feature);
      if (
        v.feature &&
        readProject(
          root,
          `packages/features/src/${slug(v.feature)}/index.ts`,
        ) === null
      )
        throw Error("Generate the parent feature first");
      const old = files(c);
      if (!c.example && !c.features && !c.libraries?.length)
        c = { ...c, features: true };
      changes = transition(root, old, files(c), raw, overlay, v.force);
      install = changes.some((x) => x.key.endsWith("package.json"));
    } else if (
      (command === "add" &&
        [
          "mobile",
          "desktop",
          "nsh",
          "ui",
          "ota",
          "rustra",
          "scriptca",
          "query",
          "zustand",
          "zod",
        ].includes(parts.join(" "))) ||
      (command === "migrate" && !parts.length && v.toolchain === "vite-plus")
    ) {
      if (v.ui && (parts[0] !== "ui" || !["unikit", "registry"].includes(v.ui)))
        throw Error("--ui unikit|registry applies only to add ui");
      if (v.url && parts[0] !== "ota")
        throw Error("--url applies only to add ota");
      const old = files(c);
      if (command === "migrate") c = { ...c, toolchain: "vite-plus" };
      else if (["query", "zustand", "zod"].includes(parts[0]))
        c = {
          ...c,
          libraries: [...new Set([...(c.libraries ?? []), parts[0]])],
        };
      else if (["rustra", "scriptca"].includes(parts[0]))
        c = { ...c, [parts[0]]: true };
      else if (parts[0] === "ui")
        c = { ...c, ui: v.ui ?? (c.ui === "registry" ? "registry" : "unikit") };
      else if (parts[0] === "ota") {
        let url = v.url;
        if (
          !url &&
          process.stdin.isTTY &&
          process.stdout.isTTY &&
          !v["no-interactive"] &&
          !v.json
        ) {
          const prompt = createInterface({
            input: process.stdin,
            output: process.stdout,
          });
          try {
            url = (
              await prompt.question("OTA updates origin (https://host): ")
            ).trim();
          } finally {
            prompt.close();
          }
        }
        if (!url)
          throw Error("add ota requires --url https://<updates-origin>");
        c = { ...c, ota: { url } };
      } else
        c = {
          ...c,
          platforms: {
            ...c.platforms,
            [parts[0]]:
              parts[0] === "desktop"
                ? "tauri"
                : parts[0] === "nsh"
                  ? "nsh"
                  : "expo",
          },
        };
      changes = transition(root, old, files(c), raw, {}, v.force);
      install = !["rustra", "scriptca"].includes(parts[0]);
    } else throw Error(`Invalid arguments for ${command}; see --help`);
  }
  const nativeInstalls = v["skip-install"]
    ? []
    : ["rustra", "scriptca"].filter(
        (k) =>
          c[k] && (command === "new" || (command === "add" && parts[0] === k)),
      );
  const summary = {
    root,
    nativeInstalls,
    dryRun: !!v["dry-run"],
    files: changes.map((c) => c.key),
    install: install && !v["skip-install"],
    git,
  };
  if (!v["dry-run"]) {
    apply(root, changes);
    if (git) run("git", ["init", "--quiet"], root, machine);
    if (summary.install) run(c.packageManager, ["install"], root, machine);
    for (const key of nativeInstalls)
      run("bun", ["install"], resolve(root, "native", key), machine);
  }
  out(summary);
}
export function entry(args) {
  main(args).catch((e) => {
    console.error(
      args.includes("--json")
        ? JSON.stringify({ error: e.message })
        : e.message,
    );
    process.exitCode = 1;
  });
}
