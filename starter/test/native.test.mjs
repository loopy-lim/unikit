import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import { mkdtempSync, mkdirSync, writeFileSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import test from "node:test";
import { nativeFiles } from "../native/index.mjs";

test("native scaffolds require explicit flags, do not overlap, and leave the root alone", () => {
  assert.deepEqual(nativeFiles({}), {});
  assert.deepEqual(nativeFiles({ rustra: 1, scriptca: "true" }), {});
  const rustra = nativeFiles({ rustra: true });
  const scriptca = nativeFiles({ scriptca: true });
  for (const [name, files] of Object.entries({ rustra, scriptca })) {
    assert.ok(files[`native/${name}/package.json`]);
    assert.ok(
      Object.keys(files).every((path) => path.startsWith(`native/${name}/`)),
    );
  }
  assert.deepEqual(nativeFiles({ rustra: true, scriptca: true }), {
    ...rustra,
    ...scriptca,
  });
  assert.equal(
    JSON.parse(rustra["native/rustra/package.json"]).dependencies[
      "@unikit-bridge/rustra"
    ],
    "0.13.0",
  );
  assert.match(
    rustra["native/rustra/Cargo.toml"],
    /unikit-bridge = "=0\.13\.0"/,
  );
  assert.deepEqual(
    JSON.parse(scriptca["native/scriptca/package.json"]).dependencies,
    { scriptc: "0.4.12", "@unikit-bridge/scriptcable": "0.1.1" },
  );
});

test(
  "both published toolchains generate clients and call the compiled producers",
  {
    skip:
      process.env.UNIKIT_NATIVE_E2E !== "1" &&
      "set UNIKIT_NATIVE_E2E=1 with Bun, Cargo and a native linker",
  },
  (t) => {
    const root = mkdtempSync(join(tmpdir(), "starter-native-"));
    t.after(() => rmSync(root, { recursive: true, force: true }));
    writeFileSync(
      join(root, "package.json"),
      JSON.stringify({ private: true, workspaces: ["apps/*", "packages/*"] }),
    );
    for (const [path, text] of Object.entries(
      nativeFiles({ rustra: true, scriptca: true }),
    )) {
      const file = join(root, path);
      mkdirSync(dirname(file), { recursive: true });
      writeFileSync(file, text);
    }
    const bun = (name, ...args) =>
      execFileSync("bun", args, {
        cwd: join(root, "native", name),
        encoding: "utf8",
        timeout: 240_000,
      });
    bun("rustra", "install");
    assert.match(bun("rustra", "run", "start"), /^hello from TypeScript$/m);
    bun("scriptca", "install");
    bun("scriptca", "run", "build");
    assert.deepEqual(JSON.parse(bun("scriptca", "run", "start")), {
      sum: 42,
      hi: "hello, bun",
    });
  },
);
