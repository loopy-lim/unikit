# UniKit Starter

Build a React workspace with `create-unikit`. Use `unikit` to add platforms, generate code and run each app. If you already have a React Native app, [UniKit Engine](#run-a-react-native-app-with-unikit-engine) can open it on macOS or Linux without a WebView.

[한국어로 시작하기](docs/README.md) · [CLI reference](docs/cli.md) · [Platform setup](docs/platforms.md) · [Troubleshooting](docs/troubleshooting.md)

## Choose a starting point

| Starting point | Command | Result |
| --- | --- | --- |
| New web project | `npx create-unikit notebook` | Interactive setup using the npm release |
| One Notes screen for web, Expo and Tauri | `unikit new notes --shared` | Vite, UniKit UI and a shared `NotesApp` |
| Existing npm or Bun Vite React app | `unikit init --dry-run --json` | Preview the workspace changes without moving the app |
| Existing React Native app | `unikit engine doctor` | Check the app and the separately installed desktop runtime |

> `--shared` and `engine` require `create-unikit` 0.2.0 or later. Use Node.js `^22.18 || ^24.11 || >=26`. The CLI needs no build step.

## Run shared Notes

With Bun installed, run `npx create-unikit@0.2.2 notes --shared --package-manager bun --no-interactive --skip-git`. Then run `cd notes` and `npx --package=create-unikit@0.2.2 unikit dev`.

Alternatively, run the following from the `unikit` repository root. Keep the same shell so `CLI` still points to the Starter executable after you change directories.

```sh
CLI="$PWD/starter/bin/starter.mjs"
node "$CLI" new notes --shared --package-manager bun --no-interactive --skip-git
cd notes
node "$CLI" dev
```

Add a note, reload the page and edit it. Change the heading in `packages/app-ui/index.jsx` to change the screen across hosts. Stop the server before adding a platform. Run only the rows you need.

| Host | Add | Run | Where notes live |
| --- | --- | --- | --- |
| Browser | Included | `node "$CLI" dev` | Browser storage |
| Expo | `node "$CLI" add mobile` | `node "$CLI" dev mobile` | SQLite on the device |
| Tauri | `node "$CLI" add desktop` | `node "$CLI" dev desktop` | Local WebView storage |

The browser, Expo and Tauri pass their own `CoreClient` to `NotesApp`. **The apps share code, not saved notes.** See the [storage diagram](docs/architecture.md) and [shared app guide](docs/shared.md).

Use `dev all` to run enabled hosts together or `build all` to build them in sequence. `build mobile` exports an Android JavaScript bundle, not an APK. For native builds, run `bun run android` or `bun run ios` in `apps/mobile`. Tauri requires Rust and [OS dependencies](https://v2.tauri.app/start/prerequisites/).

## Run a React Native app with UniKit Engine

`dev desktop` opens the Starter web app in Tauri. `engine dev` runs an existing React Native app directly. It needs neither `unikit.config.json` nor `init`. Starter does not install the runtime or convert a Vite app to React Native.

[UniKit Engine](https://github.com/loopy-lim/unikit-engine) is not on the public npm registry yet. Prepare **one** of these options:

- **macOS 26 or later on Apple Silicon:** [build the local package](https://github.com/loopy-lim/unikit-engine/blob/main/docs/macos.md) and install its `.tgz` in your app. Starter resolves `@unikit-bridge/engine` from the current directory.
- **Linux x86_64:** [build the Skia host](https://github.com/loopy-lim/unikit-engine/blob/main/docs/skia.md) with `bun run skia:linux`, then set `UNIKIT_ENGINE_CLI` to the absolute path of `bin/unikit-engine.mjs`. This variable takes precedence over the app's local package. Windows is not a general app host yet; the engine provides ABI checks and a counter example there.

From the `unikit` repository root, point `CLI` at Starter and switch to a trusted React Native project with dependencies installed:

```sh
CLI="$PWD/starter/bin/starter.mjs"
cd /absolute/path/to/MyReactNativeApp
node "$CLI" engine doctor && node "$CLI" engine dev
```

`doctor` reports the app name, entry file, versions and host path. The current Engine checks for React 19.3.0, React Native 0.89.1, Metro 0.88.2 and `@react-native/metro-config` 0.89.1. Platform-specific native modules may need separate implementations. Run `node "$CLI" engine dev --help` for host options. Starter forwards arguments and returns the Engine process's exit code.

## Migrate a retired native workspace

Use the repository CLI (`CLI` above) for this command; the published `create-unikit@0.2.2` package predates it. Back up the project, run `unikit migrate mobile --dry-run`, then `unikit migrate mobile`. The command archives the old app as `retired-mobile/` outside the workspace glob and enables Expo and Rustra. It refuses to overwrite conflicting app files. Shared projects switch to Bun for Expo JSI. When OTA is enabled, old worker and publishing sources that need replacement are copied to `retired-updates/` for manual merging. Review them before deploying; keep signing keys private. Port custom screens and platform integrations from the archive, review any old OTA keys and deployment scripts separately, then run `unikit codegen rustra` and `unikit doctor`. The command does not translate arbitrary source code or publish updates.

## Extend a workspace

Run these examples from a Starter project with `CLI` set as above. First inspect what Starter would write:

```sh
node "$CLI" g feature chat --dry-run --json
node "$CLI" g feature chat
node "$CLI" g component message --feature chat
node "$CLI" add query
node "$CLI" add zod
node "$CLI" g resource document
```

A resource includes a type, service and repository contract. The selected libraries determine whether it also gets a schema, query or store. Connect routes, providers and persistence in your app. The generator does not create a server.

| Task | Command or option | Constraint |
| --- | --- | --- |
| Start with a blank app or separate Notes screens | `new my-app --no-example` or `new my-app --example` | `add shared` upgrades an unmodified Vite Notes example |
| Use Next.js App Router | `new site --web next` | No Tauri or Vite+ |
| Adopt an existing Vite app | `init` after preview | Supports `add mobile`, `ota`, `rustra` and `scriptca`. No web template replacement |
| Use UniKit UI | `add ui` or `new my-app --ui registry` | [Registry source copies](docs/registry.md) target Vite web apps |
| Generate host TSX | `g screen inbox --platform mobile` | Add the mobile host first. The default is DOM |
| Switch a Starter Vite template to Vite+ | `migrate --toolchain vite-plus --dry-run` | Inspect the file plan before applying |
| Retire a legacy NSH workspace | `migrate mobile --dry-run` (repository CLI; not in published `create-unikit@0.2.2`) | Archive `apps/nsh` as `retired-mobile/`; enables Expo and Rustra |
| Set up signed app updates | `add ota --url https://updates.example.com` | Enable a native target first. See [publishing and recovery](docs/updates.md) |

### Connect a native core

`add rustra` and `add scriptca` create [standalone Bun projects](docs/native.md) under `native/`. A shared app also connects these checks to the screen:

- **Rustra:** Tauri invokes `echo` over IPC. For Expo, use a Bun workspace and run `codegen rustra` after installation and before the native build. This generates the local JSI module, updates manifests and runs Bun install. Expo Go cannot load the module.
- **Scriptca:** web and Tauri compile a WASM client. Press **Check core** to verify `20 + 22 = 42`. This does not replace Notes storage.

## Inspect and recover

- `info` and `config` print `unikit.config.json`. `doctor --runtime --json` checks expected files, scripts, dependency declarations and CLI versions. It does not validate SDKs, ABIs or lockfiles.
- `new --config <manifest> --no-interactive` replays template choices. Commit application and native lockfiles to preserve dependency versions. Use `--skip-install` and `--skip-git` to skip installation and Git setup.
- `new` needs an empty destination. A conflicting edit stops the file plan. Review `--dry-run --json` before using `--force`, which can replace your edits. Registry previews use temporary files and may contact npm. Work in a trusted checkout without concurrent writers.
- Starter attempts to roll back failed file writes. If installation or Git setup fails later, keep the generated sources and retry that step in the affected directory. Do not run `new` over the project.

<details>
<summary>Install the CLI from a local package or test this checkout</summary>

Run `npm pack --pack-destination <existing-directory>` in `starter/`. In a separate tools directory, run `npm install <absolute-tarball-path>` and use `node_modules/.bin/create-unikit` or `node_modules/.bin/unikit`. Rustra 0.13.0 also ships a binary named `unikit`. Avoid installing both globally.

For the published CLI, `bun create unikit notebook` also starts the questionnaire. Run `npm exec --package=create-unikit -- unikit info` inside a generated workspace to inspect it without a global install.

From the repository root:

```sh
cd starter
npm test
```

The optional integration suite needs network access, Bun, Cargo and a native linker. Add `UNIKIT_OTA_TAURI=1` to build Tauri updater artifacts too.

```sh
UNIKIT_WEB_INTEGRATION=1 UNIKIT_NATIVE_E2E=1 UNIKIT_REGISTRY_LIVE=1 UNIKIT_OTA_E2E=1 npm test
```

[Compatibility checks](docs/compatibility.md) · [Upstream versions](docs/upstreams.md) · [Architecture decisions](docs/decisions.md)

</details>
