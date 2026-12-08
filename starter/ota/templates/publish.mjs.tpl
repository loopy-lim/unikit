#!/usr/bin/env node
/**
 * Publishes OTA artifacts to the updates worker described in ../README.md.
 *
 *   node scripts/publish.mjs publish expo --platform android|ios [--channel production] [--dir <export dir>] [--no-activate] [--dry-run]
 *   node scripts/publish.mjs publish tauri [--version 1.2.0] [--notes "..."] [--arch x86_64,aarch64] [--dir <bundle dir>] [--dry-run]
 *   node scripts/publish.mjs publish nsh [--channel production] [--version 1.2.0] [--build 2] [--notes "..."] [--dir <release dir>] [--no-activate] [--dry-run]
 *   node scripts/publish.mjs list expo --platform android|ios [--channel production]
 *   node scripts/publish.mjs list nsh [--channel production]
 *   node scripts/publish.mjs activate expo --platform android|ios --channel production --id <updateId>
 *   node scripts/publish.mjs activate nsh [--channel production] --id <build>
 *
 * OTA_ADMIN_KEY holds the worker's ADMIN_KEY (uploads only). OTA_WORKER overrides
 * the upload origin, which otherwise comes from ota.url in unikit.config.json.
 */
import { spawnSync } from "node:child_process";
import { createHash, randomUUID } from "node:crypto";
import {
  closeSync,
  mkdirSync,
  openSync,
  readFileSync,
  readSync,
  readdirSync,
  statSync,
  writeFileSync,
} from "node:fs";
import { createRequire } from "node:module";
import { basename, join, resolve, sep } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";

const TYPES = {
  hbc: "application/javascript",
  js: "application/javascript",
  mjs: "application/javascript",
  json: "application/json",
  png: "image/png",
  jpg: "image/jpeg",
  jpeg: "image/jpeg",
  gif: "image/gif",
  webp: "image/webp",
  svg: "image/svg+xml",
  ttf: "font/ttf",
  otf: "font/otf",
  woff: "font/woff",
  woff2: "font/woff2",
  mp3: "audio/mpeg",
  wav: "audio/wav",
  m4a: "audio/mp4",
  mp4: "video/mp4",
  html: "text/html",
  txt: "text/plain",
  pdf: "application/pdf",
  exe: "application/vnd.microsoft.portable-executable",
  msi: "application/x-msi",
  AppImage: "application/octet-stream",
  deb: "application/vnd.debian.binary-package",
  rpm: "application/x-rpm",
  nshpkg: "application/octet-stream",
  sig: "text/plain",
};
const FALLBACK = { linux: "appimage", windows: "nsis" };
const ARTIFACTS = [
  [".AppImage.tar.gz", "linux", ""],
  [".AppImage", "linux", "appimage"],
  [".deb", "linux", "deb"],
  [".rpm", "linux", "rpm"],
  [".app.tar.gz", "darwin", ""],
  [".nsis.zip", "windows", "nsis"],
  ["-setup.exe", "windows", "nsis"],
  [".msi.zip", "windows", "msi"],
  [".msi", "windows", "msi"],
];
const MAX_BODY = 95 * 1024 * 1024;
const PART = 64 * 1024 * 1024;
const TRIPLES = {
  "x86_64-unknown-linux-gnu": ["x86_64"],
  "aarch64-unknown-linux-gnu": ["aarch64"],
  "x86_64-apple-darwin": ["x86_64"],
  "aarch64-apple-darwin": ["aarch64"],
  "universal-apple-darwin": ["aarch64", "x86_64"],
  "x86_64-pc-windows-msvc": ["x86_64"],
  "aarch64-pc-windows-msvc": ["aarch64"],
};
const HOST_ARCH = { x64: "x86_64", arm64: "aarch64" }[process.arch];
const KEY = /^[A-Za-z0-9._+-]+(?:\/[A-Za-z0-9._+-]+)*$/;
const mobile = fileURLToPath(new URL("../../apps/mobile/", import.meta.url));
const desktop = fileURLToPath(new URL("../../apps/desktop/", import.meta.url));
const nshDir = fileURLToPath(new URL("../../apps/nsh/", import.meta.url));
const keysDir = fileURLToPath(new URL("../keys/", import.meta.url));
const running = process.argv[1] && import.meta.url === pathToFileURL(resolve(process.argv[1])).href;

export const contentType = (name) =>
  name.endsWith(".tar.gz")
    ? "application/gzip"
    : (TYPES[name.slice(name.lastIndexOf(".") + 1)] ?? "application/octet-stream");
const hash = (algorithm, file) => createHash(algorithm).update(readFileSync(file)).digest(algorithm === "md5" ? "hex" : "base64url");

function parse(argv, spec) {
  const options = { _: [] };
  for (let i = 0; i < argv.length; i++) {
    const arg = argv[i];
    if (!arg.startsWith("--")) {
      options._.push(arg);
      continue;
    }
    const cut = arg.indexOf("=");
    const key = arg.slice(2, cut > 2 ? cut : undefined);
    if (!(key in spec)) throw Error(`Unknown option ${arg}`);
    const value = cut > 2 ? arg.slice(cut + 1) : spec[key] === Boolean ? "true" : argv[++i];
    if (value === undefined || (spec[key] === Boolean && !["true", "false"].includes(value)))
      throw Error(`${arg} expects ${spec[key] === Boolean ? "true or false" : "a value"}`);
    options[key] = spec[key] === Boolean ? value === "true" : value;
  }
  return options;
}
function need(options, key, fallback) {
  const value = options[key] ?? fallback;
  if (value === undefined) throw Error(`--${key} is required`);
  return value;
}
function origin() {
  const config = JSON.parse(readFileSync(new URL("../../unikit.config.json", import.meta.url), "utf8"));
  const url = config.ota?.url;
  if (typeof url !== "string") throw Error("unikit.config.json has no ota.url; run unikit add ota --url https://<origin>");
  return url;
}
function npm(args) {
  const run = spawnSync("npm", ["exec", "--", ...args], {
    cwd: mobile,
    encoding: "utf8",
    shell: process.platform === "win32",
    maxBuffer: 256 << 20,
  });
  const log = `${run.stderr ?? ""}${run.stdout ?? ""}`.trim().split("\n").slice(-6).join("\n");
  if (run.error || run.status !== 0) throw Error(`${args.join(" ")} failed in apps/mobile:\n${log}`);
  return run.stdout;
}
function runtimeVersion(platform) {
  const lines = npm(["expo-updates", "runtimeversion:resolve", "--platform", platform]).trim().split("\n");
  const { runtimeVersion } = JSON.parse(lines.at(-1));
  if (typeof runtimeVersion !== "string" || !runtimeVersion) throw Error("expo-updates returned no runtime version");
  return runtimeVersion;
}
function expoClient() {
  try {
    const { getConfig } = createRequire(join(mobile, "package.json"))("@expo/config");
    return getConfig(mobile, { isPublicConfig: true, skipSDKVersionRequirement: true }).exp;
  } catch {
    return undefined;
  }
}
function exported(dir, relative) {
  if (!KEY.test(relative) || relative.split("/").some((part) => part === "." || part === ".."))
    throw Error(`Unsupported export path: ${relative}`);
  const file = resolve(dir, relative);
  if (!file.startsWith(resolve(dir) + sep) || !statSync(file, { throwIfNoEntry: false })?.isFile())
    throw Error(`Export file missing: ${relative}`);
  return file;
}
export function expoManifest({ id, createdAt, runtimeVersion, origin, platform, channel, dir, metadata, expoClient }) {
  const entry = metadata?.fileMetadata?.[platform];
  if (typeof entry?.bundle !== "string" || !Array.isArray(entry.assets))
    throw Error(`metadata.json has no ${platform} export`);
  const base = `${origin}/expo/${runtimeVersion}/${platform}/${channel}/${id}`;
  const asset = (relative, fileExtension) => {
    const file = exported(dir, relative);
    return {
      key: fileExtension ? basename(relative) : hash("md5", file),
      contentType: contentType(fileExtension ?? relative),
      url: `${base}/${relative}`,
      hash: hash("sha256", file),
      ...(fileExtension ? { fileExtension } : {}),
    };
  };
  return {
    runtimeVersion,
    update: {
      id,
      createdAt,
      runtimeVersion,
      launchAsset: asset(entry.bundle),
      assets: entry.assets.map((item) => asset(item.path, item.ext)),
      metadata: expoClient ? { expoClient } : {},
    },
  };
}
export function updaterArtifacts(dir, depth = 3) {
  if (depth < 0) return [];
  return readdirSync(dir, { withFileTypes: true }).flatMap((entry) => {
    const path = join(dir, entry.name);
    if (entry.isDirectory()) return updaterArtifacts(path, depth - 1);
    const type = ARTIFACTS.find(([suffix]) => entry.name.endsWith(suffix));
    if (!type || !statSync(`${path}.sig`, { throwIfNoEntry: false })?.isFile()) return [];
    return [{ name: entry.name, path, signature: readFileSync(`${path}.sig`, "utf8").trim() }];
  });
}
export function tauriRelease({ version, notes, origin, artifacts, arches, now = new Date().toISOString() }) {
  if (!/^\d+\.\d+\.\d+(?:[-+][0-9A-Za-z.-]+)?$/.test(version)) throw Error(`Not a release version: ${version}`);
  if (!artifacts.length)
    throw Error(
      "No updater artifacts found: build desktop first and look for …AppImage, …-setup.exe, ….msi or ….app.tar.gz next to a .sig file in src-tauri/target/release/bundle",
    );
  const targets = {};
  for (const artifact of artifacts) {
    const [, os, installer] = ARTIFACTS.find(([suffix]) => artifact.name.endsWith(suffix));
    const named = /(amd64|x64)/.test(artifact.name) ? ["x86_64"] : /(aarch64|arm64)/.test(artifact.name) ? ["aarch64"] : /(i386|i686)/.test(artifact.name) ? ["i686"] : undefined;
    const arch = named ?? arches ?? [HOST_ARCH];
    if (!arch) throw Error(`Cannot tell the architecture of ${artifact.name}; pass --arch`);
    for (const item of arch) targets[`${os}-${item}${installer ? `-${installer}` : ""}`] = artifact;
  }
  for (const [os, installer] of Object.entries(FALLBACK))
    for (const arch of new Set(Object.keys(targets).filter((key) => key.startsWith(`${os}-`)).map((key) => key.split("-")[1])))
      if (targets[`${os}-${arch}-${installer}`]) targets[`${os}-${arch}`] = targets[`${os}-${arch}-${installer}`];
  return {
    version,
    ...(notes ? { notes } : {}),
    pub_date: now,
    platforms: Object.fromEntries(
      Object.keys(targets)
        .sort()
        .map((key) => [
          key,
          { signature: targets[key].signature, url: `${origin}/tauri/${version}/${targets[key].name}` },
        ]),
    ),
  };
}
export function nshRelease({ dir, channel = "production", origin }) {
  const manifestPath = exported(dir, "latest.json");
  const sigPath = exported(dir, "latest.json.sig");
  const manifestText = readFileSync(manifestPath, "utf8");
  const manifest = JSON.parse(manifestText);
  const pkg = manifest?.package;
  if (!pkg || !/^[1-9]\d{0,9}$/.test(String(pkg.build ?? "")) || typeof pkg.url !== "string")
    throw Error("NSH latest.json must include a signed package entry with build and url");
  const build = String(pkg.build);
  const name = basename(pkg.url.split("?")[0]);
  const pkgPath = exported(dir, name);
  const expectedPrefix = `${origin}/nsh/releases/${build}/`;
  if (!pkg.url.startsWith(expectedPrefix))
    throw Error(`NSH latest.json package.url must start with ${expectedPrefix}`);
  return {
    channel,
    build,
    version: manifest.version,
    manifest,
    manifestText,
    manifestPath,
    sigPath,
    packageFile: { key: `nsh/releases/${build}/${name}`, file: pkgPath, type: contentType(name) },
  };
}
function nshCli(args, cwd) {
  const bin = process.env.NSH_BIN || "nsh";
  const run = spawnSync(bin, args, {
    cwd,
    encoding: "utf8",
    shell: process.platform === "win32",
    maxBuffer: 256 << 20,
  });
  if (run.error?.code === "ENOENT")
    throw Error(`nsh CLI not found (${bin}); install nsh or set NSH_BIN`);
  const log = `${run.stderr ?? ""}${run.stdout ?? ""}`.trim().split("\n").slice(-6).join("\n");
  if (run.error || run.status !== 0) throw Error(`${bin} ${args.join(" ")} failed:\n${log}`);
  return run.stdout;
}
function buildArches(dir) {
  const triple = dir.split(sep).find((part) => part in TRIPLES);
  return triple ? TRIPLES[triple] : [HOST_ARCH].filter(Boolean);
}
async function api(worker, token, method, path, body, type = "application/json") {
  const [route, query] = path.split("?");
  const url = `${worker}/${route.split("/").map(encodeURIComponent).join("/")}${query ? `?${query}` : ""}`;
  const payload =
    body === undefined || Buffer.isBuffer(body) || typeof body === "string"
      ? body
      : JSON.stringify(body);
  const response = await fetch(url, {
    method,
    headers: { authorization: `Bearer ${token}`, "content-type": type },
    body: payload,
  });
  const text = await response.text();
  if (!response.ok) throw Error(`${method} ${path}: ${response.status} ${text}`);
  return response.status === 204 ? null : JSON.parse(text);
}
async function upload(worker, token, key, file, type) {
  const bytes = statSync(file).size;
  if (bytes <= MAX_BODY) return api(worker, token, "PUT", `_admin/${key}`, readFileSync(file), type);
  const route = `_admin/_multipart/${key}`;
  const { uploadId } = await api(worker, token, "POST", route, undefined, type);
  const query = `?upload=${encodeURIComponent(uploadId)}`;
  const handle = openSync(file, "r");
  const parts = [];
  try {
    for (let number = 1, offset = 0; offset < bytes; number++, offset += PART) {
      const chunk = Buffer.alloc(Math.min(PART, bytes - offset));
      readSync(handle, chunk, 0, chunk.length, offset);
      const { etag } = await api(worker, token, "PUT", `${route}${query}&part=${number}`, chunk, "application/octet-stream");
      parts.push({ partNumber: number, etag });
    }
  } catch (error) {
    await api(worker, token, "DELETE", `${route}${query}`).catch(() => {});
    throw error;
  } finally {
    closeSync(handle);
  }
  return { ...(await api(worker, token, "POST", `${route}${query}`, { parts })), bytes, via: "multipart" };
}
async function pool(items, limit, work) {
  const results = [];
  let next = 0;
  await Promise.all(
    Array.from({ length: Math.min(limit, items.length) }, async () => {
      while (next < items.length) results.push(await work(items[next++]));
    }),
  );
  return results;
}
async function publishExpo(options) {
  const platform = need(options, "platform");
  const channel = need(options, "channel", "production");
  const target = origin();
  const runtime = runtimeVersion(platform);
  const dir = options.dir
    ? resolve(options.dir)
    : join(mobile, "dist", "ota", platform);
  if (!options.dir && !options["skip-export"])
    npm(["expo", "export", "--platform", platform, "--output-dir", dir]);
  const metadata = JSON.parse(readFileSync(join(dir, "metadata.json"), "utf8"));
  const updateId = randomUUID();
  const manifest = expoManifest({
    id: updateId,
    createdAt: new Date().toISOString(),
    runtimeVersion: runtime,
    origin: target,
    platform,
    channel,
    dir,
    metadata,
    expoClient: expoClient(),
  });
  const prefix = `expo/${runtime}/${platform}/${channel}/${updateId}`;
  const entry = metadata.fileMetadata[platform];
  const files = [
    { relative: entry.bundle, type: contentType(entry.bundle) },
    ...entry.assets.map((item) => ({ relative: item.path, type: contentType(item.ext) })),
  ].map((item) => ({ key: `${prefix}/${item.relative}`, file: exported(dir, item.relative), type: item.type }));
  const summary = { runtimeVersion: runtime, updateId, platform, channel, files: files.map((f) => f.key), manifest };
  if (options["dry-run"]) return { dryRun: true, ...summary };
  const token = process.env.OTA_ADMIN_KEY;
  if (!token) throw Error("Set OTA_ADMIN_KEY to the worker's ADMIN_KEY");
  const worker = process.env.OTA_WORKER ?? target;
  await pool(files, 6, (file) => upload(worker, token, file.key, file.file, file.type));
  await api(worker, token, "PUT", `_admin/${prefix}/manifest.json`, JSON.stringify(manifest), "application/json; charset=utf-8");
  if (options["no-activate"]) return { ...summary, active: false };
  await api(worker, token, "POST", `_admin/expo/${runtime}/${platform}/${channel}/activate`, { id: updateId });
  return { ...summary, active: true };
}
async function publishTauri(options) {
  const target = origin();
  const dir = options.dir ? resolve(options.dir) : join(desktop, "src-tauri", "target", "release", "bundle");
  const version =
    options.version ??
    JSON.parse(readFileSync(join(desktop, "src-tauri", "tauri.conf.json"), "utf8")).version;
  const arches = options.arch ? options.arch.split(",").map((item) => item.trim()) : buildArches(dir);
  const artifacts = updaterArtifacts(dir);
  const release = tauriRelease({ version, notes: options.notes, origin: target, artifacts, arches });
  const files = artifacts.map((artifact) => ({ key: `tauri/${version}/${artifact.name}`, file: artifact.path, type: contentType(artifact.name) }));
  const summary = { version, files: files.map((f) => f.key), release };
  if (options["dry-run"]) return { dryRun: true, ...summary };
  const token = process.env.OTA_ADMIN_KEY;
  if (!token) throw Error("Set OTA_ADMIN_KEY to the worker's ADMIN_KEY");
  const worker = process.env.OTA_WORKER ?? target;
  await pool(files, 4, (file) => upload(worker, token, file.key, file.file, file.type));
  await api(worker, token, "PUT", "_admin/tauri/latest.json", release, "application/json; charset=utf-8");
  return summary;
}
async function publishNsh(options) {
  const channel = need(options, "channel", "production");
  const target = origin();
  let dir = options.dir ? resolve(options.dir) : undefined;
  if (!dir) {
    const config = JSON.parse(readFileSync(join(nshDir, "nsh.json"), "utf8"));
    const build = String(options.build ?? config.build);
    if (!/^[1-9]\d{0,9}$/.test(build)) throw Error(`Invalid NSH build number: ${build}`);
    const version = options.version ?? config.version;
    const releaseKey = join(keysDir, "nsh-release.secret");
    const releaseCert = join(keysDir, "nsh-release.cert");
    const updateKey = join(keysDir, "nsh-update.secret");
    for (const file of [releaseKey, releaseCert, updateKey])
      if (!statSync(file, { throwIfNoEntry: false })?.isFile())
        throw Error(`Missing ${basename(file)} in updates/keys; run unikit ota keys`);
    dir = join(nshDir, ".nsh", "ota", channel, build);
    mkdirSync(dir, { recursive: true });
    const pkgFile = join(dir, `${config.id}-${build}.nshpkg`);
    nshCli(
      [
        "publish",
        "--key",
        releaseKey,
        "--cert",
        releaseCert,
        "--app-version",
        version,
        "--build",
        build,
        "--source-map",
        "none",
        "-o",
        pkgFile,
        nshDir,
      ],
      nshDir,
    );
    const manifestArgs = [
      "update-manifest",
      "--package",
      pkgFile,
      "--key",
      updateKey,
      "--entry",
      nshDir,
      "--base-url",
      `${target}/nsh/releases/${build}`,
      "-o",
      dir,
    ];
    if (options.notes) {
      const notesFile = join(dir, "notes.md");
      writeFileSync(notesFile, options.notes);
      manifestArgs.push("--notes", notesFile);
    }
    nshCli(manifestArgs, nshDir);
  }
  const release = nshRelease({ dir, channel, origin: target });
  const manifestKey = `nsh/${channel}/${release.build}/latest.json`;
  const sigKey = `nsh/${channel}/${release.build}/latest.json.sig`;
  const summary = {
    channel,
    build: release.build,
    version: release.version,
    files: [release.packageFile.key, manifestKey, sigKey],
    manifest: release.manifest,
  };
  if (options["dry-run"]) return { dryRun: true, ...summary };
  const token = process.env.OTA_ADMIN_KEY;
  if (!token) throw Error("Set OTA_ADMIN_KEY to the worker's ADMIN_KEY");
  const worker = process.env.OTA_WORKER ?? target;
  await upload(worker, token, release.packageFile.key, release.packageFile.file, release.packageFile.type);
  await api(worker, token, "PUT", `_admin/${manifestKey}`, release.manifestText, "application/json; charset=utf-8");
  await upload(worker, token, sigKey, release.sigPath, "text/plain; charset=utf-8");
  if (options["no-activate"]) return { ...summary, active: false };
  await api(worker, token, "POST", `_admin/nsh/${channel}/activate`, { id: release.build });
  return { ...summary, active: true };
}
async function main(argv) {
  const [command, target, ...rest] = argv;
  const common = { platform: String, channel: String, dir: String, "dry-run": Boolean };
  if (command === "publish" && target === "expo")
    return publishExpo(parse(rest, { ...common, "no-activate": Boolean, "skip-export": Boolean }));
  if (command === "publish" && target === "tauri")
    return publishTauri(parse(rest, { ...common, version: String, notes: String, arch: String }));
  if (command === "publish" && target === "nsh")
    return publishNsh(parse(rest, { ...common, version: String, build: String, notes: String, "no-activate": Boolean }));
  if (command === "list" && target === "expo") {
    const options = parse(rest, common);
    const platform = need(options, "platform");
    const channel = need(options, "channel", "production");
    const token = process.env.OTA_ADMIN_KEY;
    if (!token) throw Error("Set OTA_ADMIN_KEY to the worker's ADMIN_KEY");
    return api(process.env.OTA_WORKER ?? origin(), token, "GET", `_admin/expo/${runtimeVersion(platform)}/${platform}/${channel}`);
  }
  if (command === "list" && target === "nsh") {
    const options = parse(rest, common);
    const channel = need(options, "channel", "production");
    const token = process.env.OTA_ADMIN_KEY;
    if (!token) throw Error("Set OTA_ADMIN_KEY to the worker's ADMIN_KEY");
    return api(process.env.OTA_WORKER ?? origin(), token, "GET", `_admin/nsh/${channel}`);
  }
  if (command === "activate" && target === "expo") {
    const options = parse(rest, { ...common, id: String });
    const platform = need(options, "platform");
    const channel = need(options, "channel", "production");
    const token = process.env.OTA_ADMIN_KEY;
    if (!token) throw Error("Set OTA_ADMIN_KEY to the worker's ADMIN_KEY");
    return api(process.env.OTA_WORKER ?? origin(), token, "POST", `_admin/expo/${runtimeVersion(platform)}/${platform}/${channel}/activate`, { id: need(options, "id") });
  }
  if (command === "activate" && target === "nsh") {
    const options = parse(rest, { ...common, id: String });
    const channel = need(options, "channel", "production");
    const token = process.env.OTA_ADMIN_KEY;
    if (!token) throw Error("Set OTA_ADMIN_KEY to the worker's ADMIN_KEY");
    return api(process.env.OTA_WORKER ?? origin(), token, "POST", `_admin/nsh/${channel}/activate`, { id: need(options, "id") });
  }
  throw Error("Expected publish|list|activate expo|tauri|nsh; see the header of this script");
}

if (running) {
  main(process.argv.slice(2))
    .then((result) => console.log(JSON.stringify(result, null, 2)))
    .catch((error) => {
      console.error(JSON.stringify({ error: error.message }, null, 2));
      process.exitCode = 1;
    });
}
