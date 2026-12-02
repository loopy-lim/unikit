import test from "node:test";
import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import { mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { webFiles } from "../templates/web.mjs";
import { registryFiles, uiAdd } from "../registry/index.mjs";
import { apply, plan, readProject } from "../src/files.mjs";

const config = {
  toolchain: "vite",
  platforms: { web: "vite-react" },
  ui: "registry",
  example: false,
};
function fixture(t) {
  const root = mkdtempSync(join(tmpdir(), "registry-test-"));
  t.after(() => rmSync(root, { recursive: true, force: true }));
  const web = webFiles({ ...config, ui: "unikit" });
  apply(root, plan(root, { ...web, ...registryFiles(config, web) }));
  return root;
}

test("registry overlay is web-only and does not embed the upstream component", (t) => {
  const root = fixture(t);
  assert.equal(
    readProject(root, "apps/web/src/components/unikit/button.tsx"),
    null,
  );
  assert.equal(
    JSON.parse(readProject(root, "apps/web/components.json")).aliases.utils,
    "@/lib/utils",
  );
  assert.throws(
    () => registryFiles({ ...config, platforms: { web: "nextjs" } }, {}),
    /Vite/,
  );
});

test("rejects unsupported names and custom output routing before invoking npm", async (t) => {
  const root = fixture(t);
  for (const item of [
    "../button",
    "--all",
    "https://example.org/x",
    "dialog",
  ]) {
    await assert.rejects(uiAdd(root, config, item), /Only.*button/);
  }
  writeFileSync(join(root, "apps/web/components.json"), "{}");
  await assert.rejects(
    uiAdd(root, config, "button", { force: true }),
    /Custom components/,
  );
});

test(
  "public shadcn button: preview, conflict, install, typecheck and bundle",
  { skip: !process.env.UNIKIT_REGISTRY_LIVE },
  async (t) => {
    const root = fixture(t);
    const button = "apps/web/src/components/unikit/button.tsx",
      utils = "apps/web/src/lib/utils.ts";
    const preview = await uiAdd(root, config, "button", { "dry-run": true });
    assert.deepEqual(preview.files, [button, utils]);
    assert.equal(readProject(root, button), null);
    assert.equal(readProject(root, utils), null);
    apply(root, plan(root, { [utils]: "user source" }));
    await assert.rejects(uiAdd(root, config, "button"), /Conflict/);
    assert.equal(readProject(root, button), null);
    assert.equal(readProject(root, utils), "user source");
    await uiAdd(root, config, "button", { force: true, "skip-install": true });
    const cwd = join(root, "apps/web");
    writeFileSync(
      join(cwd, "src/Action.jsx"),
      'export { Button as Action } from "@/components/unikit/button";\nimport "./unikit.css";\n',
    );
    for (const args of [["install"], ["run", "check"], ["run", "build"]])
      execFileSync("npm", args, { cwd, timeout: 120000 });
  },
);
