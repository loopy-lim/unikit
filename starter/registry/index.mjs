import { spawnSync } from "node:child_process";
import { mkdtempSync, readdirSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { apply, json, plan, readProject } from "../src/files.mjs";

const webDir = "apps/web/";
const components = json({
  $schema: "https://ui.shadcn.com/schema.json",
  style: "new-york",
  rsc: false,
  tsx: true,
  tailwind: {
    config: "",
    css: "src/unikit.css",
    baseColor: "neutral",
    cssVariables: true,
  },
  aliases: {
    components: "@/components",
    ui: "@/components/ui",
    utils: "@/lib/utils",
    lib: "@/lib",
    hooks: "@/hooks",
  },
});
const paths = { "@/*": ["./src/*"] };
const outputs = ["src/components/unikit/button.tsx", "src/lib/utils.ts"];
const dependencies = [
  "@unikit-bridge/ui",
  "class-variance-authority",
  "clsx",
  "tailwind-merge",
  "tailwindcss",
  "cn",
];

function supported(c) {
  if (c.ui !== "registry" || c.platforms?.web !== "vite-react" || c.layout)
    throw Error(
      "Registry requires a generated Vite web project with --ui registry",
    );
}

export function registryFiles(c, web) {
  supported(c);
  const pkg = JSON.parse(web[webDir + "package.json"]);
  pkg.dependencies.cn = "0.5.2";
  const ts = JSON.parse(web[webDir + "tsconfig.json"]);
  ts.compilerOptions.paths = paths;
  return {
    [webDir + "components.json"]: components,
    [webDir + "package.json"]: json(pkg),
    [webDir + "tsconfig.json"]: json(ts),
    [webDir + "vite.config.ts"]:
      `import { fileURLToPath } from 'node:url';\n${web[webDir + "vite.config.ts"].replace("defineConfig({", `defineConfig({ resolve: { alias: { '@': fileURLToPath(new URL('./src', import.meta.url)) } },`)}`,
  };
}

function verifyStage(stage, allowed, dir = "") {
  for (const entry of readdirSync(join(stage, dir), { withFileTypes: true })) {
    const key = dir ? `${dir}/${entry.name}` : entry.name;
    if (entry.isDirectory() && key === "node_modules") continue;
    if (entry.isDirectory()) verifyStage(stage, allowed, key);
    else if (!entry.isFile() || !allowed.has(key))
      throw Error(`Unexpected registry output: ${key}`);
  }
}

export async function uiAdd(root, c, item, flags = {}) {
  supported(c);
  if (item !== "button")
    throw Error("Only the UniKit registry item button is supported");
  if (readProject(root, webDir + "components.json") !== components)
    throw Error("Custom components.json is unsupported by ui add");
  const pkg = JSON.parse(readProject(root, webDir + "package.json"));
  if (
    dependencies.some(
      (name) => !(pkg?.dependencies?.[name] || pkg?.devDependencies?.[name]),
    )
  )
    throw Error("Missing registry dependencies in apps/web/package.json");
  const stage = mkdtempSync(join(tmpdir(), "unikit-ui-"));
  try {
    const seed = {
      ".npmrc":
        "ignore-scripts=true\nlegacy-peer-deps=true\npackage-lock-only=true\n",
      "components.json": components,
      "tsconfig.json": json({ compilerOptions: { paths } }),
      "src/unikit.css": "",
      "package.json": json({
        private: true,
        dependencies: { vite: "8.4.1", tailwindcss: "4.3.5" },
      }),
    };
    apply(stage, plan(stage, seed));
    const run = spawnSync(
      "npm",
      [
        "exec",
        "--yes",
        "--package=shadcn@4.23.1",
        "--",
        "shadcn",
        "add",
        "--yes",
        "https://ui.ll3.kr/r/button.json",
      ],
      {
        cwd: stage,
        encoding: "utf8",
        stdio: ["ignore", "pipe", "pipe"],
        timeout: 120000,
        shell: process.platform === "win32",
        env: { ...process.env, CI: "1", npm_config_ignore_scripts: "true" },
      },
    );
    if (run.error || run.status !== 0)
      throw Error(
        `shadcn add failed: ${run.error?.message ?? (run.stderr || run.stdout).trim()}`,
      );
    verifyStage(
      stage,
      new Set([...Object.keys(seed), "package-lock.json", ...outputs]),
    );
    const staged = JSON.parse(readProject(stage, "package.json"));
    if (
      Object.keys({ ...staged.dependencies, ...staged.devDependencies }).some(
        (name) => name !== "vite" && !dependencies.includes(name),
      ) ||
      readProject(stage, "src/unikit.css") !== ""
    )
      throw Error("Registry item now requires additional setup");
    const files = Object.fromEntries(
      outputs.map((key) => {
        const source = readProject(stage, key);
        if (!source) throw Error(`Missing shadcn output: ${key}`);
        return [webDir + key, source];
      }),
    );
    const changes = plan(root, files, {}, !!flags.force);
    if (!flags["dry-run"]) apply(root, changes);
    return {
      root,
      dryRun: !!flags["dry-run"],
      files: changes.map((x) => x.key),
      install: false,
      git: false,
    };
  } finally {
    rmSync(stage, { recursive: true, force: true });
  }
}
