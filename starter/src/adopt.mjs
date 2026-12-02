import { json, plan, readProject, stat } from "./files.mjs";
import { resolve } from "node:path";
import { validate } from "./project.mjs";

export function adopt(root) {
  const raw = readProject(root, "package.json");
  if (!raw) throw Error("init expects a Vite React project with package.json");
  const pkg = JSON.parse(raw),
    deps = { ...pkg.devDependencies, ...pkg.dependencies };
  const locks = [
    "bun.lock",
    "bun.lockb",
    "package-lock.json",
    "pnpm-lock.yaml",
    "yarn.lock",
  ].filter((k) => stat(resolve(root, k)));
  if (
    !deps.vite ||
    !deps.react ||
    !deps["react-dom"] ||
    !pkg.scripts?.dev ||
    !pkg.scripts?.build ||
    !readProject(root, "index.html")
  )
    throw Error("Not a supported standalone Vite React app");
  if (
    locks.length > 1 ||
    locks.some((k) => ["pnpm-lock.yaml", "yarn.lock"].includes(k))
  )
    throw Error("Ambiguous or unsupported package manager");
  if (
    pkg.workspaces &&
    (!Array.isArray(pkg.workspaces) ||
      !pkg.workspaces.every((x) => typeof x === "string"))
  )
    throw Error("Unsupported workspace configuration");
  const pm =
    pkg.packageManager?.split("@")[0] ??
    (locks[0]?.startsWith("bun") ? "bun" : "npm");
  const c = validate({
    schemaVersion: 1,
    migrationVersion: 1,
    templateVersion: "0.1.0",
    layout: "existing",
    name: pkg.name,
    toolchain: "vite",
    packageManager: pm,
    platforms: { web: "vite-react" },
    ui: "none",
    example: false,
  });
  const orig = readProject(root, "unikit.config.json");
  if (orig && validate(JSON.parse(orig)).layout === "existing")
    return { c, changes: [] };
  const workspace = [...new Set([...(pkg.workspaces ?? []), "apps/*"])];
  const expected = { "package.json": raw };
  const files = { "unikit.config.json": json(c) };
  if (workspace.length !== pkg.workspaces?.length)
    files["package.json"] = json({ ...pkg, workspaces: workspace });
  if (readProject(root, "AGENTS.md") === null)
    files["AGENTS.md"] =
      "Keep the existing Vite app and its build scripts in place. Add Expo under apps/mobile with unikit add mobile. Wire platform-specific services at app entry points.\n";
  return { c, changes: plan(root, files, expected) };
}
