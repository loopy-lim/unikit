# {{NAME}} updates

Apps check for releases at {{ORIGIN}}. One Cloudflare Worker serves the enabled platforms from the R2 bucket `{{BUCKET}}`.

| App | Public endpoint | What changes |
| --- | --- | --- |
| Expo · `apps/mobile` | `/expo/manifest` | JavaScript and assets for a matching runtime, platform and channel |
| Tauri · `apps/desktop` | `/tauri/latest.json` | The entire app, signed with the Tauri key |

Use only the sections for your enabled platforms. Run `unikit` commands at the project root with the same Starter CLI that generated this workspace.

## 1. Prepare signing keys

For Tauri, run `unikit ota keys` once before the first native build. Skip this for Expo alone. Back up the private keys outside Git. Installed apps trust their original public keys, so replacing a key can prevent those apps from updating.

| Secret | Where it belongs |
| --- | --- |
| `ADMIN_KEY` | Worker secret. Set the same value as `OTA_ADMIN_KEY` in the publishing environment, never in an app |
| `updates/keys/tauri.key` | Local signing key. Pass its contents to CI as `TAURI_SIGNING_PRIVATE_KEY` |

## 2. Configure the Worker

The default hostname is `{{BUCKET}}.<subdomain>.workers.dev`. If you own the zone for `{{HOST}}` and want a custom domain, put this line **above the first TOML section** in `updates/wrangler.toml` before deploying:

```toml
routes = [{ pattern = "{{HOST}}", custom_domain = true }]
```

Check that the Worker will serve the exact origin built into your apps. Changing that origin requires a new native build.

**The following commands change your Cloudflare account.** Check the account first. Generate a random admin key with `openssl rand -base64 32` and keep it in a secret manager. Supply it at the `npm run secret` prompt.

```sh
cd updates
npx --yes wrangler@4.170.0 login
npm run bucket
npm run deploy
npm run secret
cd ..
```

For CI, set `CLOUDFLARE_API_TOKEN` and `CLOUDFLARE_ACCOUNT_ID` instead of logging in. After editing the Worker, redeploy it from the project root with `unikit ota deploy`.

## 3. Preview a release

Choose one target. `--dry-run` can export or sign files locally but does not upload them. Check the version, origin and artifact list before publishing.

```sh
unikit ota publish expo --platform android --dry-run
```

```sh
unikit build desktop
unikit ota publish tauri --notes "Fixed startup" --dry-run
```

- **Expo:** use `--platform ios` for iOS. Export from the source and native directories used for the installed build. The client sends `expo-runtime-version`, `expo-platform` and `expo-channel-name`. A different runtime needs a new native build.
- **Tauri:** `--dir` selects an existing bundle directory. Use `--arch x86_64,aarch64` if filenames do not identify the architectures.

## 4. Publish and recover

Set `OTA_ADMIN_KEY` and rerun the chosen preview command **without `--dry-run`** to upload and activate the release. For Expo, `--no-activate` uploads without changing the current release. Use the same `--channel` for publishing, listing and activating. The default is `production`.

```sh
unikit ota list expo --platform android
```

The list returns `current` and `ids`. Activate a listed Expo release with `unikit ota activate expo --platform android --id <updateId>`.

Changing the feed does not guarantee that a device accepts a downgrade. For Tauri, rebuild the previous code with a higher version and sign it with the original key. Verify the update in an installed app after restarting it.

## Storage and local tests

Run `npm test` inside `updates/` to exercise the Worker. For local publishing, start `npm run dev` there and set `OTA_WORKER=http://127.0.0.1:8787` in a separate publishing shell. Use a local test secret.

```text
expo/<runtime>/<platform>/<channel>/manifest.json          active manifest
expo/<runtime>/<platform>/<channel>/<updateId>/            manifest, bundle and assets
tauri/latest.json                                          active release
tauri/<version>/                                           installers and signatures
```

Manifest endpoints are public and uncached. Consider rate limits for frequent reads. The publisher splits files over 95 MiB into 64 MiB parts through the Worker's `_multipart` routes. Linux AppImages include WebKitGTK. Debian packages depend on system WebKitGTK 4.1 and require privileges for `dpkg`. Windows uses NSIS by default.
