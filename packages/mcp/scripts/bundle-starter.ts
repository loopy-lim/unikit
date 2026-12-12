import { cpSync, mkdirSync, rmSync } from "node:fs";
import { fileURLToPath } from "node:url";

const source = new URL("../../../starter/", import.meta.url);
const target = new URL("../dist/starter/", import.meta.url);
rmSync(target, { recursive: true, force: true });
mkdirSync(target, { recursive: true });
for (const path of [
  "package.json",
  "bin",
  "src",
  "templates",
  "native",
  "ota",
  "next",
  "registry",
]) {
  cpSync(fileURLToPath(new URL(path, source)), new URL(path, target), {
    recursive: true,
  });
}
