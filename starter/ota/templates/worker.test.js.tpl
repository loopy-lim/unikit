import test from "node:test";
import assert from "node:assert/strict";
import { createHash, randomUUID } from "node:crypto";
import worker from "../src/index.js";

const origin = "https://updates.example.com";
const admin = { authorization: "Bearer test-secret" };
const id = "0eef8214-48a3-4089-940b-3f7660f5e7be";
const older = "5a0f4d9a-6a3e-4a0c-9b8f-2f3f1f0e9a11";

const bytesOf = async (value) =>
  Buffer.from(value instanceof ReadableStream ? await new Response(value).arrayBuffer() : value ?? "");
class Bucket {
  objects = new Map();
  pending = new Map();
  async createMultipartUpload(key, options = {}) {
    const uploadId = randomUUID();
    this.pending.set(uploadId, { key, type: options.httpMetadata?.contentType, parts: new Map() });
    return { uploadId };
  }
  resumeMultipartUpload(key, uploadId) {
    const state = this.pending.get(uploadId);
    if (!state || state.key !== key) throw Error("No multipart upload");
    return {
      uploadPart: async (partNumber, value) => {
        const bytes = await bytesOf(value);
        state.parts.set(partNumber, bytes);
        return { partNumber, etag: `"${partNumber}-${bytes.length}"` };
      },
      complete: async (parts) => {
        this.objects.set(key, { bytes: Buffer.concat(parts.map((part) => state.parts.get(part.partNumber))), type: state.type });
        this.pending.delete(uploadId);
      },
      abort: async () => {
        this.pending.delete(uploadId);
      },
    };
  }
  async put(key, value, options = {}) {
    const bytes = await bytesOf(value);
    this.objects.set(key, { bytes, type: options.httpMetadata?.contentType ?? "application/octet-stream" });
  }
  entry(key, body) {
    const stored = this.objects.get(key);
    if (!stored) return null;
    const httpEtag = `"${createHash("sha1").update(stored.bytes).digest("hex")}"`;
    return {
      key,
      size: stored.bytes.length,
      httpEtag,
      uploaded: new Date("2026-12-06T00:00:00Z"),
      httpMetadata: { contentType: stored.type },
      ...(body ? { body: new Response(stored.bytes).body } : {}),
      writeHttpMetadata(headers) {
        headers.set("content-type", this.httpMetadata.contentType);
      },
      async text() {
        return stored.bytes.toString("utf8");
      },
      async json() {
        return JSON.parse(await this.text());
      },
    };
  }
  async get(key) {
    return this.entry(key, true);
  }
  async head(key) {
    return this.entry(key, false);
  }
  async list({ prefix = "", delimiter }) {
    const keys = [...this.objects.keys()].filter((key) => key.startsWith(prefix)).sort();
    const prefixes = new Set();
    const objects = [];
    for (const key of keys) {
      const rest = key.slice(prefix.length);
      const cut = delimiter ? rest.indexOf(delimiter) : -1;
      if (cut >= 0) prefixes.add(prefix + rest.slice(0, cut + 1));
      else objects.push(this.entry(key, false));
    }
    return { objects, delimitedPrefixes: [...prefixes], truncated: false };
  }
}
const env = () => ({ ADMIN_KEY: "test-secret", ARTIFACTS: new Bucket() });
const call = (e, method, path, { body, headers = {} } = {}) =>
  worker.fetch(new Request(origin + path, { method, headers, body }), e);
const put = (e, path, body, type = "text/plain", headers = admin) =>
  call(e, "PUT", path, {
    body,
    headers: { ...headers, "content-type": type, "content-length": String(Buffer.byteLength(body)) },
  });
const manifest = { runtimeVersion: "abc", update: { id, runtimeVersion: "abc", launchAsset: {}, assets: [] } };
const upload = async (e, updateId) => {
  const prefix = `/_admin/expo/abc/android/production/${updateId}`;
  await put(e, `${prefix}/bundles/app.hbc`, "bytecode", "application/javascript");
  await put(e, `${prefix}/manifest.json`, JSON.stringify({ ...manifest, update: { ...manifest.update, id: updateId } }), "application/json");
  return (await call(e, "POST", `${prefix.replace(`/${updateId}`, "")}/activate`, { headers: admin, body: JSON.stringify({ id: updateId }) })).status;
};

test("admin routes need the ADMIN_KEY secret", async () => {
  const e = env();
  assert.equal((await call(e, "PUT", "/_admin/tauri/latest.json", { body: "{}" })).status, 401);
  assert.equal((await call(e, "PUT", "/_admin/tauri/latest.json", { body: "{}", headers: { authorization: "Bearer wrong" } })).status, 401);
  assert.equal((await put({ ARTIFACTS: e.ARTIFACTS }, "/_admin/tauri/1.0.0/app.tar.gz", "x")).status, 401);
  assert.equal((await put(e, "/_admin/tauri/1.0.0/app.tar.gz", "x")).status, 200);
  assert.equal(e.ARTIFACTS.objects.get("tauri/1.0.0/app.tar.gz").type, "text/plain");
});

test("expo manifest follows the protocol headers and update files are immutable", async () => {
  const e = env();
  const client = { "expo-runtime-version": "abc", "expo-platform": "android", "expo-channel-name": "production" };
  const missing = await call(e, "GET", "/expo/manifest", { headers: client });
  assert.equal(missing.status, 204);
  assert.equal(missing.headers.get("expo-protocol-version"), "1");
  assert.equal((await call(e, "GET", "/expo/manifest")).status, 400);
  assert.equal((await call(e, "GET", "/expo/manifest", { headers: { ...client, "expo-platform": "web" } })).status, 400);
  assert.equal((await call(e, "GET", "/expo/manifest", { headers: { ...client, "expo-channel-name": "bad channel" } })).status, 400);
  assert.equal(await upload(e, id), 200);
  const served = await call(e, "GET", "/expo/manifest", { headers: client });
  assert.equal(served.status, 200);
  assert.equal(served.headers.get("expo-protocol-version"), "1");
  assert.equal(served.headers.get("cache-control"), "no-store");
  assert.match(served.headers.get("content-type"), /^application\/json/);
  assert.equal((await served.json()).update.id, id);
  assert.equal((await call(e, "GET", "/expo/manifest", { headers: { ...client, "expo-protocol-version": "0" } })).status, 204);
  assert.equal((await call(e, "GET", "/expo/manifest", { headers: { ...client, "expo-protocol-version": "2" } })).status, 200);
  assert.equal((await call(e, "GET", "/expo/manifest", { headers: { ...client, "expo-channel-name": "staging" } })).status, 204);
  assert.equal((await call(e, "GET", "/expo/manifest", { headers: { ...client, "expo-channel-name": "" } })).status, 204);
  const asset = await call(e, "GET", `/expo/abc/android/production/${id}/bundles/app.hbc`);
  assert.equal(asset.status, 200);
  assert.equal(await asset.text(), "bytecode");
  assert.equal(asset.headers.get("content-type"), "application/javascript");
  assert.equal(asset.headers.get("cache-control"), "public, max-age=31536000, immutable");
  assert.equal(await (await call(e, "HEAD", `/expo/abc/android/production/${id}/bundles/app.hbc`)).text(), "");
  assert.equal((await call(e, "GET", `/expo/abc/android/production/${id}/bundles/missing.hbc`)).status, 404);
  for (const path of [
    `/expo/abc/android/production/${id}/..%2Fmanifest.json`,
    `/expo/abc/android/production/${id}/bundles%2Fapp.hbc`,
    "/expo/abc/android/production/not-a-uuid/bundles/app.hbc",
    "/expo/..%2F..%2Fsecret",
  ])
    assert.equal((await call(e, "GET", path)).status, 404, path);
  assert.equal((await call(e, "POST", "/expo/manifest")).status, 405);
  assert.equal((await call(e, "GET", "/nowhere")).status, 404);
});

test("list and activate switch the current update", async () => {
  const e = env();
  const base = "/_admin/expo/abc/android/production";
  assert.deepEqual(await (await call(e, "GET", base, { headers: admin })).json(), { current: null, ids: [] });
  await upload(e, older);
  await upload(e, id);
  assert.deepEqual(await (await call(e, "GET", base, { headers: admin })).json(), { current: id, ids: [older, id].sort() });
  const activate = { headers: { ...admin, "content-type": "application/json" }, body: JSON.stringify({ id: older }) };
  assert.deepEqual(await (await call(e, "POST", `${base}/activate`, activate)).json(), { active: older });
  assert.equal((await call(e, "POST", `${base}/activate`, { ...activate, body: JSON.stringify({ id: "missing" }) })).status, 400);
  assert.equal((await call(e, "POST", `${base}/activate`, { ...activate, body: JSON.stringify({ id: older }) })).status, 200);
  assert.equal((await call(e, "POST", `${base}/activate`, { ...activate, body: JSON.stringify({ id: "00000000-0000-4000-8000-000000000000" }) })).status, 404);
});

test("tauri latest.json and release artifacts are served read-only", async () => {
  const e = env();
  assert.equal((await call(e, "GET", "/tauri/latest.json")).status, 204);
  assert.equal((await call(e, "PUT", "/_admin/tauri/latest.json", { headers: admin, body: JSON.stringify({ version: "1.0.0" }) })).status, 400);
  await put(e, "/_admin/tauri/1.0.0/app.AppImage.tar.gz", "image", "application/gzip");
  await put(e, "/_admin/tauri/1.0.0/app.AppImage.tar.gz.sig", "signature");
  const release = {
    version: "1.0.0",
    pub_date: "2026-12-06T00:00:00.000Z",
    platforms: { "linux-x86_64": { signature: "signature", url: `${origin}/tauri/1.0.0/app.AppImage.tar.gz` } },
  };
  const stored = await call(e, "PUT", "/_admin/tauri/latest.json", { headers: { ...admin, "content-type": "application/json" }, body: JSON.stringify(release) });
  assert.deepEqual(await stored.json(), { version: "1.0.0", targets: ["linux-x86_64"] });
  const latest = await call(e, "GET", "/tauri/latest.json");
  assert.equal(latest.headers.get("cache-control"), "no-store");
  assert.deepEqual(await latest.json(), release);
  const artifact = await call(e, "GET", "/tauri/1.0.0/app.AppImage.tar.gz");
  assert.equal(await artifact.text(), "image");
  assert.equal(artifact.headers.get("content-type"), "application/gzip");
  assert.equal(artifact.headers.get("cache-control"), "public, max-age=31536000, immutable");
  assert.equal((await call(e, "GET", "/tauri/1.0.0/app.AppImage.tar.gz.sig")).status, 200);
  assert.equal((await call(e, "GET", "/tauri/1.0.0/app.msi.zip")).status, 404);
  assert.equal((await call(e, "GET", "/tauri/1.0.0%2F..%2Fx")).status, 404);
  assert.equal((await call(e, "DELETE", "/tauri/latest.json")).status, 405);
});

test("files above the request cap are uploaded as R2 multipart parts", async () => {
  const e = env();
  const key = "/_admin/_multipart/tauri/2.0.0/big_2.0.0_amd64.AppImage";
  assert.equal((await call(e, "POST", key, { body: "{}" })).status, 401);
  const { uploadId } = await (await call(e, "POST", key, { headers: { ...admin, "content-type": "application/octet-stream" } })).json();
  const first = await call(e, "PUT", `${key}?upload=${uploadId}&part=1`, { headers: { ...admin, "content-type": "application/octet-stream", "content-length": "5" }, body: "abcde" });
  assert.deepEqual(await first.json(), { partNumber: 1, etag: '"1-5"' });
  await call(e, "PUT", `${key}?upload=${uploadId}&part=2`, { headers: { ...admin, "content-type": "application/octet-stream", "content-length": "3" }, body: "xyz" });
  assert.equal((await call(e, "GET", "/tauri/2.0.0/big_2.0.0_amd64.AppImage")).status, 404);
  const complete = { headers: { ...admin, "content-type": "application/json" }, body: JSON.stringify({ parts: [{ partNumber: 1, etag: '"1-5"' }, { partNumber: 2, etag: '"2-3"' }] }) };
  assert.deepEqual(await (await call(e, "POST", `${key}?upload=${uploadId}`, complete)).json(), { key: "tauri/2.0.0/big_2.0.0_amd64.AppImage", parts: 2 });
  const served = await call(e, "GET", "/tauri/2.0.0/big_2.0.0_amd64.AppImage");
  assert.equal(await served.text(), "abcdexyz");
  assert.equal(served.headers.get("content-type"), "application/octet-stream");
  assert.equal((await call(e, "PUT", "/_admin/_multipart/tauri/2.0.0/..%2Fx?upload=x&part=1", { headers: admin, body: "a" })).status, 404);
  assert.equal((await call(e, "POST", "/_admin/_multipart/tauri/2.0.0/app", { headers: { ...admin, "content-type": "application/octet-stream" } })).status, 200);
  assert.equal(e.ARTIFACTS.pending.size, 1);
  assert.equal((await call(e, "DELETE", "/_admin/_multipart/tauri/2.0.0/app?upload=missing", { headers: admin })).status, 500);
});

test("nsh latest.json, signature, packages, channels and rollback are served read-only", async () => {
  const e = env();
  assert.equal((await call(e, "GET", "/nsh/latest.json")).status, 204);
  assert.equal((await call(e, "GET", "/nsh/latest.json.sig")).status, 404);
  assert.equal((await call(e, "GET", "/nsh/staging/latest.json")).status, 204);
  assert.deepEqual(await (await call(e, "GET", "/_admin/nsh/production", { headers: admin })).json(), { current: null, ids: [] });
  const uploadNsh = async (channel, build) => {
    const pkg = `app.unikit.demo-${build}.nshpkg`;
    const body = JSON.stringify({
      id: "app.unikit.demo",
      version: `0.1.${build}`,
      platforms: {},
      package: {
        version: `0.1.${build}`,
        build,
        url: `${origin}/nsh/releases/${build}/${pkg}`,
        sha256: "a".repeat(64),
        size: 12,
      },
    });
    assert.equal((await put(e, `/_admin/nsh/releases/${build}/${pkg}`, `pkg-${build}`, "application/octet-stream")).status, 200);
    assert.equal((await put(e, `/_admin/nsh/${channel}/${build}/latest.json`, body, "application/json; charset=utf-8")).status, 200);
    assert.equal((await put(e, `/_admin/nsh/${channel}/${build}/latest.json.sig`, `sig-${build}`, "text/plain; charset=utf-8")).status, 200);
    return { pkg, body };
  };
  const b1 = await uploadNsh("production", 1);
  const b2 = await uploadNsh("production", 2);
  assert.equal((await put(e, "/_admin/nsh/production/3/latest.json", JSON.stringify({ id: "app.unikit.demo", version: "0.1.3", package: { build: 99, url: "x", sha256: "y" } }), "application/json")).status, 400);
  const activate = (channel, build) =>
    call(e, "POST", `/_admin/nsh/${channel}/activate`, {
      headers: { ...admin, "content-type": "application/json" },
      body: JSON.stringify({ id: build }),
    });
  assert.deepEqual(await (await activate("production", "2")).json(), { active: "2" });
  assert.deepEqual(await (await call(e, "GET", "/_admin/nsh/production", { headers: admin })).json(), { current: "2", ids: ["1", "2"] });
  const latest = await call(e, "GET", "/nsh/latest.json");
  assert.equal(latest.status, 200);
  assert.equal(latest.headers.get("cache-control"), "no-store");
  assert.equal(await latest.text(), b2.body);
  const sig = await call(e, "GET", "/nsh/latest.json.sig");
  assert.equal(sig.status, 200);
  assert.equal(sig.headers.get("cache-control"), "no-store");
  assert.equal(await sig.text(), "sig-2");
  const pkg = await call(e, "GET", `/nsh/releases/2/${b2.pkg}`);
  assert.equal(pkg.status, 200);
  assert.equal(await pkg.text(), "pkg-2");
  assert.equal(pkg.headers.get("cache-control"), "public, max-age=31536000, immutable");
  assert.deepEqual(await (await activate("production", "1")).json(), { active: "1" });
  assert.equal(await (await call(e, "GET", "/nsh/latest.json")).text(), b1.body);
  assert.equal(await (await call(e, "GET", "/nsh/latest.json.sig")).text(), "sig-1");
  await uploadNsh("staging", 3);
  assert.deepEqual(await (await activate("staging", "3")).json(), { active: "3" });
  assert.equal(await (await call(e, "GET", "/nsh/staging/latest.json.sig")).text(), "sig-3");
  assert.equal((await activate("production", "bad")).status, 400);
  assert.equal((await activate("production", "99")).status, 404);
  for (const path of [
    "/nsh/releases/2/..%2Flatest.json",
    "/nsh/releases/0/app.nshpkg",
    "/nsh/releases/latest.json",
    "/nsh/production/2/latest.json",
  ])
    assert.equal((await call(e, "GET", path)).status, 404, path);
  assert.equal((await call(e, "POST", "/nsh/latest.json")).status, 405);
});
