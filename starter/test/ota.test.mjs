import test from "node:test";
import assert from "node:assert/strict";
import {
  mkdirSync,
  mkdtempSync,
  readFileSync,
  rmSync,
  writeFileSync,
} from "node:fs";
import { tmpdir } from "node:os";
import { join, resolve } from "node:path";
import { spawn, spawnSync } from "node:child_process";
import { createHash } from "node:crypto";
import { fileURLToPath, pathToFileURL } from "node:url";
import { apply, plan } from "../src/files.mjs";
import { files, validate } from "../src/project.mjs";
import { PLACEHOLDER_PUBKEY, otaFiles } from "../ota/index.mjs";

const cli = fileURLToPath(new URL("../bin/starter.mjs", import.meta.url));
const origin = "https://updates.example.com";
const base = {
  schemaVersion: 1,
  templateVersion: "0.1.0",
  migrationVersion: 1,
  name: "notes",
  toolchain: "vite",
  packageManager: "npm",
  platforms: { web: "vite-react" },
  ui: "none",
  example: false,
};
const mobile = { ...base, platforms: { ...base.platforms, mobile: "expo" } };
const both = {
  ...mobile,
  platforms: { ...mobile.platforms, desktop: "tauri" },
};
const ota = (c, url = origin) => ({ ...c, ota: { url } });
function temp(t) {
  const dir = mkdtempSync(resolve(tmpdir(), "starter-ota-"));
  t.after(() => rmSync(dir, { recursive: true, force: true }));
  return dir;
}
function call(cwd, args, ok = true) {
  const r = spawnSync(
    process.execPath,
    [cli, ...args, "--no-interactive", "--json"],
    { cwd, encoding: "utf8" },
  );
  assert.equal(r.status, ok ? 0 : 1, r.stderr + r.stdout);
  return JSON.parse(ok ? r.stdout : r.stderr);
}
const read = (root, key) =>
  JSON.parse(readFileSync(resolve(root, key), "utf8"));

test("ota needs a platform and an https origin", () => {
  for (const c of [
    ota(base),
    ota(mobile, "http://updates.example.com"),
    ota(mobile, `${origin}/updates`),
    ota(mobile, `${origin}?x=1`),
    ota(mobile, "https://user:pw@updates.example.com"),
    ota(mobile, "https://localhost"),
    ota(mobile, "notaurl"),
    { ...mobile, ota: { url: origin, extra: 1 } },
    { ...mobile, ota: true },
  ])
    assert.throws(() => validate(c), /ota/);
  assert.equal(validate(ota(mobile)).ota.url, origin);
  assert.deepEqual(
    Object.keys(validate({ ...ota(mobile), layout: "existing" })).length > 0,
    true,
  );
  assert.throws(
    () => validate(ota({ ...base, platforms: { web: "nextjs" } })),
    /ota requires/,
  );
  assert.throws(() => files(ota(base)), /ota requires/);
});

test("ota adds the Expo, Tauri, web and worker pieces only when enabled", () => {
  const plain = files(both);
  const enabled = files(ota(both));
  assert.deepEqual(
    Object.keys(plain).filter((k) => k.startsWith("updates/")),
    [],
  );
  for (const key of [
    "updates/package.json",
    "updates/wrangler.toml",
    "updates/.gitignore",
    "updates/src/index.js",
    "updates/scripts/publish.mjs",
    "updates/test/worker.test.js",
    "updates/README.md",
    "apps/desktop/scripts/tauri.mjs",
    "apps/desktop/src-tauri/capabilities/default.json",
    "apps/web/src/updater.ts",
  ]) {
    assert.ok(enabled[key], key);
    assert.equal(plain[key], undefined, key);
  }
  const app = enabled["apps/mobile/app.json"];
  assert.equal(JSON.parse(app).expo.updates.url, `${origin}/expo/manifest`);
  assert.deepEqual(JSON.parse(app).expo.runtimeVersion, {
    policy: "fingerprint",
  });
  assert.equal(
    JSON.parse(app).expo.updates.requestHeaders["expo-channel-name"],
    "production",
  );
  assert.equal(
    JSON.parse(enabled["apps/mobile/package.json"]).dependencies[
      "expo-updates"
    ],
    "58.0.23",
  );
  assert.equal(
    JSON.parse(plain["apps/mobile/package.json"]).dependencies["expo-updates"],
    undefined,
  );
  const conf = JSON.parse(enabled["apps/desktop/src-tauri/tauri.conf.json"]);
  assert.equal(conf.plugins.updater.pubkey, PLACEHOLDER_PUBKEY);
  assert.deepEqual(conf.plugins.updater.endpoints, [
    `${origin}/tauri/latest.json`,
  ]);
  assert.deepEqual(conf.bundle, {
    active: true,
    targets: ["appimage", "deb", "nsis", "app"],
    createUpdaterArtifacts: true,
    icon: [
      "icons/32x32.png",
      "icons/128x128.png",
      "icons/128x128@2x.png",
      "icons/icon.icns",
      "icons/icon.ico",
    ],
  });
  assert.deepEqual(
    JSON.parse(plain["apps/desktop/src-tauri/tauri.conf.json"]).bundle,
    { active: false },
  );
  assert.match(
    enabled["apps/desktop/src-tauri/Cargo.toml"],
    /tauri-plugin-updater = "=2\.14\.1"\ntauri-plugin-process =|=2\.4\.0/,
  );
  assert.match(
    enabled["apps/desktop/src-tauri/Cargo.toml"],
    /serde_json = "1"\ntauri-plugin-process = "=2\.4\.0"\ntauri-plugin-updater = "=2\.14\.1"/,
  );
  assert.match(
    enabled["apps/desktop/src-tauri/src/main.rs"],
    /tauri_plugin_updater::Builder::new\(\)\.build\(\)/,
  );
  assert.deepEqual(
    JSON.parse(enabled["apps/desktop/src-tauri/capabilities/default.json"])
      .permissions,
    ["core:default", "process:default", "updater:default"],
  );
  const scripts = JSON.parse(enabled["apps/desktop/package.json"]).scripts;
  assert.match(scripts.build, /node scripts\/tauri\.mjs build/);
  assert.match(scripts.dev, /tauri dev$/);
  const web = JSON.parse(enabled["apps/web/package.json"]).dependencies;
  assert.deepEqual(
    Object.keys(web).filter((k) => k.startsWith("@tauri-apps")),
    [
      "@tauri-apps/api",
      "@tauri-apps/plugin-process",
      "@tauri-apps/plugin-updater",
    ],
  );
  assert.match(
    enabled["apps/web/src/updater.ts"],
    /export async function installUpdate/,
  );
  const worker = readFileSync(
    new URL("../ota/templates/index.js.tpl", import.meta.url),
    "utf8",
  );
  assert.ok(
    enabled["updates/src/index.js"].includes(worker.trim().split("\n")[3]),
  );
  assert.match(
    enabled["updates/wrangler.toml"],
    /bucket_name = "notes-updates"/,
  );
  assert.match(enabled["updates/README.md"], new RegExp(`at ${origin}`));
  assert.match(enabled["README.md"], /unikit ota/);
  assert.match(enabled["AGENTS.md"], /updates\/ owns the Cloudflare Worker/);
  const existing = files(ota({ ...mobile, layout: "existing" }));
  assert.ok(existing["updates/src/index.js"]);
  assert.equal(existing["apps/desktop/src-tauri/tauri.conf.json"], undefined);
  assert.match(
    otaFiles(ota({ ...both, name: "my-app" }))["updates/wrangler.toml"],
    /name = "my-app-updates"/,
  );
});

test("generated worker routes manifests, releases and admin uploads", (t) => {
  const root = temp(t);
  apply(
    root,
    plan(root, {
      ...otaFiles(ota(both)),
      "unikit.config.json": JSON.stringify(ota(both)),
    }),
  );
  const env = { ...process.env };
  delete env.NODE_TEST_CONTEXT;
  const run = spawnSync(process.execPath, ["--test"], {
    cwd: join(root, "updates"),
    encoding: "utf8",
    env,
  });
  assert.equal(run.status, 0, run.stdout + run.stderr);
  assert.match(run.stdout, /pass 6/);
});

test("publish script builds protocol manifests and release maps without network", async (t) => {
  const root = temp(t);
  apply(root, plan(root, otaFiles(ota(both))));
  const script = await import(
    pathToFileURL(join(root, "updates/scripts/publish.mjs")).href
  );
  assert.equal(script.running, undefined);
  const dir = join(root, "export");
  const bundle = join(dir, "_expo/static/js/android/index-abc.hbc");
  const image = join(dir, "assets/7b8a70c6721ea1568c92b444599441ee");
  mkdirSync(join(dir, "_expo/static/js/android"), { recursive: true });
  mkdirSync(join(dir, "assets"), { recursive: true });
  writeFileSync(bundle, "bytecode");
  writeFileSync(image, "png");
  const metadata = {
    version: 0,
    bundler: "metro",
    fileMetadata: {
      android: {
        bundle: "_expo/static/js/android/index-abc.hbc",
        assets: [
          { path: "assets/7b8a70c6721ea1568c92b444599441ee", ext: "png" },
        ],
      },
    },
  };
  const manifest = script.expoManifest({
    id: "0eef8214-48a3-4089-940b-3f7660f5e7be",
    createdAt: "2026-12-06T00:00:00.000Z",
    runtimeVersion: "abc123",
    origin,
    platform: "android",
    channel: "production",
    dir,
    metadata,
    expoClient: { name: "notes" },
  });
  const prefix = `${origin}/expo/abc123/android/production/0eef8214-48a3-4089-940b-3f7660f5e7be`;
  assert.equal(manifest.runtimeVersion, "abc123");
  assert.equal(
    manifest.update.launchAsset.url,
    `${prefix}/_expo/static/js/android/index-abc.hbc`,
  );
  assert.equal(manifest.update.launchAsset.key.length, 32);
  assert.equal(manifest.update.launchAsset.hash.length, 43);
  assert.equal(
    manifest.update.launchAsset.contentType,
    "application/javascript",
  );
  assert.equal(manifest.update.launchAsset.fileExtension, undefined);
  assert.deepEqual(manifest.update.assets, [
    {
      key: "7b8a70c6721ea1568c92b444599441ee",
      contentType: "image/png",
      url: `${prefix}/assets/7b8a70c6721ea1568c92b444599441ee`,
      hash: manifest.update.assets[0].hash,
      fileExtension: "png",
    },
  ]);
  assert.deepEqual(manifest.update.metadata, { expoClient: { name: "notes" } });
  assert.throws(
    () =>
      script.expoManifest({
        id: "x",
        runtimeVersion: "abc",
        origin,
        platform: "ios",
        channel: "production",
        dir,
        metadata,
      }),
    /no ios export/,
  );
  assert.throws(
    () =>
      script.expoManifest({
        id: "x",
        runtimeVersion: "abc",
        origin,
        platform: "android",
        channel: "production",
        dir,
        metadata: {
          fileMetadata: {
            android: { bundle: "../unikit.config.json", assets: [] },
          },
        },
      }),
    /Unsupported export path/,
  );
  assert.throws(
    () =>
      script.expoManifest({
        id: "x",
        runtimeVersion: "abc",
        origin,
        platform: "android",
        channel: "production",
        dir,
        metadata: {
          fileMetadata: { android: { bundle: "missing.hbc", assets: [] } },
        },
      }),
    /missing/,
  );

  const bundles = join(root, "target/release/bundle");
  for (const name of [
    "notes_0.1.0_amd64.AppImage",
    "notes_0.1.0_x64-setup.exe",
    "notes_0.1.0_x64_en-US.msi",
    "notes_0.1.0_universal.app.tar.gz",
    "notes_0.1.0_amd64.deb",
    "notes_0.1.0_i386.rpm",
    "notes_0.1.0_amd64.AppImage.tar.gz",
    "notes_0.1.0_x64-setup.exe.sig.sig",
  ]) {
    mkdirSync(join(bundles, "linux"), { recursive: true });
    writeFileSync(join(bundles, "linux", name), "artifact");
    if (
      ![
        "notes_0.1.0_amd64.AppImage.tar.gz",
        "notes_0.1.0_x64-setup.exe.sig.sig",
      ].includes(name)
    )
      writeFileSync(join(bundles, "linux", `${name}.sig`), "sig\n");
  }
  const artifacts = script.updaterArtifacts(bundles);
  assert.equal(artifacts.length, 6);
  assert.ok(artifacts.every((item) => item.signature === "sig"));
  const release = script.tauriRelease({
    version: "0.1.0",
    notes: "Fixed startup",
    origin,
    artifacts,
    arches: ["aarch64", "x86_64"],
    now: "2026-12-06T00:00:00.000Z",
  });
  assert.equal(release.notes, "Fixed startup");
  assert.deepEqual(Object.keys(release.platforms), [
    "darwin-aarch64",
    "darwin-x86_64",
    "linux-i686-rpm",
    "linux-x86_64",
    "linux-x86_64-appimage",
    "linux-x86_64-deb",
    "windows-x86_64",
    "windows-x86_64-msi",
    "windows-x86_64-nsis",
  ]);
  assert.equal(
    release.platforms["linux-x86_64"].url,
    `${origin}/tauri/0.1.0/notes_0.1.0_amd64.AppImage`,
  );
  assert.equal(
    release.platforms["linux-x86_64-appimage"].url,
    release.platforms["linux-x86_64"].url,
  );
  assert.equal(
    release.platforms["linux-x86_64-deb"].url,
    `${origin}/tauri/0.1.0/notes_0.1.0_amd64.deb`,
  );
  assert.equal(
    release.platforms["linux-i686-rpm"].url,
    `${origin}/tauri/0.1.0/notes_0.1.0_i386.rpm`,
  );
  assert.equal(
    release.platforms["windows-x86_64"].url,
    `${origin}/tauri/0.1.0/notes_0.1.0_x64-setup.exe`,
  );
  assert.equal(
    release.platforms["windows-x86_64-msi"].url,
    `${origin}/tauri/0.1.0/notes_0.1.0_x64_en-US.msi`,
  );
  assert.equal(
    release.platforms["darwin-x86_64"].url,
    `${origin}/tauri/0.1.0/notes_0.1.0_universal.app.tar.gz`,
  );
  assert.throws(
    () => script.tauriRelease({ version: "next", origin, artifacts }),
    /Not a release version/,
  );
  assert.throws(
    () => script.tauriRelease({ version: "1.0.0", origin, artifacts: [] }),
    /No updater artifacts/,
  );
  assert.equal(
    script.contentType("app-setup.exe"),
    "application/vnd.microsoft.portable-executable",
  );
  assert.equal(script.contentType("app.msi"), "application/x-msi");
  assert.equal(
    script.contentType("app.deb"),
    "application/vnd.debian.binary-package",
  );
  assert.equal(script.contentType("a.tar.gz"), "application/gzip");
  assert.equal(script.contentType("x.hbc"), "application/javascript");
  assert.equal(script.contentType("app.nshpkg"), "application/octet-stream");
  assert.equal(script.contentType("weird.unknown"), "application/octet-stream");

  const nshStage = join(root, "nsh-stage");
  mkdirSync(nshStage, { recursive: true });
  writeFileSync(join(nshStage, "app.unikit.notes-2.nshpkg"), "nsh-pkg-bytes");
  writeFileSync(
    join(nshStage, "latest.json"),
    JSON.stringify({
      id: "app.unikit.notes",
      version: "0.1.1",
      platforms: {},
      package: {
        version: "0.1.1",
        build: 2,
        url: `${origin}/nsh/releases/2/app.unikit.notes-2.nshpkg`,
        sha256: "a".repeat(64),
        size: 13,
      },
    }),
  );
  writeFileSync(join(nshStage, "latest.json.sig"), "ed25519-sig\n");
  const nshRel = script.nshRelease({ dir: nshStage, channel: "production", origin });
  assert.equal(nshRel.build, "2");
  assert.equal(nshRel.version, "0.1.1");
  assert.equal(nshRel.packageFile.key, "nsh/releases/2/app.unikit.notes-2.nshpkg");
  assert.throws(
    () => script.nshRelease({ dir: nshStage, origin: "https://other.example.com" }),
    /package\.url must start with/,
  );
});

test("add ota composes with edited JSON, guards its flags and reports the placeholder key", (t) => {
  const dir = temp(t);
  call(
    dir,
    [
      "new",
      "notes",
      "--mobile",
      "expo",
      "--ota-url",
      "http://insecure.example.com",
      "--skip-install",
      "--skip-git",
    ],
    false,
  );
  call(dir, ["new", "notes", "--skip-install", "--skip-git"]);
  const app = resolve(dir, "notes");
  assert.match(
    call(app, ["add", "ota", "--url", origin, "--skip-install"], false).error,
    /ota requires/,
  );
  call(app, ["add", "mobile", "--skip-install"]);
  assert.match(
    call(app, ["add", "ota", "--skip-install"], false).error,
    /requires --url/,
  );
  assert.match(
    call(
      app,
      ["add", "ota", "--url", "ftp://updates.example.com", "--skip-install"],
      false,
    ).error,
    /https origin/,
  );
  assert.match(
    call(app, ["add", "ui", "--url", origin, "--skip-install"], false).error,
    /--url applies only to add ota/,
  );
  const appJson = resolve(app, "apps/mobile/app.json");
  const edited = JSON.parse(readFileSync(appJson, "utf8"));
  edited.expo.android.adaptiveIcon = { foregroundImage: "./assets/icon.png" };
  writeFileSync(appJson, JSON.stringify(edited, null, 2));
  const added = call(app, ["add", "ota", "--url", origin, "--skip-install"]);
  assert.ok(added.files.includes("apps/mobile/app.json"));
  assert.ok(added.files.includes("updates/src/index.js"));
  assert.equal(added.install, false);
  const merged = read(app, "apps/mobile/app.json").expo;
  assert.deepEqual(merged.android.adaptiveIcon, {
    foregroundImage: "./assets/icon.png",
  });
  assert.equal(merged.updates.url, `${origin}/expo/manifest`);
  assert.deepEqual(
    call(app, ["add", "ota", "--url", origin, "--skip-install"]).files,
    [],
  );
  const doctor = spawnSync(process.execPath, [cli, "doctor", "--json"], {
    cwd: app,
    encoding: "utf8",
  });
  assert.equal(doctor.status, 0, doctor.stdout);
  assert.deepEqual(JSON.parse(doctor.stdout), {
    ok: true,
    missing: [],
    issues: [],
  });
  call(app, ["add", "desktop", "--skip-install"]);
  const conf = resolve(app, "apps/desktop/src-tauri/tauri.conf.json");
  const editedConf = JSON.parse(readFileSync(conf, "utf8"));
  editedConf.app.windows[0].title = "My notes";
  writeFileSync(conf, JSON.stringify(editedConf, null, 2));
  call(app, ["add", "ota", "--url", origin, "--skip-install"]);
  assert.equal(
    read(app, "apps/desktop/src-tauri/tauri.conf.json").app.windows[0].title,
    "My notes",
  );
  assert.equal(
    read(app, "apps/desktop/src-tauri/tauri.conf.json").plugins.updater.pubkey,
    PLACEHOLDER_PUBKEY,
  );
  const after = JSON.parse(
    spawnSync(process.execPath, [cli, "doctor", "--json"], {
      cwd: app,
      encoding: "utf8",
    }).stdout,
  );
  assert.equal(after.ok, false);
  assert.match(after.issues[0], /updater pubkey is the template placeholder/);
  assert.match(
    call(app, ["ota", "keys"], false).error,
    /Install apps\/desktop dependencies first/,
  );
  assert.match(
    call(app, ["ota", "publish", "ios"], false).error,
    /Expected unikit ota keys/,
  );
  assert.match(
    call(app, ["ota", "keys", "--force"], false).error,
    /Install apps\/desktop dependencies first/,
  );
  const replay = temp(t);
  call(replay, [
    "new",
    "--config",
    resolve(app, "unikit.config.json"),
    "--skip-install",
    "--skip-git",
  ]);
  assert.equal(call(resolve(replay, "notes"), ["info"]).ota.url, origin);
  const stale = temp(t);
  call(stale, [
    "new",
    "notes",
    "--mobile",
    "expo",
    "--skip-install",
    "--skip-git",
  ]);
  const staleApp = resolve(stale, "notes");
  writeFileSync(resolve(staleApp, "unikit.config.json"), "{broken");
  assert.match(
    call(staleApp, ["add", "ota", "--url", origin, "--skip-install"], false)
      .error,
    /JSON/,
  );
});

test("add ota refuses a user-edited JSON leaf it also changes", (t) => {
  const dir = temp(t);
  call(dir, [
    "new",
    "notes",
    "--mobile",
    "expo",
    "--desktop",
    "tauri",
    "--ota-url",
    origin,
    "--skip-install",
    "--skip-git",
  ]);
  const app = resolve(dir, "notes");
  const appJson = resolve(app, "apps/mobile/app.json");
  const edited = JSON.parse(readFileSync(appJson, "utf8"));
  edited.expo.updates.url = "https://elsewhere.example.com/expo/manifest";
  writeFileSync(appJson, JSON.stringify(edited));
  const result = call(
    app,
    ["add", "ota", "--url", "https://updates.example.net", "--skip-install"],
    false,
  );
  assert.match(
    result.error,
    /Conflict: apps\/mobile\/app\.json\.expo\.updates\.url/,
  );
  assert.equal(
    JSON.parse(readFileSync(appJson, "utf8")).expo.updates.url,
    "https://elsewhere.example.com/expo/manifest",
  );
  const restored = JSON.parse(
    files(JSON.parse(readFileSync(resolve(app, "unikit.config.json"), "utf8")))[
      "apps/mobile/app.json"
    ],
  );
  writeFileSync(
    appJson,
    JSON.stringify({
      ...restored,
      expo: {
        ...restored.expo,
        updates: {
          ...restored.expo.updates,
          requestHeaders: { "expo-channel-name": "staging" },
        },
      },
    }),
  );
  const merged = call(app, [
    "add",
    "ota",
    "--url",
    "https://updates.example.net",
    "--skip-install",
  ]);
  assert.deepEqual(merged.files, [
    "apps/desktop/src-tauri/tauri.conf.json",
    "apps/mobile/app.json",
    "updates/README.md",
    "unikit.config.json",
  ]);
  const expo = read(app, "apps/mobile/app.json").expo;
  assert.equal(expo.updates.url, "https://updates.example.net/expo/manifest");
  assert.equal(expo.updates.requestHeaders["expo-channel-name"], "staging");
});

test("nsh platform composes with web, notes example, existing layouts and ota", (t) => {
  const nshOnly = { ...base, platforms: { ...base.platforms, nsh: "nsh" } };
  assert.equal(validate(ota(nshOnly)).ota.url, origin);
  assert.equal(
    validate(ota({ ...nshOnly, layout: "existing" })).platforms.nsh,
    "nsh",
  );
  const plain = files(nshOnly);
  const enabled = files(ota(nshOnly));
  const withNotes = files(ota({ ...nshOnly, example: true }));
  assert.ok(plain["apps/nsh/nsh.json"]);
  assert.ok(plain["apps/nsh/App.tsx"]);
  assert.equal(plain["apps/nsh/updater.ts"], undefined);
  assert.equal(JSON.parse(plain["apps/nsh/nsh.json"]).updater, undefined);
  assert.ok(enabled["apps/nsh/updater.ts"]);
  const nshJson = JSON.parse(enabled["apps/nsh/nsh.json"]);
  assert.equal(nshJson.updater.url, `${origin}/nsh/latest.json`);
  assert.equal(nshJson.updater.publicKey, PLACEHOLDER_PUBKEY);
  assert.deepEqual(nshJson.updater.packages.roots, [PLACEHOLDER_PUBKEY]);
  assert.match(enabled["updates/.gitignore"], /keys\/\*\.secret/);
  assert.match(enabled["AGENTS.md"], /apps\/nsh owns the NSH native TSX app/);
  assert.equal(
    JSON.parse(withNotes["apps/nsh/package.json"]).dependencies["@starter/features"],
    "0.0.0",
  );
  assert.match(withNotes["apps/nsh/App.tsx"], /@starter\/features\/notes/);

  const dir = temp(t);
  call(dir, ["new", "notes", "--nsh", "--ota-url", origin, "--skip-install", "--skip-git"]);
  const app = resolve(dir, "notes");
  const doctor = JSON.parse(
    spawnSync(process.execPath, [cli, "doctor", "--json"], {
      cwd: app,
      encoding: "utf8",
    }).stdout,
  );
  assert.equal(doctor.ok, false);
  assert.match(doctor.issues[0], /apps\/nsh\/nsh\.json: updater public key/);
  assert.match(
    call(app, ["ota", "keys", "tauri"], false).error,
    /requires add desktop/,
  );
});

const HARNESS = `
import { createServer } from "node:http";
const worker = (await import(process.argv[2] + "/updates/src/index.js")).default;
const ARTIFACTS = { objects: new Map(), pending: new Map(),
  async put(key, value, options = {}) { this.objects.set(key, { bytes: Buffer.from(value instanceof ReadableStream ? await new Response(value).arrayBuffer() : value ?? ""), type: options.httpMetadata?.contentType ?? "application/octet-stream" }); },
  async createMultipartUpload(key, options = {}) { const uploadId = key + "#" + this.pending.size; this.pending.set(uploadId, { key, type: options.httpMetadata?.contentType, parts: new Map() }); return { uploadId }; },
  resumeMultipartUpload(key, uploadId) { const state = this.pending.get(uploadId); if (!state || state.key !== key) throw Error("No multipart upload"); return {
    uploadPart: async (partNumber, value) => { const bytes = Buffer.from(value instanceof ReadableStream ? await new Response(value).arrayBuffer() : value); state.parts.set(partNumber, bytes); return { partNumber, etag: '"' + partNumber + "-" + bytes.length + '"' }; },
    complete: async (parts) => { this.objects.set(state.key, { bytes: Buffer.concat(parts.map((part) => state.parts.get(part.partNumber))), type: state.type }); this.pending.delete(uploadId); },
    abort: async () => { this.pending.delete(uploadId); } }; },
  entry(key, body) { const s = this.objects.get(key); if (!s) return null; return { key, size: s.bytes.length, httpEtag: '"' + s.bytes.length.toString(16) + '"', uploaded: new Date(), httpMetadata: { contentType: s.type }, ...(body ? { body: new Response(s.bytes).body } : {}), writeHttpMetadata(h) { h.set("content-type", this.httpMetadata.contentType); }, async text() { return s.bytes.toString("utf8"); }, async json() { return JSON.parse(await this.text()); } }; },
  async get(key) { return this.entry(key, true); },
  async list({ prefix = "", delimiter }) { const keys = [...this.objects.keys()].filter((k) => k.startsWith(prefix)).sort(); const prefixes = new Set(); const objects = []; for (const key of keys) { const rest = key.slice(prefix.length); const cut = delimiter ? rest.indexOf(delimiter) : -1; if (cut >= 0) prefixes.add(prefix + rest.slice(0, cut + 1)); else objects.push(this.entry(key, false)); } return { objects, delimitedPrefixes: [...prefixes], truncated: false }; } };
createServer(async (req, res) => {
  const chunks = [];
  for await (const chunk of req) chunks.push(chunk);
  const headers = new Headers();
  for (const [key, value] of Object.entries(req.headers)) if (value) headers.set(key, value);
  const response = await worker.fetch(new Request("http://" + req.headers.host + req.url, { method: req.method, headers, body: ["GET", "HEAD"].includes(req.method) ? undefined : Buffer.concat(chunks) }), { ADMIN_KEY: "e2e-admin-key", ARTIFACTS });
  res.writeHead(response.status, Object.fromEntries(response.headers));
  res.end(Buffer.from(await response.arrayBuffer()));
}).on("clientError", (error) => console.error("harness:", error.message)).listen(0, "127.0.0.1", function () { console.log(this.address().port); });
process.on("uncaughtException", (error) => console.error("harness:", error.message));
process.on("unhandledRejection", (error) => console.error("harness:", error.message));
`;
const runAsync = (args, cwd) =>
  new Promise((done) => {
    const child = spawn(
      process.execPath,
      [cli, ...args, "--no-interactive", "--json"],
      { cwd, stdio: ["ignore", "pipe", "pipe"] },
    );
    let output = "";
    child.stdout.on("data", (chunk) => (output += chunk));
    child.stderr.on("data", (chunk) => (output += chunk));
    child.on("close", (status) => done({ status, output }));
  });
const get = async (url, options) => {
  try {
    return await fetch(url, options);
  } catch (error) {
    throw Error(`GET ${url}: ${error.cause?.message ?? error.message}`);
  }
};
function useLocalWorker(t, worker) {
  for (const [key, value] of Object.entries({ OTA_WORKER: worker, OTA_ADMIN_KEY: "e2e-admin-key" })) {
    const previous = process.env[key];
    process.env[key] = value;
    t.after(() => {
      if (previous === undefined) delete process.env[key];
      else process.env[key] = previous;
    });
  }
}

async function serve(root) {
  const script = join(root, "updates", ".harness.mjs");
  writeFileSync(script, HARNESS);
  const child = spawn(process.execPath, [script, root], {
    stdio: ["ignore", "pipe", "inherit"],
  });
  const worker = await new Promise((resolve, reject) => {
    child.stdout.once("data", (port) =>
      resolve(`http://127.0.0.1:${String(port).trim()}`),
    );
    child.once("exit", (code) => reject(Error(`harness exited with ${code}`)));
  });
  return {
    worker,
    close: () =>
      new Promise((resolve) => {
        child.once("exit", resolve);
        child.kill();
      }),
  };
}

test(
  "live: unikit ota keys, publish and the generated worker serve a real Expo export",
  {
    skip:
      process.env.UNIKIT_OTA_E2E !== "1" &&
      "set UNIKIT_OTA_E2E=1 with network access; UNIKIT_OTA_TAURI=1 also builds and publishes desktop",
  },
  async (t) => {
    const dir = temp(t);
    call(dir, [
      "new",
      "notes",
      "--mobile",
      "expo",
      "--desktop",
      "tauri",
      "--ota-url",
      origin,
      "--skip-git",
    ]);
    const app = resolve(dir, "notes");
    const { worker, close } = await serve(app);
    t.after(close);
    useLocalWorker(t, worker);
    const keys = call(app, ["ota", "keys"]);
    assert.equal(keys.files.join(), "apps/desktop/src-tauri/tauri.conf.json");
    const doctor = spawnSync(process.execPath, [cli, "doctor", "--json"], {
      cwd: app,
      encoding: "utf8",
    });
    assert.equal(doctor.status, 0, doctor.stdout);
    const published = call(app, [
      "ota",
      "publish",
      "expo",
      "--platform",
      "android",
    ]);
    assert.equal(published.active, true);
    assert.equal(published.manifest.runtimeVersion, published.runtimeVersion);
    const headers = {
      "expo-runtime-version": published.runtimeVersion,
      "expo-platform": "android",
      "expo-channel-name": "production",
    };
    const manifest = await get(`${worker}/expo/manifest`, { headers });
    assert.equal(manifest.status, 200);
    assert.deepEqual(await manifest.json(), published.manifest);
    const bundle = await get(
      published.manifest.update.launchAsset.url.replace(origin, worker),
    );
    assert.equal(bundle.status, 200);
    assert.equal(
      createHash("sha256")
        .update(Buffer.from(await bundle.arrayBuffer()))
        .digest("base64url"),
      published.manifest.update.launchAsset.hash,
    );
    assert.deepEqual(
      call(app, ["ota", "list", "expo", "--platform", "android"]),
      { current: published.updateId, ids: [published.updateId] },
    );
    if (process.env.UNIKIT_OTA_TAURI !== "1") return;
    const build = await runAsync(["build", "desktop"], app);
    assert.equal(build.status, 0, build.output.slice(-4000));
    const release = call(app, ["ota", "publish", "tauri", "--notes", "e2e"]);
    assert.ok(
      release.release.platforms[
        `${process.platform === "linux" ? "linux" : process.platform === "darwin" ? "darwin" : "windows"}-x86_64`
      ],
    );
    const latest = await get(`${worker}/tauri/latest.json`);
    assert.equal(latest.status, 200);
    const platform = (await latest.json()).platforms[
      `${process.platform === "linux" ? "linux" : process.platform === "darwin" ? "darwin" : "windows"}-x86_64`
    ];
    assert.equal((await get(platform.url.replace(origin, worker))).status, 200);
  },
);

test(
  "live: unikit ota keys, publish, verify and rollback work with a real nsh CLI",
  {
    skip:
      process.env.UNIKIT_OTA_NSH !== "1" &&
      "set UNIKIT_OTA_NSH=1 (and NSH_BIN if nsh is not on PATH)",
  },
  async (t) => {
    const dir = temp(t);
    call(dir, [
      "new",
      "notes",
      "--nsh",
      "--example",
      "--ota-url",
      origin,
      "--skip-install",
      "--skip-git",
    ]);
    const app = resolve(dir, "notes");
    const nshBin = process.env.NSH_BIN || "nsh";
    const built = spawnSync(nshBin, ["build", "--release", "."], {
      cwd: resolve(app, "apps/nsh"),
      encoding: "utf8",
    });
    assert.equal(built.status, 0, built.stdout + built.stderr);

    const { worker, close } = await serve(app);
    t.after(close);
    useLocalWorker(t, worker);

    const keys = call(app, ["ota", "keys", "nsh"]);
    assert.deepEqual(keys.files, ["apps/nsh/nsh.json"]);
    assert.equal(keys.nsh.cert, "updates/keys/nsh-release.cert");
    const doctor = spawnSync(process.execPath, [cli, "doctor", "--json"], {
      cwd: app,
      encoding: "utf8",
    });
    assert.equal(doctor.status, 0, doctor.stdout);

    const dry = call(app, [
      "ota",
      "publish",
      "nsh",
      "--build",
      "2",
      "--version",
      "0.1.1",
      "--dry-run",
    ]);
    assert.equal(dry.dryRun, true);
    assert.equal(dry.build, "2");

    const r2 = call(app, [
      "ota",
      "publish",
      "nsh",
      "--build",
      "2",
      "--version",
      "0.1.1",
      "--notes",
      "Release 2",
    ]);
    assert.equal(r2.active, true);
    assert.equal(r2.build, "2");

    const latestRes = await get(`${worker}/nsh/latest.json`);
    assert.equal(latestRes.status, 200);
    const latestJson = await latestRes.json();
    assert.equal(latestJson.package.build, 2);
    const sigRes = await get(`${worker}/nsh/latest.json.sig`);
    assert.equal(sigRes.status, 200);
    assert.ok((await sigRes.text()).trim().length > 20);
    const pkgRes = await get(latestJson.package.url.replace(origin, worker));
    assert.equal(pkgRes.status, 200);
    const pkgBytes = Buffer.from(await pkgRes.arrayBuffer());
    assert.equal(
      createHash("sha256").update(pkgBytes).digest("hex"),
      latestJson.package.sha256,
    );
    const downloaded = resolve(dir, "downloaded.nshpkg");
    writeFileSync(downloaded, pkgBytes);
    const verified = spawnSync(
      nshBin,
      ["verify", "--root", resolve(app, "updates/keys/nsh-root.pub"), downloaded],
      { cwd: app, encoding: "utf8" },
    );
    assert.equal(verified.status, 0, verified.stdout + verified.stderr);

    const r3 = call(app, [
      "ota",
      "publish",
      "nsh",
      "--build",
      "3",
      "--version",
      "0.1.2",
    ]);
    assert.equal(r3.active, true);
    assert.deepEqual(call(app, ["ota", "list", "nsh"]), {
      current: "3",
      ids: ["2", "3"],
    });
    assert.deepEqual(call(app, ["ota", "activate", "nsh", "--id", "2"]), {
      active: "2",
    });
    const rolled = await (await get(`${worker}/nsh/latest.json`)).json();
    assert.equal(rolled.package.build, 2);
  },
);
