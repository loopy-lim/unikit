import { mkdirSync, readFileSync } from "node:fs";
import { join, resolve } from "node:path";
import { apply, json, plan, readProject, run, stat } from "../src/files.mjs";

export const PLACEHOLDER_PUBKEY = "REPLACE_ME_RUN_unikit_ota_keys";
const WRANGLER = "npx --yes wrangler@4.170.0";
const template = (name) =>
  readFileSync(new URL(`./templates/${name}.tpl`, import.meta.url), "utf8");

export function otaFiles(c) {
  if (!c.ota) return {};
  const bucket = (
    c.name.replace(/[^a-z0-9-]/g, "-").replace(/^-+|-+$/g, "") || "app"
  ).slice(0, 56);
  const values = {
    NAME: c.name,
    ORIGIN: c.ota.url,
    HOST: new URL(c.ota.url).host,
    BUCKET: `${bucket}-updates`,
  };
  const render = (text) =>
    text.replace(/\{\{([A-Z]+)\}\}/g, (match, key) => {
      if (!(key in values)) throw Error(`Unknown template value ${match}`);
      return values[key];
    });
  return {
    "updates/package.json": json({
      name: "@starter/updates",
      private: true,
      type: "module",
      scripts: {
        test: "node --test",
        dev: `${WRANGLER} dev --ip 127.0.0.1 --port 8787`,
        bucket: `${WRANGLER} r2 bucket create ${values.BUCKET}`,
        secret: `${WRANGLER} secret put ADMIN_KEY`,
        deploy: `${WRANGLER} deploy`,
        publish: "node scripts/publish.mjs publish",
        list: "node scripts/publish.mjs list",
        activate: "node scripts/publish.mjs activate",
      },
    }),
    "updates/wrangler.toml": `name = "${values.BUCKET}"\nmain = "src/index.js"\ncompatibility_date = "2026-11-14"\n\n[observability]\nenabled = true\n\n[[r2_buckets]]\nbinding = "ARTIFACTS"\nbucket_name = "${values.BUCKET}"\n`,
    "updates/.gitignore": ".wrangler/\nkeys/*.key\nkeys/*.secret\n",
    "updates/src/index.js": render(template("index.js")),
    "updates/scripts/publish.mjs": render(template("publish.mjs")),
    "updates/test/worker.test.js": render(template("worker.test.js")),
    "updates/README.md": render(template("README.md")),
  };
}

function tauriKeys(root, c, dir, flags, machine) {
  const key = join(dir, "tauri.key");
  if (stat(key) && !flags.force)
    throw Error(
      "updates/keys/tauri.key exists; pass --force to replace it (installed apps keep the old public key)",
    );
  if (
    ![
      resolve(root, "node_modules", ".bin", "tauri"),
      resolve(root, "apps", "desktop", "node_modules", ".bin", "tauri"),
    ].some((path) => stat(path))
  )
    throw Error(
      `Install apps/desktop dependencies first (${c.packageManager} install)`,
    );
  mkdirSync(dir, { recursive: true });
  const args = ["signer", "generate", "--ci", "-w", key];
  if (flags.force) args.push("--force");
  run(
    c.packageManager === "bun" ? "bun" : "npm",
    c.packageManager === "bun"
      ? ["x", "tauri", ...args]
      : ["exec", "--", "tauri", ...args],
    resolve(root, "apps", "desktop"),
    machine,
  );
  const pubkey = readFileSync(`${key}.pub`, "utf8").trim();
  if (
    !/^[A-Za-z0-9+/]+={0,2}$/.test(pubkey) ||
    !Buffer.from(pubkey, "base64")
      .toString("utf8")
      .startsWith("untrusted comment: minisign public key:")
  )
    throw Error("Unexpected public key format from tauri signer generate");
  const file = "apps/desktop/src-tauri/tauri.conf.json";
  const before = readProject(root, file);
  const config = JSON.parse(before);
  if (!config.plugins?.updater)
    throw Error(
      `${file} has no plugins.updater; restore it before replacing its key`,
    );
  config.plugins.updater.pubkey = pubkey;
  const changes = plan(root, { [file]: json(config) }, { [file]: before });
  apply(root, changes);
  return {
    files: changes.map((change) => change.key),
    private: "updates/keys/tauri.key",
    public: "updates/keys/tauri.key.pub",
  };
}

export function otaKeys(root, c, flags, machine) {
  if (!c.ota || !c.platforms.desktop)
    throw Error("unikit ota keys requires add desktop and add ota");
  const dir = resolve(root, "updates", "keys");
  const tauri = tauriKeys(root, c, dir, flags, machine);

  return {
    root,
    ...tauri,
    hint: "Keep updates/keys/tauri.key out of Git. CI builds need its content as TAURI_SIGNING_PRIVATE_KEY; publishing needs the worker's ADMIN_KEY as OTA_ADMIN_KEY.",
  };
}
