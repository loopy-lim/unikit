# OTA updates on Cloudflare

`unikit add ota --url https://updates.example.com` turns on over-the-air updates for every native platform in the workspace and generates `updates/`, one Cloudflare Worker that serves both:

| Platform | Mechanism | An update replaces |
| --- | --- | --- |
| `apps/mobile` (Expo) | `expo-updates` with the `fingerprint` runtime version, reading `GET <origin>/expo/manifest` | the JavaScript bundle and its assets only |
| `apps/desktop` (Tauri) | `tauri-plugin-updater` reading `GET <origin>/tauri/latest.json` | the whole application, verified with a minisign key |
| `apps/nsh` (NSH) | `nsh/updater` reading `GET <origin>/nsh/latest.json` (+ `latest.json.sig`) | the signed QuickJS bytecode package (`.nshpkg`), verified against both the update key and root certificate |

The origin must be `https://` without a path, and it is baked into every enabled native app: changing it later means `unikit add ota --url <new origin>` plus new native builds. `add ota` needs `--mobile expo`, `--desktop tauri`, or `--nsh` first; `new` accepts `--ota-url` for the same result.

## What is generated

- `apps/mobile`: `expo-updates@58.0.23` plus `runtimeVersion`, `updates.url` and the `production` channel header in `app.json`. Its config plugin is applied by `expo prebuild`; Expo Go ignores it.
- `apps/desktop`: the `tauri-plugin-updater` and `tauri-plugin-process` crates, updater configuration with a placeholder public key, `bundle.createUpdaterArtifacts`, updater capabilities, and `scripts/tauri.mjs`, which signs `build` with `updates/keys/tauri.key` when `TAURI_SIGNING_PRIVATE_KEY` is unset.
- `apps/web`: `@tauri-apps/plugin-updater`, `@tauri-apps/plugin-process` and `src/updater.ts` (`checkForUpdates`, `installUpdate`). Both do nothing outside the desktop shell.
- `apps/nsh`: `updater` config (`url`, placeholder `publicKey` and `packages.roots`) in `nsh.json`, plus `apps/nsh/updater.ts` (`checkForUpdates`, `installUpdate` wrapping `nsh/updater`).
- `updates/`: the Worker (`src/index.js`), its tests, `scripts/publish.mjs`, `wrangler.toml` with the R2 binding and a README with the Cloudflare setup.

## Workflow

```sh
unikit add ota --url https://updates.example.com
unikit ota keys                                # generates Tauri minisign and/or NSH Ed25519 keys + cert; writes public keys into app configs
(cd updates && npm run bucket && npm run deploy && npm run secret)   # once; ADMIN_KEY becomes OTA_ADMIN_KEY
unikit build desktop                           # signed updater artifacts
unikit ota publish tauri --notes "Fixed startup"
unikit ota publish expo --platform android     # expo export, upload, activate
unikit ota publish expo --platform ios --channel staging
unikit ota publish nsh --build 2 --version 0.1.1   # nsh publish + update-manifest, upload, activate
unikit ota list nsh                            # { "current": "2", "ids": ["1", "2"] }
unikit ota activate nsh --id 1                 # roll back or forward
unikit ota list expo --platform android        # { "current": "<updateId>", "ids": [...] }
unikit ota activate expo --platform android --id <updateId>   # roll back or forward
unikit ota deploy                              # after editing the Worker
```

Publishing needs `OTA_ADMIN_KEY`, the Worker's `ADMIN_KEY` secret, and uploads to the origin unless `OTA_WORKER` points elsewhere, for example the `npm run dev` Worker in `updates/`. `--dry-run` prints the manifest or release without uploading, `--dir` publishes an existing `expo export` or Tauri bundle directory, and `--arch x86_64,aarch64` names architectures that artifact file names do not reveal.

## Rules that bite

- Expo ships JavaScript only. The client ignores updates whose runtime version differs, so export from the same checkout and native directories the app was built from; the fingerprint covers dependencies, `app.json` and generated native projects.
- The Tauri private key is the only way to sign a release; losing it means installed copies can never update. Keep `updates/keys/tauri.key` out of Git and hand its content to CI as `TAURI_SIGNING_PRIVATE_KEY`.
- Linux ships an AppImage and a `.deb`. The AppImage bundles WebKitGTK (about 100 MB) and replaces itself in place; the deb is a few MB, depends on the system's WebKitGTK 4.1 and installs updates through `dpkg` with a password prompt. Windows updates from the NSIS installer (`msi` is published too once added to `bundle.targets`), macOS from `.app.tar.gz`.
- Cloudflare caps request bodies at 100 MB. Files above 95 MB (the AppImage) go up in 64 MB R2 multipart parts through the worker, so the same `OTA_ADMIN_KEY` is enough.
- `unikit doctor` reports placeholder public keys in `tauri.conf.json` and `nsh.json` until `unikit ota keys` has run. An app that checks for updates before that fails to verify signatures.
- Keep `updates/keys/nsh-*.secret` out of Git (`nsh-root.secret` offline); pass `NSH_BIN` if the `nsh` CLI is not on `PATH`.

Run `UNIKIT_OTA_E2E=1 npm test` in `starter/` to exercise keys, a real `expo export` and the Worker; add `UNIKIT_OTA_TAURI=1` to build and publish the desktop app as well. See [compatibility](compatibility.md) for what was observed.
