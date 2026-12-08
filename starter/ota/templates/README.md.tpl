# {{NAME}} updates

One Cloudflare Worker serves Expo Updates (apps/mobile), Tauri updater releases (apps/desktop), and NSH signed packages (apps/nsh) from the R2 bucket `{{BUCKET}}`. Apps reach it at {{ORIGIN}}.

| Consumer | Reads | Published by |
| --- | --- | --- |
| `expo-updates` | `GET /expo/manifest` (headers `expo-runtime-version`, `expo-platform`, `expo-channel-name`) and the files it links | `unikit ota publish expo --platform android\|ios` |
| `tauri-plugin-updater` | `GET /tauri/latest.json` and the installers it links | `unikit ota publish tauri` |
| `nsh/updater` | `GET /nsh/latest.json` (or `/nsh/<channel>/latest.json`), `latest.json.sig`, and `/nsh/releases/<build>/<pkg>.nshpkg` | `unikit ota publish nsh` |

Mobile Expo updates replace JavaScript only; Tauri desktop updates replace the whole app, signed with the key from `unikit ota keys`; NSH updates deliver a signed `.nshpkg` bytecode package verified by both the update key and root certificate from `unikit ota keys`.

## Set up once

```sh
cd updates
npx --yes wrangler@4.170.0 login   # or export CLOUDFLARE_API_TOKEN and CLOUDFLARE_ACCOUNT_ID
npm run bucket                     # creates the R2 bucket
npm run deploy                     # deploys the worker
npm run secret                     # sets ADMIN_KEY; generate one with openssl rand -base64 32
```

The worker is then reachable at `https://{{BUCKET}}.<subdomain>.workers.dev`. To serve {{ORIGIN}} instead, add its host to `wrangler.toml` on an account that owns the zone:

```toml
routes = [{ pattern = "{{HOST}}", custom_domain = true }]
```

Keep two values out of the repository:

- `ADMIN_KEY`: set it as `OTA_ADMIN_KEY` where you publish. Apps never need it.
- The Tauri private key `updates/keys/tauri.key` (Git-ignored): local builds read it automatically, CI receives it as `TAURI_SIGNING_PRIVATE_KEY`.
- The NSH signing keys `updates/keys/nsh-*.secret` (Git-ignored): keep `nsh-root.secret` offline; `nsh-release.secret` + `nsh-release.cert` sign `.nshpkg` packages and `nsh-update.secret` signs `latest.json`.

## Publish

From the project root after `unikit ota keys`:

```sh
unikit build desktop                               # signed updater artifacts
unikit ota publish tauri --notes "Fixed startup"   # uploads them and rewrites latest.json
unikit ota publish expo --platform android         # expo export, upload, activate
unikit ota publish expo --platform ios --channel staging
unikit ota publish nsh --build 2 --version 0.1.1   # nsh publish + update-manifest, upload, activate
unikit ota list nsh                                # { "current": "2", "ids": ["1", "2"] }
unikit ota activate nsh --id 1                     # roll back or forward
unikit ota list expo --platform android            # { "current": "<updateId>", "ids": [...] }
unikit ota activate expo --platform android --id <updateId>   # roll back or forward
unikit ota deploy                                  # redeploy the worker after editing it
```

`node scripts/publish.mjs publish … --dry-run` prints the manifest or release JSON without uploading. `--dir` publishes an existing `expo export` or Tauri bundle directory, `--arch x86_64,aarch64` names architectures that artifact file names do not reveal, and `OTA_WORKER` uploads to another worker such as `http://127.0.0.1:8787` from `npm run dev`.

## Storage layout

```
expo/<runtimeVersion>/<platform>/<channel>/manifest.json     current manifest (never cached)
expo/<runtimeVersion>/<platform>/<channel>/<updateId>/…       manifest copy, bundle and assets (immutable)
tauri/latest.json                                             current release (never cached)
tauri/<version>/<file>                                        installers and .sig files (immutable)
nsh/<channel>/latest.json[.sig]                               current NSH manifest + signature (never cached)
nsh/<channel>/<build>/latest.json[.sig]                       stored release snapshot for rollback
nsh/releases/<build>/<file>                                   signed .nshpkg packages and archives (immutable)
```

## Limits

- Cloudflare caps request bodies at 100 MB, so files above 95 MB (Tauri 2.13 AppImages bundle WebKitGTK and land near that) are uploaded in 64 MB parts through the worker's `_multipart` routes before `latest.json` is rewritten.
- The manifest endpoints are public and uncached, so every app launch costs one R2 read. Add a WAF rate limit rule if that matters.
- expo-updates ignores updates whose runtime version differs, so export from the same checkout and native directories the app was built from.
- Tauri 2.13 AppImages bundle WebKitGTK, so they are about 100 MB and update without administrator rights. The `.deb` built alongside is a few MB, depends on the system's WebKitGTK 4.1 and installs updates through `dpkg` with a password prompt. Windows updates from the NSIS installer; `.msi` is published too once added to `bundle.targets`.
