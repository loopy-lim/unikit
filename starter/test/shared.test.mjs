import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import {
  existsSync,
  mkdirSync,
  mkdtempSync,
  readFileSync,
  rmSync,
  writeFileSync,
} from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import test from "node:test";
import { files } from "../src/project.mjs";

function project(t, ...flags) {
  const root = mkdtempSync(join(tmpdir(), "shared-notes-"));
  t.after(() => rmSync(root, { recursive: true, force: true }));
  const cli = fileURLToPath(new URL("../bin/starter.mjs", import.meta.url));
  const app = join(root, "notes");
  const run = (...args) =>
    JSON.parse(
      execFileSync(
        process.execPath,
        [cli, ...args, "--no-interactive", "--json"],
        {
          cwd: args[0] === "new" ? root : app,
          stdio: "pipe",
          encoding: "utf8",
        },
      ),
    );
  run("new", "notes", "--skip-install", "--skip-git", ...flags);
  return { app, run, read: (path) => readFileSync(join(app, path), "utf8") };
}

test("shared hosts consume one screen; native adapters are enabled independently", (t) => {
  const { run, read } = project(
    t,
    "--shared",
    "--package-manager",
    "bun",
    "--mobile",
    "expo",
    "--desktop",
    "tauri",
    "--bridge",
    "rustra",
    "--scriptca",
    "--nsh",
    "--ota-url",
    "https://updates.example.org",
  );
  for (const path of ["apps/web/src/App.tsx", "apps/mobile/app/index.tsx"]) {
    assert.match(read(path), /<NotesApp client=\{client\}/);
    assert.match(read(path), /@starter\/core-client/);
  }
  assert.doesNotMatch(
    read("packages/app-ui/index.jsx"),
    /expo-sqlite|localStorage|@tauri-apps/,
  );
  assert.match(read("apps/mobile/verify.ts"), /await unikit.ready/);
  assert.match(read("native/rustra/src/lib.rs"), /register_ffi\(\)/);
  assert.match(read("native/rustra/src/lib.rs"), /native_entry!/);
  assert.match(read("apps/mobile/metro.config.js"), /generated/);
  assert.match(read("patches/rustra-android.patch"), /inputs.property\("abis"/);
  assert.match(read("apps/mobile/app/index.tsx"), /SafeAreaView/);
  assert.match(
    read("apps/desktop/src-tauri/src/main.rs"),
    /invoke_json\("echo"/,
  );
  assert.match(
    read("apps/desktop/src-tauri/src/main.rs"),
    /tauri_plugin_updater/,
  );
  assert.match(read("apps/web/src/verify.js"), /scriptca.wasm\?url/);
  assert.match(read("apps/nsh/App.tsx"), /@starter\/features\/notes/);
  assert.doesNotMatch(read("apps/nsh/App.tsx"), /@starter\/app-ui/);
  const config = run("info");
  assert.throws(
    () => files({ ...config, packageManager: "npm" }),
    /requires --package-manager bun/,
  );
  assert.throws(() => files({ ...config, ui: "none" }));
  assert.throws(() => files({ ...config, example: false }));
  assert.throws(() => files({ ...config, platforms: { web: "nextjs" } }));
  assert.deepEqual(run("add", "shared", "--skip-install").files, []);
  assert.throws(
    () => run("add", "nsh-ui", "--skip-install"),
    /vendor\/unikit-ui.tgz/,
  );
  run("g", "screen", "compose", "--platform", "nsh");
  assert.match(read("apps/nsh/src/screens/compose.tsx"), /from 'nsh'/);
  run("g", "component", "composer", "--platform", "mobile");
  assert.match(
    read("apps/mobile/src/components/composer.tsx"),
    /from 'react-native'/,
  );
  assert.throws(() => run("g", "screen", "compose", "--platform", "../web"));
});

test("NSH checks the local UI archive before writing and when diagnosing", (t) => {
  const { app, run, read } = project(t, "--nsh");
  const vendor = join(app, "vendor");
  const archive = join(vendor, "unikit-ui.tgz");
  mkdirSync(join(vendor, "package/nsh"), { recursive: true });
  writeFileSync(archive, "not a package");
  assert.throws(() => run("add", "nsh-ui", "--skip-install"), /Cannot read/);
  const pack = (exports) => {
    writeFileSync(
      join(vendor, "package/package.json"),
      JSON.stringify({ name: "@unikit-bridge/ui", exports }),
    );
    execFileSync("tar", ["-czf", archive, "package"], { cwd: vendor });
  };
  pack({});
  assert.throws(() => run("add", "nsh-ui", "--skip-install"), /export/);
  assert.equal(run("info").nshUi, undefined);
  writeFileSync(
    join(vendor, "package/nsh/index.tsx"),
    "export function applyTheme() {}",
  );
  pack({ "./nsh": "./nsh/index.tsx" });
  run("add", "nsh-ui", "--skip-install");
  assert.match(read("apps/nsh/App.tsx"), /applyTheme\(\);/);
  assert.equal(run("doctor").ok, true);
  rmSync(archive);
  assert.throws(
    () => run("doctor"),
    (error) => error.stdout.toString().includes("vendor/unikit-ui.tgz"),
  );
});

test("adopting the shared screen protects an edited Notes app", (t) => {
  const { app, run, read } = project(t, "--example");
  const path = join(app, "apps/web/src/App.tsx");
  const original = read("apps/web/src/App.tsx");
  writeFileSync(path, "local changes");
  assert.throws(() => run("add", "shared", "--skip-install"), /Conflict/);
  assert.equal(read("apps/web/src/App.tsx"), "local changes");
  assert.equal(existsSync(join(app, "packages/app-ui")), false);
  writeFileSync(path, original);
  const preview = run("add", "shared", "--skip-install", "--dry-run");
  assert.deepEqual(run("add", "shared", "--skip-install").files, preview.files);
  assert.equal(run("doctor").ok, true);
  assert.equal(run("add", "desktop", "--skip-install").install, false);
  assert.equal(run("add", "rustra", "--dry-run").install, true);
});
