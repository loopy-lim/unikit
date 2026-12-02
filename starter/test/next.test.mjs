import assert from "node:assert/strict";
import test from "node:test";
import { nextFiles } from "../next/index.mjs";
import { webFiles } from "../templates/web.mjs";

for (const ui of ["none", "unikit"])
  for (const example of [false, true]) {
    test(`Next App Router: ${ui} UI, Notes ${example ? "enabled" : "disabled"}`, () => {
      const c = { ui, example };
      const files = nextFiles(c);
      const pkg = JSON.parse(files["apps/web/package.json"]);
      assert.equal(pkg.scripts.dev, "next dev");
      assert.equal(pkg.scripts.build, "next build");
      assert.ok(pkg.dependencies.next);
      assert.ok(!pkg.devDependencies.vite);
      assert.ok(
        !files["apps/web/index.html"] && !files["apps/web/src/main.tsx"],
      );
      assert.match(files["apps/web/app/layout.tsx"], /<html lang="en">/);
      assert.match(files["apps/web/app/page.tsx"], /<App \/>/);
      for (const name of ["page.tsx", "layout.tsx"])
        assert.doesNotMatch(files[`apps/web/app/${name}`], /use client/);
      assert.match(files["apps/web/src/App.tsx"], /^"use client"/);
      assert.equal(
        Boolean(pkg.dependencies["@unikit-bridge/ui"]),
        ui === "unikit",
      );
      assert.equal(
        files["apps/web/src/Action.jsx"].includes("@unikit-bridge/ui"),
        ui === "unikit",
      );
      assert.equal(
        Boolean(files["apps/web/postcss.config.mjs"]),
        ui === "unikit",
      );
      assert.equal(Boolean(pkg.dependencies["@starter/features"]), example);
      assert.equal(Boolean(files["apps/web/src/browser-notes.ts"]), example);
      assert.equal(
        files["packages/features/src/notes/index.ts"],
        webFiles(c)["packages/features/src/notes/index.ts"],
      );
    });
  }
