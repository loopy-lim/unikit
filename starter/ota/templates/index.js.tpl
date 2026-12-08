/**
 * UniKit OTA worker — Expo Updates manifests, Tauri updater releases, and NSH
 * signed packages served from one R2 bucket. ADMIN_KEY is a Wrangler secret
 * used by scripts/publish.mjs; every other route is read-only.
 *
 *   GET  /expo/manifest                        expo-runtime-version, expo-platform, expo-channel-name headers
 *   GET  /expo/<runtime>/<platform>/<channel>/<updateId>/<file>
 *   GET  /tauri/latest.json
 *   GET  /tauri/<version>/<file>
 *   GET  /nsh/latest.json[.sig]                default production channel
 *   GET  /nsh/<channel>/latest.json[.sig]
 *   GET  /nsh/releases/<build>/<file>
 *   PUT  /_admin/expo/<runtime>/<platform>/<channel>/<updateId>/<file>
 *   POST /_admin/expo/<runtime>/<platform>/<channel>/activate   {"id":"<updateId>"}
 *   GET  /_admin/expo/<runtime>/<platform>/<channel>             {"current":"<updateId>","ids":["<updateId>"]}
 *   PUT  /_admin/tauri/<version>/<file>
 *   GET|PUT /_admin/tauri/latest.json
 *   PUT  /_admin/nsh/releases/<build>/<file>
 *   PUT  /_admin/nsh/<channel>/<build>/latest.json[.sig]
 *   POST /_admin/nsh/<channel>/activate                          {"id":"<build>"}
 *   GET  /_admin/nsh/<channel>                                   {"current":"<build>","ids":["<build>"]}
 *   POST /_admin/_multipart/<file-key>                          starts an R2 multipart upload, returns {"uploadId"}
 *   PUT  /_admin/_multipart/<file-key>?upload=<id>&part=<n>     uploads one part, returns {"etag"}
 *   POST /_admin/_multipart/<file-key>?upload=<id>               {"parts":[{"partNumber":1,"etag":"…"}]} completes it
 */
const PROTOCOL = "1";
const RUNTIME = /^[A-Za-z0-9._-]{1,128}$/;
const CHANNEL = /^[A-Za-z0-9._-]{1,64}$/;
const UPDATE_ID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/;
const VERSION = /^\d+\.\d+\.\d+(?:[-+][0-9A-Za-z.-]+)?$/;
const BUILD = /^[1-9]\d{0,9}$/;
const SEGMENT = /^[A-Za-z0-9._+-]{1,128}$/;
const PLATFORMS = ["android", "ios"];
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
  deb: "application/vnd.debian.binary-package",
  rpm: "application/x-rpm",
  zip: "application/zip",
  nshpkg: "application/octet-stream",
  sig: "text/plain",
};
const IMMUTABLE = "public, max-age=31536000, immutable";

function fail(status, message) {
  throw Object.assign(new Error(message), { status });
}
function json(body, status = 200) {
  return new Response(JSON.stringify(body), {
    status,
    headers: {
      "content-type": "application/json; charset=utf-8",
      "cache-control": "no-store",
    },
  });
}
function empty(headers = {}) {
  return new Response(null, { status: 204, headers });
}
function segments(...parts) {
  return parts.every((part) => SEGMENT.test(part ?? "") && part !== "." && part !== "..")
    ? parts.join("/")
    : fail(404, "Not found");
}
function contentType(key) {
  return key.endsWith(".tar.gz")
    ? "application/gzip"
    : (TYPES[key.slice(key.lastIndexOf(".") + 1)] ?? "application/octet-stream");
}
function secret(input, expected) {
  const left = new TextEncoder().encode(input);
  const right = new TextEncoder().encode(expected);
  let difference = left.length ^ right.length;
  for (let i = 0; i < Math.max(left.length, right.length); i++)
    difference |= (left[i] ?? 0) ^ (right[i] ?? 0);
  return difference === 0;
}
async function send(object, method, cacheControl, contentType) {
  if (!object) return null;
  const headers = new Headers({
    "cache-control": cacheControl,
    etag: object.httpEtag,
    "last-modified": object.uploaded.toUTCString(),
  });
  object.writeHttpMetadata(headers);
  if (contentType && !headers.has("content-type")) headers.set("content-type", contentType);
  return new Response(method === "HEAD" ? null : object.body, { headers });
}
async function currentId(env, base) {
  const manifest = await env.ARTIFACTS.get(`${base}/manifest.json`);
  return manifest ? (await manifest.json()).update?.id ?? null : null;
}
async function updateIds(env, prefix) {
  const ids = new Set();
  let cursor;
  do {
    const page = await env.ARTIFACTS.list({ prefix, delimiter: "/", cursor });
    for (const item of page.delimitedPrefixes) ids.add(item.slice(prefix.length, -1));
    cursor = page.truncated ? page.cursor : undefined;
  } while (cursor);
  return [...ids].sort();
}
async function put(request, env, key) {
  if (!request.body) return fail(400, "Missing body");
  const length = Number(request.headers.get("content-length"));
  if (!Number.isInteger(length) || length < 0) return fail(411, "Content-Length required");
  await env.ARTIFACTS.put(key, request.body, {
    httpMetadata: { contentType: request.headers.get("content-type") || contentType(key) },
  });
  return json({ key, bytes: length });
}

async function expoManifest(request, env) {
  const headers = { "expo-protocol-version": PROTOCOL, "cache-control": "no-store" };
  if (Number(request.headers.get("expo-protocol-version") ?? PROTOCOL) < 1)
    return empty(headers);
  const runtime = request.headers.get("expo-runtime-version");
  const platform = request.headers.get("expo-platform");
  const channel = request.headers.get("expo-channel-name") || "default";
  if (!RUNTIME.test(runtime ?? ""))
    return json({ error: "Missing or invalid expo-runtime-version header" }, 400);
  if (!PLATFORMS.includes(platform))
    return json({ error: "expo-platform must be android or ios" }, 400);
  if (!CHANNEL.test(channel))
    return json({ error: "Invalid expo-channel-name header" }, 400);
  const object = await env.ARTIFACTS.get(`expo/${runtime}/${platform}/${channel}/manifest.json`);
  const response = object
    ? await send(object, request.method, "no-store", "application/json; charset=utf-8")
    : null;
  if (!response) return empty(headers);
  response.headers.set("expo-protocol-version", PROTOCOL);
  return response;
}
async function expo(request, env, [runtime, platform, channel, id, ...rest]) {
  if (runtime === "manifest") return expoManifest(request, env);
  if (
    !RUNTIME.test(runtime ?? "") ||
    !PLATFORMS.includes(platform) ||
    !CHANNEL.test(channel ?? "") ||
    !UPDATE_ID.test(id ?? "") ||
    !rest.length
  )
    return fail(404, "Not found");
  const object = await env.ARTIFACTS.get(`expo/${runtime}/${platform}/${channel}/${id}/${segments(...rest)}`);
  return (await send(object, request.method, IMMUTABLE)) ?? fail(404, "Not found");
}
async function tauri(request, env, parts) {
  if (parts.length === 1 && parts[0] === "latest.json") {
    const object = await env.ARTIFACTS.get("tauri/latest.json");
    return (await send(object, request.method, "no-store", "application/json; charset=utf-8")) ?? empty();
  }
  const [version, ...rest] = parts;
  if (!SEGMENT.test(version ?? "") || version === "." || version === ".." || !rest.length)
    return fail(404, "Not found");
  const object = await env.ARTIFACTS.get(`tauri/${version}/${segments(...rest)}`);
  return (await send(object, request.method, IMMUTABLE)) ?? fail(404, "Not found");
}
async function nsh(request, env, parts) {
  if (parts.length === 1 && (parts[0] === "latest.json" || parts[0] === "latest.json.sig")) {
    const object = await env.ARTIFACTS.get(`nsh/production/${parts[0]}`);
    const type = parts[0].endsWith(".sig") ? "text/plain; charset=utf-8" : "application/json; charset=utf-8";
    return (await send(object, request.method, "no-store", type)) ?? (parts[0] === "latest.json" ? empty() : fail(404, "Not found"));
  }
  if (
    parts.length === 2 &&
    CHANNEL.test(parts[0] ?? "") &&
    parts[0] !== "releases" &&
    (parts[1] === "latest.json" || parts[1] === "latest.json.sig")
  ) {
    const object = await env.ARTIFACTS.get(`nsh/${parts[0]}/${parts[1]}`);
    const type = parts[1].endsWith(".sig") ? "text/plain; charset=utf-8" : "application/json; charset=utf-8";
    return (await send(object, request.method, "no-store", type)) ?? (parts[1] === "latest.json" ? empty() : fail(404, "Not found"));
  }
  if (parts[0] === "releases" && BUILD.test(parts[1] ?? "") && parts.length >= 3) {
    const object = await env.ARTIFACTS.get(`nsh/releases/${parts[1]}/${segments(...parts.slice(2))}`);
    return (await send(object, request.method, IMMUTABLE)) ?? fail(404, "Not found");
  }
  return fail(404, "Not found");
}
async function expoAdmin(request, env, [runtime, platform, channel, id, ...rest]) {
  if (!RUNTIME.test(runtime ?? "") || !PLATFORMS.includes(platform) || !CHANNEL.test(channel ?? ""))
    return fail(404, "Not found");
  const base = `expo/${runtime}/${platform}/${channel}`;
  if (request.method === "GET" && !rest.length)
    return json({ current: await currentId(env, base), ids: await updateIds(env, `${base}/`) });
  if (request.method === "POST" && id === "activate" && !rest.length) {
    const { id: target } = await request.json();
    if (!UPDATE_ID.test(target ?? "")) return fail(400, "Invalid update id");
    const manifest = await env.ARTIFACTS.get(`${base}/${target}/manifest.json`);
    if (!manifest) return fail(404, `Unknown update ${target}`);
    await env.ARTIFACTS.put(`${base}/manifest.json`, manifest.body, {
      httpMetadata: { contentType: "application/json; charset=utf-8" },
    });
    return json({ active: target });
  }
  if (request.method === "PUT" && UPDATE_ID.test(id ?? "") && rest.length)
    return put(request, env, `${base}/${id}/${segments(...rest)}`);
  return fail(404, "Not found");
}
async function tauriAdmin(request, env, parts) {
  if (parts.length === 1 && parts[0] === "latest.json") {
    if (request.method === "GET") {
      const object = await env.ARTIFACTS.get("tauri/latest.json");
      return object
        ? new Response(object.body, { headers: { "content-type": "application/json; charset=utf-8", "cache-control": "no-store" } })
        : fail(404, "No release published");
    }
    if (request.method === "PUT") {
      const release = await request.json();
      if (
        typeof release?.version !== "string" ||
        !VERSION.test(release.version) ||
        !release.platforms ||
        typeof release.platforms !== "object" ||
        Object.values(release.platforms).some(
          (entry) => typeof entry?.url !== "string" || typeof entry?.signature !== "string",
        )
      )
        return fail(400, "Expected {version, platforms: {target: {url, signature}}}");
      await env.ARTIFACTS.put("tauri/latest.json", JSON.stringify(release, null, 2), {
        httpMetadata: { contentType: "application/json; charset=utf-8" },
      });
      return json({ version: release.version, targets: Object.keys(release.platforms) });
    }
  }
  const [version, ...rest] = parts;
  if (request.method === "PUT" && SEGMENT.test(version ?? "") && version !== "." && version !== ".." && rest.length)
    return put(request, env, `tauri/${version}/${segments(...rest)}`);
  return fail(404, "Not found");
}
async function nshCurrentBuild(env, base) {
  const manifest = await env.ARTIFACTS.get(`${base}/latest.json`);
  if (!manifest) return null;
  const parsed = await manifest.json();
  const build = parsed?.package?.build;
  return build !== undefined && build !== null ? String(build) : null;
}
async function nshAdmin(request, env, [first, second, ...rest]) {
  if (first === "releases") {
    if (request.method === "PUT" && BUILD.test(second ?? "") && rest.length)
      return put(request, env, `nsh/releases/${second}/${segments(...rest)}`);
    return fail(404, "Not found");
  }
  const channel = first;
  if (!CHANNEL.test(channel ?? "") || channel === "releases")
    return fail(404, "Not found");
  const base = `nsh/${channel}`;
  if (request.method === "GET" && second === undefined) {
    const ids = (await updateIds(env, `${base}/`))
      .filter((id) => BUILD.test(id))
      .sort((a, b) => Number(a) - Number(b));
    return json({ current: await nshCurrentBuild(env, base), ids });
  }
  if (request.method === "POST" && second === "activate" && !rest.length) {
    const { id: target } = await request.json();
    const build = target === undefined || target === null ? "" : String(target);
    if (!BUILD.test(build)) return fail(400, "Invalid build number");
    const manifest = await env.ARTIFACTS.get(`${base}/${build}/latest.json`);
    const sig = await env.ARTIFACTS.get(`${base}/${build}/latest.json.sig`);
    if (!manifest || !sig) return fail(404, `Unknown build ${build}`);
    await env.ARTIFACTS.put(`${base}/latest.json`, manifest.body, {
      httpMetadata: { contentType: "application/json; charset=utf-8" },
    });
    await env.ARTIFACTS.put(`${base}/latest.json.sig`, sig.body, {
      httpMetadata: { contentType: "text/plain; charset=utf-8" },
    });
    return json({ active: build });
  }
  if (
    request.method === "PUT" &&
    BUILD.test(second ?? "") &&
    rest.length === 1 &&
    (rest[0] === "latest.json" || rest[0] === "latest.json.sig")
  ) {
    if (rest[0] === "latest.json") {
      const text = await request.text();
      let parsed;
      try {
        parsed = JSON.parse(text);
      } catch {
        return fail(400, "Invalid latest.json");
      }
      if (
        typeof parsed?.id !== "string" ||
        !parsed.id ||
        typeof parsed?.version !== "string" ||
        !parsed.version ||
        (parsed.package !== undefined &&
          (typeof parsed.package !== "object" ||
            parsed.package === null ||
            String(parsed.package.build) !== second ||
            typeof parsed.package.url !== "string" ||
            typeof parsed.package.sha256 !== "string"))
      )
        return fail(400, "Expected signed NSH latest.json matching build");
      await env.ARTIFACTS.put(`${base}/${second}/latest.json`, text, {
        httpMetadata: { contentType: "application/json; charset=utf-8" },
      });
      return json({ key: `${base}/${second}/latest.json`, bytes: new TextEncoder().encode(text).length });
    }
    return put(request, env, `${base}/${second}/latest.json.sig`);
  }
  return fail(404, "Not found");
}
async function multipart(request, env, url, parts) {
  if (!parts.length || parts.some((part) => !SEGMENT.test(part) || part === "." || part === ".."))
    return fail(404, "Not found");
  const object = parts.join("/");
  const uploadId = url.searchParams.get("upload");
  if (request.method === "POST" && !uploadId) {
    const upload = await env.ARTIFACTS.createMultipartUpload(object, {
      httpMetadata: { contentType: request.headers.get("content-type") || contentType(object) },
    });
    return json({ uploadId: upload.uploadId });
  }
  if (!uploadId) return fail(404, "Not found");
  const upload = env.ARTIFACTS.resumeMultipartUpload(object, uploadId);
  const part = Number(url.searchParams.get("part"));
  if (request.method === "PUT" && Number.isInteger(part) && part >= 1 && part <= 10000) {
    if (!request.body) return fail(400, "Missing body");
    const uploaded = await upload.uploadPart(part, request.body);
    return json({ partNumber: uploaded.partNumber, etag: uploaded.etag });
  }
  if (request.method === "POST") {
    const { parts: list } = await request.json();
    if (
      !Array.isArray(list) ||
      !list.length ||
      list.some((item) => !Number.isInteger(item?.partNumber) || typeof item?.etag !== "string")
    )
      return fail(400, "Expected { parts: [{ partNumber, etag }] }");
    await upload.complete(list.map(({ partNumber, etag }) => ({ partNumber, etag })));
    return json({ key: object, parts: list.length });
  }
  if (request.method === "DELETE") {
    await upload.abort();
    return empty();
  }
  return fail(404, "Not found");
}
async function admin(request, env, [kind, ...rest]) {
  const token = request.headers.get("authorization")?.match(/^Bearer (.+)$/)?.[1] ?? "";
  if (!env.ADMIN_KEY || !secret(token, env.ADMIN_KEY)) return fail(401, "Unauthorized");
  if (kind === "_multipart") return multipart(request, env, new URL(request.url), rest);
  if (kind === "expo") return expoAdmin(request, env, rest);
  if (kind === "tauri") return tauriAdmin(request, env, rest);
  if (kind === "nsh") return nshAdmin(request, env, rest);
  return fail(404, "Not found");
}
function split(pathname) {
  return pathname
    .split("/")
    .filter(Boolean)
    .map((part) => {
      try {
        return decodeURIComponent(part);
      } catch {
        return fail(400, "Malformed path");
      }
    });
}

export default {
  async fetch(request, env) {
    const [head, ...rest] = split(new URL(request.url).pathname);
    try {
      if (head === "_admin") return await admin(request, env, rest);
      if (!["GET", "HEAD"].includes(request.method))
        return json({ error: "Method not allowed" }, 405);
      if (head === "expo") return await expo(request, env, rest);
      if (head === "tauri") return await tauri(request, env, rest);
      if (head === "nsh") return await nsh(request, env, rest);
      return json({ error: "Not found" }, 404);
    } catch (error) {
      return json({ error: error.message }, error.status ?? 500);
    }
  },
};
