import test from "node:test";
import assert from "node:assert/strict";
import {
  mkdtempSync,
  readFileSync,
  writeFileSync,
  readdirSync,
  rmSync,
  symlinkSync,
  mkdirSync,
  existsSync,
} from "node:fs";
import { tmpdir } from "node:os";
import { resolve } from "node:path";
import { spawnSync } from "node:child_process";
import { fileURLToPath } from "node:url";
import { apply, plan } from "../src/files.mjs";
const cli = fileURLToPath(new URL("../bin/starter.mjs", import.meta.url));
function temp(t) {
  const dir = mkdtempSync(resolve(tmpdir(), "starter-test-"));
  t.after(() => rmSync(dir, { recursive: true, force: true }));
  return dir;
}
function call(cwd, args, ok = true, entry = cli) {
  const r = spawnSync(
    process.execPath,
    [entry, ...args, "--no-interactive", "--json"],
    { cwd, encoding: "utf8" },
  );
  assert.equal(r.status, ok ? 0 : 1, r.stderr + r.stdout);
  return JSON.parse(ok ? r.stdout : r.stderr);
}
test("engine forwards arguments and exit status to the project package without a Starter manifest", (t) => {
  const cwd = temp(t);
  const env = { ...process.env, UNIKIT_ENGINE_CLI: "" };
  const args = ["build", "My App", "--platform", "macos", "--aot", "--module", "./a.node", "--module", "./b.node"];
  const invoke = () => spawnSync(process.execPath, [cli, "engine", ...args], { cwd, env, encoding: "utf8" });
  const missing = invoke();
  assert.equal(missing.status, 1);
  assert.match(missing.stderr, /Install @unikit-bridge\/engine/);
  const bin = resolve(cwd, "node_modules/@unikit-bridge/engine/bin");
  mkdirSync(bin, { recursive: true });
  writeFileSync(resolve(bin, "unikit-engine.mjs"), "console.log(JSON.stringify(process.argv.slice(2))); process.exitCode = 7;");
  const installed = invoke();
  assert.equal(installed.status, 7, installed.stderr);
  assert.deepEqual(JSON.parse(installed.stdout), args);
  env.UNIKIT_ENGINE_CLI = resolve(cwd, "local engine.mjs");
  writeFileSync(env.UNIKIT_ENGINE_CLI, "console.log('local');");
  assert.equal(invoke().stdout.trim(), "local");
});

const newArgs = ["new", "notes", "--skip-install", "--skip-git"];
test("dry-run has the same file plan, no directory, git or install", (t) => {
  const dir = temp(t);
  const preview = call(dir, [...newArgs, "--dry-run"]);
  assert.deepEqual(readdirSync(dir), []);
  assert.deepEqual(call(dir, newArgs).files, preview.files);
  const app = resolve(dir, "notes");
  for (const key of [
    ".git",
    "node_modules",
    "apps/mobile",
    "apps/desktop",
    "native",
    "packages",
  ])
    assert.equal(existsSync(resolve(app, key)), false, key);
  assert.equal(call(app, ["doctor"]).ok, true);
});
test("migrate mobile archives the previous workspace and never overwrites app edits", t => {
  const dir = temp(t);
  call(dir, newArgs);
  const root = resolve(dir, "notes");
  const config = call(root, ["info"]);
  config.platforms.nsh = "nsh";
  config.nshUi = true;
  const manifest = resolve(root, "unikit.config.json");
  const original = JSON.stringify(config);
  writeFileSync(manifest, original);
  mkdirSync(resolve(root, "apps/nsh"));
  writeFileSync(resolve(root, "apps/nsh/package.json"), "{}");
  writeFileSync(resolve(root, "apps/nsh/App.tsx"), "custom screen");
  assert.match(call(root, ["doctor"], false).error, /migrate mobile/);
  assert.match(call(root, ["migrate", "mobile", "--force", "--dry-run"], false).error, /--force or --toolchain/);
  assert.match(call(root, ["migrate", "mobile", "--toolchain", "vite-plus"], false).error, /--force or --toolchain/);
  const args = ["migrate", "mobile", "--skip-install"];
  const preview = call(root, [...args, "--dry-run"]);
  assert.equal(readFileSync(manifest, "utf8"), original);
  mkdirSync(resolve(root, "apps/mobile"));
  const collision = resolve(root, "apps/mobile/package.json");
  writeFileSync(collision, "custom");
  assert.match(call(root, args, false).error, /Conflict/);
  assert.equal(readFileSync(collision, "utf8"), "custom");
  rmSync(collision);
  assert.deepEqual(call(root, args).files, preview.files);
  assert.equal(readFileSync(resolve(root, preview.archive, "App.tsx"), "utf8"), "custom screen");
  assert.equal(existsSync(resolve(root, "apps/nsh")), false);
  const migrated = call(root, ["info"]);
  assert.equal(migrated.platforms.mobile, "expo");
  assert.equal(migrated.rustra, true);
  assert.equal(call(root, ["doctor"]).ok, true);
});
test("migrate mobile keeps legacy OTA customizations and selects Bun for shared JSI", t => {
  const dir = temp(t);
  call(dir, [...newArgs, "--shared", "--package-manager", "npm"]);
  const root = resolve(dir, "notes");
  const readme = resolve(root, "README.md");
  const legacy = readFileSync(readme, "utf8").trimEnd() + " Publish OTA updates with unikit ota; see updates/README.md.\n";
  writeFileSync(readme, legacy);
  const guide = resolve(root, "packages/app-ui/README.md");
  writeFileSync(guide, readFileSync(guide, "utf8").replace("cloud sync.", "cloud sync. NSH renders its own TSX over the same feature."));
  const config = call(root, ["info"]);
  config.platforms.nsh = "nsh";
  config.ota = { url: "https://updates.example.org" };
  writeFileSync(resolve(root, "unikit.config.json"), JSON.stringify(config));
  mkdirSync(resolve(root, "apps/nsh"));
  writeFileSync(resolve(root, "apps/nsh/package.json"), "{}");
  mkdirSync(resolve(root, "updates/src"), { recursive: true });
  const worker = resolve(root, "updates/src/index.js");
  writeFileSync(worker, "custom worker");
  const args = ["migrate", "mobile", "--skip-install"];
  assert.equal(call(root, [...args, "--dry-run"]).packageManager, "bun");
  assert.equal(readFileSync(worker, "utf8"), "custom worker");
  assert.equal(readFileSync(readme, "utf8"), legacy);
  writeFileSync(readme, legacy + "Custom setup\n");
  assert.match(call(root, args, false).error, /Conflict: README.md/);
  writeFileSync(readme, legacy);
  call(root, args);
  assert.equal(readFileSync(readme, "utf8"), legacy.replaceAll("`npm ", "`bun "));
  assert.match(readFileSync(resolve(root, "AGENTS.md"), "utf8"), /Verify with bun run check/);
  assert.equal(readFileSync(resolve(root, "retired-updates/src/index.js"), "utf8"), "custom worker");
  assert.notEqual(readFileSync(worker, "utf8"), "custom worker");
  assert.ok(existsSync(resolve(root, "apps/mobile/unikit.json")));
  assert.equal(call(root, ["info"]).packageManager, "bun");
});
test("incremental composition protects edits, supports scoped members and detects drift", (t) => {
  const dir = temp(t);
  call(dir, newArgs);
  const app = resolve(dir, "notes");
  call(app, ["g", "feature", "chat"]);
  call(app, ["g", "component", "message", "--feature", "chat"]);
  assert.deepEqual(call(app, ["g", "feature", "chat"]).files, []);
  const custom = resolve(app, "packages/features/src/chat/index.ts");
  writeFileSync(custom, "user edit\n");
  assert.match(call(app, ["g", "feature", "chat"], false).error, /Conflict/);
  const ui = resolve(app, "apps/web/src/Action.jsx");
  const before = readFileSync(ui);
  writeFileSync(ui, "user ui\n");
  assert.match(
    call(app, ["add", "ui", "--skip-install"], false).error,
    /Conflict/,
  );
  assert.equal(call(app, ["info"]).ui, "none");
  writeFileSync(ui, before);
  for (const a of ["ui", "mobile", "desktop", "rustra", "scriptca"]) {
    call(app, ["add", a, "--skip-install"]);
    assert.deepEqual(call(app, ["add", a, "--skip-install"]).files, []);
  }
  call(app, ["migrate", "--toolchain", "vite-plus", "--skip-install"]);
  assert.equal(readFileSync(custom, "utf8"), "user edit\n");
  const pkg = resolve(app, "apps/web/package.json");
  writeFileSync(pkg, "{}");
  assert.ok(callDoctor(app).issues.length);
});
function callDoctor(cwd) {
  const r = spawnSync(process.execPath, [cli, "doctor", "--json"], {
    cwd,
    encoding: "utf8",
  });
  assert.equal(r.status, 1);
  return JSON.parse(r.stdout);
}
test("unsafe paths, unsupported options and malformed manifests are refused", (t) => {
  const dir = temp(t);
  call(dir, [...newArgs, "--ui", "fictional"], false);
  call(dir, ["new", "../outside", "--dry-run"], false);
  assert.deepEqual(readdirSync(dir), []);
  call(dir, newArgs);
  const app = resolve(dir, "notes");
  call(app, ["g", "feature", "a/b"], false);
  if (process.platform !== "win32") {
    const other = temp(t);
    symlinkSync(other, resolve(app, "packages"));
    call(app, ["g", "feature", "chat", "--force"], false);
    assert.deepEqual(readdirSync(other), []);
  }
  writeFileSync(resolve(app, "unikit.config.json"), '{"schemaVersion":99}');
  call(app, ["info"], false);
});
test("failed apply restores files created earlier in the transaction", (t) => {
  const root = temp(t);
  const changes = plan(root, {
    "owned/new.txt": "first",
    "conflict.txt": "second",
  });
  writeFileSync(resolve(root, "conflict.txt"), "concurrent change");
  assert.throws(() => apply(root, changes));
  assert.deepEqual(readdirSync(root), ["conflict.txt"]);
});
test("adopt a Vite app without moving files or replacing scripts", (t) => {
  const dir = temp(t);
  const pkg = {
    name: "personal",
    private: true,
    dependencies: { react: "19.3.1", "react-dom": "19.3.1" },
    devDependencies: { vite: "8.4.1" },
    scripts: { dev: "vite", build: "vite build" },
  };
  writeFileSync(resolve(dir, "package.json"), JSON.stringify(pkg));
  writeFileSync(resolve(dir, "index.html"), "<main>Personal site</main>");
  writeFileSync(resolve(dir, "AGENTS.md"), "Personal instructions");
  call(dir, ["init", "--dry-run"]);
  assert.equal(existsSync(resolve(dir, "unikit.config.json")), false);
  call(dir, ["init"]);
  call(dir, ["add", "mobile", "--skip-install"]);
  assert.deepEqual(call(dir, ["init"]).files, []);
  assert.equal(
    readFileSync(resolve(dir, "AGENTS.md"), "utf8"),
    "Personal instructions",
  );
  assert.deepEqual(
    JSON.parse(readFileSync(resolve(dir, "package.json"))).scripts,
    pkg.scripts,
  );
  const mp = resolve(dir, "apps/mobile/package.json");
  const m = JSON.parse(readFileSync(mp));
  delete m.dependencies.expo;
  writeFileSync(mp, JSON.stringify(m));
  assert.ok(
    callDoctor(dir).issues.includes(
      "apps/mobile/package.json: dependencies.expo",
    ),
  );
});
test("replay a manifest and preserve independent package edits", (t) => {
  const dir = temp(t);
  call(dir, [...newArgs, "--web", "next", "--libraries", "zod", "--example"]);
  const app = resolve(dir, "notes");
  const cfg = call(app, ["info"]);
  const second = temp(t);
  call(second, [
    "new",
    "--config",
    resolve(app, "unikit.config.json"),
    "--skip-install",
    "--skip-git",
  ]);
  assert.deepEqual(call(resolve(second, "notes"), ["info"]), cfg);
  const pkg = resolve(app, "apps/web/package.json");
  const web = JSON.parse(readFileSync(pkg));
  web.scripts.personal = "echo mine";
  writeFileSync(pkg, JSON.stringify(web));
  call(app, ["add", "ui", "--skip-install"]);
  assert.equal(JSON.parse(readFileSync(pkg)).scripts.personal, "echo mine");
  call(app, ["g", "feature", "notes"], false);
});
test("npm tarball exposes both bins and includes every template", (t) => {
  const dir = temp(t),
    pkgRoot = resolve(cli, "../..");
  const npm = (args, cwd) => {
    const r = spawnSync("npm", args, {
      cwd,
      encoding: "utf8",
      shell: process.platform === "win32",
    });
    assert.equal(r.status, 0, r.stderr + r.stdout);
    return r.stdout.trim();
  };
  const archive = npm(["pack", "--silent", "--pack-destination", dir], pkgRoot);
  const consumer = resolve(dir, "consumer");
  mkdirSync(consumer);
  writeFileSync(resolve(consumer, "package.json"), '{"private":true}');
  npm(["install", "--no-audit", "--no-fund", resolve(dir, archive)], consumer);
  const installed = resolve(consumer, "node_modules/create-unikit/bin");
  const manifest = JSON.parse(readFileSync(resolve(installed, "../package.json")));
  assert.deepEqual(Object.keys(manifest.bin).sort(), ["create-unikit", "unikit"]);
  for (const bin of Object.keys(manifest.bin)) {
    assert.ok(existsSync(resolve(consumer, "node_modules/.bin", bin + (process.platform === "win32" ? ".cmd" : ""))));
  }
  call(
    dir,
    [
      "sample",
      "--example",
      "--bridge",
      "rustra",
      "--scriptca",
      "--skip-install",
      "--skip-git",
    ],
    true,
    resolve(installed, "create.mjs"),
  );
  assert.equal(
    call(
      resolve(dir, "sample"),
      ["doctor"],
      true,
      resolve(installed, "starter.mjs"),
    ).ok,
    true,
  );
});
