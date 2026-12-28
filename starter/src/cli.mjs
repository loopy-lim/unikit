import { spawnSync } from "node:child_process";
import { parseArgs } from "node:util";
import { realpathSync, readFileSync, readdirSync } from "node:fs";
import { createInterface } from "node:readline/promises";
import { isAbsolute, resolve } from "node:path";
import { createRequire } from "node:module";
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
import { files, generate, platformComponent, slug, validate } from "./project.mjs";

const help = `create-unikit [name] | unikit new [name]
  --toolchain vite|vite-plus --web vite|next [--libraries query,zustand,zod] [--mobile expo] [--desktop tauri] [--nsh]
  [--ota-url https://updates.example.com] --package-manager npm|bun --ui none|unikit|registry
  [--bridge rustra] [--scriptca] [--shared] --example | --no-example --config <manifest.json> --skip-git --skip-install
unikit add shared|nsh-ui|ui|mobile|desktop|nsh|ota --url https://updates.example.com|rustra|scriptca|query|zustand|zod | migrate --toolchain vite-plus
unikit ota keys [tauri|nsh] [--force] | deploy | publish|list|activate expo|tauri|nsh [--platform android|ios] [--channel NAME] [--build N] [--id ID] [--notes TEXT] [--dry-run]
unikit engine <doctor|dev|build|run|package|link> [project] [engine options]
unikit generate|g feature|module|component|screen|hook|service|repository|resource|query|store NAME [--feature NAME] [--platform mobile|nsh]
unikit ui add button\nunikit init | info | config | doctor [--runtime] | codegen [rustra|scriptca]\nunikit dev|build [web|mobile|desktop|nsh|all] | test | check
  --dry-run --no-interactive --json; --force permits overwriting conflicting template files`;
const bools = [
  "runtime",
  "shared",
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
function checkNshUi(root) {
  const archive = "vendor/unikit-ui.tgz";
  if (!stat(resolve(root, "vendor"))?.isDirectory() || !stat(resolve(root, archive))?.isFile())
    throw Error(`Provide a trusted ${archive} with the /nsh export`);
  const extract = (path) => {
    const result = spawnSync("tar", ["-xOzf", archive, `package/${path}`], {
      cwd: root, encoding: "utf8", timeout: 10000, maxBuffer: 1024 * 1024,
    });
    if (result.error || result.status !== 0 || !result.stdout.trim())
      throw Error(`Cannot read ${path} from ${archive} with tar`);
    return result.stdout;
  };
  const pkg = JSON.parse(extract("package.json"));
  if (pkg.name !== "@unikit-bridge/ui" || pkg.exports?.["./nsh"] !== "./nsh/index.tsx")
    throw Error(`${archive} must contain @unikit-bridge/ui with the /nsh export`);
  extract("nsh/index.tsx");
}
async function newConfig(name, v) {
  const seed = v.config
    ? validate(JSON.parse(readFileSync(v.config, "utf8")))
    : {};
  if (seed.nshUi && !v["skip-install"] && !v["dry-run"])
    throw Error("Replay with --skip-install, restore vendor/unikit-ui.tgz, then install dependencies");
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
      ...((v.shared || seed.shared) && { shared: true }),
      ...(seed.nshUi && { nshUi: true }),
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
        v.shared && rustra && extras.mobile ? "bun" : "npm",
      ),
      platforms: {
        ...extras,
        web: framework === "vite" ? "vite-react" : "nextjs",
      },
      ui: await get("UI: none / unikit / registry", v.ui ?? (v.shared ? "unikit" : seed.ui), "none"),
      example: await yes(
        "Include Notes example? yes / no",
        v.example || (v.shared && !v["no-example"])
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
function engine(args) {
  let cli = process.env.UNIKIT_ENGINE_CLI;
  if (cli && !isAbsolute(cli)) throw Error("UNIKIT_ENGINE_CLI must be an absolute path");
  if (!cli) {
    try {
      cli = createRequire(resolve("package.json")).resolve("@unikit-bridge/engine/bin/unikit-engine.mjs");
    } catch (error) {
      if (error.code !== "MODULE_NOT_FOUND") throw error;
      throw Error("Install @unikit-bridge/engine in the current project or set UNIKIT_ENGINE_CLI");
    }
  }
  const child = spawnSync(process.execPath, [cli, ...args], { stdio: "inherit" });
  if (child.error) throw child.error;
  process.exitCode = child.status ?? 1;
}

export async function main(args) {
  if (args[0] === "engine") return engine(args.slice(1));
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
        "shared",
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
      doctor: ["runtime"],
      generate: ["feature", "platform", "force", "skip-install"],
      g: ["feature", "platform", "force", "skip-install"],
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
      if (c.nshUi) {
        try { checkNshUi(root); } catch (error) { issues.push(error.message); }
      }
      if (expectedFiles["apps/mobile/unikit.json"] && !readProject(root, "apps/mobile/generated/react-native.ts"))
        issues.push("Run unikit codegen rustra before building the mobile app");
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
      const tools = {};
      if (v.runtime) {
        const required = new Set([c.packageManager]);
        if (c.rustra || c.scriptca) required.add("bun");
        if (c.rustra || c.platforms.desktop) required.add("cargo");
        if (c.platforms.nsh) required.add("nsh");
        for (const tool of required) {
          const probe = spawnSync(tool, ["--version"], {
            encoding: "utf8", timeout: 10000,
            shell: process.platform === "win32" && tool === "npm",
          });
          tools[tool] = probe.stdout?.trim() || null;
          if (probe.status !== 0) issues.push(`${tool} --version failed`);
        }
        if (tools.nsh && /^nsh 0\.[0-7]\./.test(tools.nsh))
          issues.push("Use NSH 0.8.1 or newer for the generated templates");
      }
      out({ ok: !missing.length && !issues.length, missing, issues, ...(v.runtime && { tools }) });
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
          ["run", key === "rustra" ? "setup" : c.shared ? "build:all" : "build"],
          resolve(root, "native", key),
          machine,
        );
      if (targets.includes("rustra") && c.shared && c.platforms.mobile && c.packageManager === "bun") {
        run("bun", ["run", "codegen"], resolve(root, "apps/mobile"), machine);
        run("bun", ["install"], root, machine);
        targets.push("mobile");
      }
      return out({ generated: targets });
    }
    if (["dev", "build"].includes(command) && parts.length === 1 && parts[0] === "all") {
      const targets = ["web", "mobile", "desktop", "nsh"].filter(key => c.platforms[key] && !(key === "web" && c.platforms.desktop));
      if (command === "dev" && targets.length > 1) {
        const commands = targets.map(key => key === "web" ? `${c.packageManager} run dev` : `cd apps/${key} && ${c.packageManager} run dev`);
        const args = ["mprocs@0.9.6", "--names", targets.join(","), ...commands];
        return c.packageManager === "bun"
          ? run("bun", ["x", ...args], root, machine)
          : run("npm", ["exec", "--yes", "--", ...args], root, machine);
      }
      for (const key of targets) {
        run(c.packageManager, ["run", command], key === "web" ? root : resolve(root, "apps", key), machine);
      }
      return;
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
      const overlay = v.platform !== undefined
        ? platformComponent(c, parts[0], parts[1], v.platform, v.feature)
        : ["resource", "store", "query"].includes(parts[0])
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
      if (!v.platform && !c.example && !c.features && !c.libraries?.length)
        c = { ...c, features: true };
      changes = transition(root, old, files(c), raw, overlay, v.force);
      install = changes.some((x) => x.key.endsWith("package.json"));
    } else if (
      (command === "add" &&
        [
          "mobile",
          "desktop",
          "nsh",
          "shared",
          "nsh-ui",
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
      else if (parts[0] === "nsh-ui") {
        if (!c.platforms.nsh) throw Error("Run add nsh first");
        checkNshUi(root);
        c = { ...c, nshUi: true };
      } else if (parts[0] === "shared") {
        if (!c.example || c.ui === "registry")
          throw Error("add shared requires a Vite Notes example without registry UI");
        c = { ...c, shared: true, ui: "unikit" };
      } else if (["rustra", "scriptca"].includes(parts[0]))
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
      install = !["rustra", "scriptca"].includes(parts[0]) || changes.some(x => x.key.startsWith("apps/") && x.key.endsWith("/package.json"));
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
