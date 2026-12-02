import { readFileSync } from "node:fs";

const templates = {
  rustra: [
    ".gitignore",
    "Cargo.toml",
    "package.json",
    "tsconfig.json",
    "unikit.json",
    "src/lib.rs",
    "src/main.rs",
    "src/bin/generate.rs",
    "src/index.ts",
  ],
  scriptca: [
    ".gitignore",
    "README.md",
    "package.json",
    "scriptcable.config.ts",
    "tsconfig.json",
    "src/core.ts",
    "src/main.ts",
  ],
};

export function nativeFiles(c) {
  const files = {};
  for (const [name, paths] of Object.entries(templates)) {
    if (c[name] !== true) continue;
    for (const path of paths) {
      const template = new URL(
        `./templates/${name}/${path}.tpl`,
        import.meta.url,
      );
      files[`native/${name}/${path}`] = readFileSync(template, "utf8");
    }
  }
  return files;
}
