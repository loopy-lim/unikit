import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import {
  mkdirSync,
  mkdtempSync,
  readFileSync,
  readdirSync,
  rmSync,
  writeFileSync,
} from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import test from "node:test";
import { webFiles } from "../templates/web.mjs";

for (const toolchain of ["vite", "vite-plus"]) {
  for (const example of [false, true]) {
    test(`${toolchain}: UI addition preserves app and feature source (example=${example})`, () => {
      const config = {
        name: "sample",
        toolchain,
        example,
        packageManager: "npm",
      };
      const plain = webFiles({ ...config, ui: "none" });
      const kit = webFiles({ ...config, ui: "unikit" });
      assert.equal(
        Object.keys(plain).some((path) =>
          path.startsWith("packages/features/"),
        ),
        example,
      );
      assert.deepEqual(
        Object.keys(plain)
          .filter((path) => kit[path] !== plain[path])
          .sort(),
        [
          "apps/web/package.json",
          "apps/web/src/Action.jsx",
          "apps/web/vite.config.ts",
        ],
      );
      assert.match(
        kit["apps/web/src/Action.jsx"],
        /import \{ Button \} from "@unikit-bridge\/ui"/,
      );
      assert.ok(!JSON.stringify(plain).includes("@unikit-bridge/ui"));
    });
  }
  for (const ui of ["none", "unikit"]) {
    const packageManager = ui === "none" ? "npm" : "bun";
    test(
      `${toolchain}/${packageManager}/${ui}: install, check, test CRUD and build consumer`,
      {
        skip: !process.env.UNIKIT_WEB_INTEGRATION,
      },
      (t) => {
        const dir = mkdtempSync(join(tmpdir(), "unikit-web-"));
        t.after(() => rmSync(dir, { recursive: true, force: true }));
        const files = webFiles({
          name: "web-fixture",
          toolchain,
          packageManager,
          example: true,
          ui,
        });
        files["package.json"] = JSON.stringify({
          name: "web-fixture",
          private: true,
          workspaces: ["apps/*", "packages/*"],
        });
        for (const [path, text] of Object.entries(files)) {
          mkdirSync(dirname(join(dir, path)), { recursive: true });
          writeFileSync(join(dir, path), text);
        }
        const web = join(dir, "apps/web");
        execFileSync(packageManager, ["install"], {
          cwd: dir,
          stdio: "inherit",
        });
        for (const script of ["check", "test", "build"]) {
          execFileSync(packageManager, ["run", script], {
            cwd: web,
            stdio: "inherit",
          });
        }
        const assets = join(web, "dist/assets");
        const css = readFileSync(
          join(
            assets,
            readdirSync(assets).find((name) => name.endsWith(".css")),
          ),
          "utf8",
        );
        if (ui === "unikit") assert.match(css, /\.bg-primary\{/);
      },
    );
  }
}
