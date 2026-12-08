import { mkdirSync, readFileSync, rmSync } from "node:fs";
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

function nshKeys(root, dir, flags, machine) {
  const names = ["nsh-root", "nsh-release", "nsh-update"];
  const cert = join(dir, "nsh-release.cert");
  const existing = [
    ...names.flatMap((name) => [join(dir, `${name}.secret`), join(dir, `${name}.pub`)]),
    cert,
  ];
  if (existing.some((path) => stat(path)) && !flags.force)
    throw Error(
      "updates/keys/nsh-*.secret exists; pass --force to replace it (installed apps keep the old public keys)",
    );
  const file = "apps/nsh/nsh.json";
  const before = readProject(root, file);
  const config = JSON.parse(before);
  if (!config.updater || typeof config.id !== "string" || !config.id)
    throw Error(
      `${file} has no updater or app id; restore it before replacing its keys`,
    );
  const nshBin = process.env.NSH_BIN || "nsh";
  mkdirSync(dir, { recursive: true });
  if (flags.force)
    for (const path of existing) rmSync(path, { force: true });
  try {
    for (const name of names)
      run(nshBin, ["keygen", join(dir, name)], root, machine);
    run(
      nshBin,
      [
        "certify",
        "--root",
        join(dir, "nsh-root.secret"),
        "--key",
        join(dir, "nsh-release.pub"),
        "--apps",
        config.id,
        "-o",
        cert,
      ],
      root,
      machine,
    );
  } catch (error) {
    if (error?.code === "ENOENT" || /ENOENT/.test(String(error?.message)))
      throw Error(
        `nsh CLI not found (${nshBin}); install nsh or set NSH_BIN`,
      );
    throw error;
  }
  const updatePub = readFileSync(join(dir, "nsh-update.pub"), "utf8").trim();
  const rootPub = readFileSync(join(dir, "nsh-root.pub"), "utf8").trim();
  if (!updatePub || !rootPub)
    throw Error("Unexpected empty public key from nsh keygen");
  config.updater.publicKey = updatePub;
  config.updater.packages = {
    ...(config.updater.packages ?? {}),
    roots: [rootPub],
  };
  const changes = plan(root, { [file]: json(config) }, { [file]: before });
  apply(root, changes);
  return {
    files: changes.map((change) => change.key),
    rootPublic: "updates/keys/nsh-root.pub",
    updatePublic: "updates/keys/nsh-update.pub",
    cert: "updates/keys/nsh-release.cert",
    secrets: [
      "updates/keys/nsh-root.secret",
      "updates/keys/nsh-release.secret",
      "updates/keys/nsh-update.secret",
    ],
  };
}

export function otaKeys(root, c, flags, machine) {
  const target = flags.target;
  if (!c.ota || (!c.platforms.desktop && !c.platforms.nsh))
    throw Error("unikit ota keys requires add desktop or add nsh, and add ota");
  if (target === "tauri" && !c.platforms.desktop)
    throw Error("unikit ota keys tauri requires add desktop");
  if (target === "nsh" && !c.platforms.nsh)
    throw Error("unikit ota keys nsh requires add nsh");
  const dir = resolve(root, "updates", "keys");
  const wantTauri = (!target || target === "tauri") && !!c.platforms.desktop;
  const wantNsh = (!target || target === "nsh") && !!c.platforms.nsh;
  const tauri = wantTauri ? tauriKeys(root, c, dir, flags, machine) : null;
  const nsh = wantNsh ? nshKeys(root, dir, flags, machine) : null;
  const files = [...(tauri?.files ?? []), ...(nsh?.files ?? [])];
  const hints = [];
  if (tauri)
    hints.push(
      "Keep updates/keys/tauri.key out of Git. CI builds need its content as TAURI_SIGNING_PRIVATE_KEY",
    );
  if (nsh)
    hints.push(
      "Keep updates/keys/nsh-*.secret out of Git (keep nsh-root.secret offline); nsh-release.secret + nsh-release.cert sign packages and nsh-update.secret signs latest.json",
    );
  hints.push("publishing needs the worker's ADMIN_KEY as OTA_ADMIN_KEY.");
  return {
    root,
    files,
    ...(tauri && { private: tauri.private, public: tauri.public }),
    ...(nsh && { nsh }),
    hint: hints.join("; "),
  };
}
