# UniKit Starter

[한국어로 시작하기](docs/README.md) · [아키텍처](docs/architecture.md) · [서비스 실습](docs/service.md) · [컴포넌트 API](docs/api.md) · [CLI 사용법](docs/cli.md) · [플랫폼별 실행](docs/platforms.md) · [OTA 운영](docs/updates.md) · [문제 해결](docs/troubleshooting.md)

Start with one React app; add platforms or features without moving your application code. The site and MCP package do not depend on it. `unikit` manages Starter projects; `rustra` is the native bridge CLI in the Rustra checkout. The published Rustra 0.13.0 still owns an old `unikit` bin: do not install it globally alongside Starter.

## Migrate a retired native workspace

Back up the project, run `unikit migrate mobile --dry-run`, then `unikit migrate mobile`. The command archives the old app as `retired-mobile/` outside the workspace glob and enables Expo and Rustra. It refuses to overwrite conflicting app files. Shared projects switch to Bun for Expo JSI. When OTA is enabled, old worker and publishing sources that need replacement are copied to `retired-updates/` for manual merging. Review them before deploying; keep signing keys private. Port custom screens and platform integrations from the archive, review any old OTA keys and deployment scripts separately, then run `unikit codegen rustra` and `unikit doctor`. The command does not translate arbitrary source code or publish updates.

## One-style shared app (checkout only)

[Shared Notes walkthrough / 공유 앱 가이드](docs/shared.md). From this repository root:

```sh
CLI="$PWD/starter/bin/starter.mjs"
node "$CLI" new notes --shared --mobile expo --desktop tauri --bridge rustra --package-manager bun --no-interactive --skip-git
cd notes
node "$CLI" dev
```

`--shared` selects Vite Notes and UniKit UI. `add shared` upgrades an unmodified Vite Notes example. The browser, Tauri and Expo mount `@starter/app-ui` with a `@starter/core-client` adapter. Use `dev all` or `build all` for enabled targets, `doctor --runtime` for CLI probes, `g screen|component NAME --platform mobile` for host TSX. These options are not in the published 0.1.0 CLI.

On shared apps, `add rustra` wires the desktop echo command and enables Expo JSI with Bun. Run `codegen rustra` after installation and before the Expo native build; it generates the local module, changes workspace manifests and runs Bun install. `add scriptca` builds a browser WASM client for web and Tauri. These checks do not replace Notes storage. See [requirements and receipts](docs/shared.md).

## Try it from this checkout

Use Node 22.18+, 24.11+, or 26+ (even-numbered LTS recommended). No install or build is needed for the CLI itself. From the repository root:

```sh
CLI="$PWD/starter/bin/starter.mjs"
node "$CLI" new notebook --web vite --example --no-interactive --skip-git
cd notebook
node "$CLI" dev
```

For the interactive questionnaire run `node "$CLI" new`. To install the two executables locally from a packaged artifact, run `npm pack --pack-destination <existing-directory>` in `starter/`, then `npm install <absolute-tarball-path>` in a separate tools directory. Run its `node_modules/.bin/create-unikit` or `node_modules/.bin/unikit`. For the npm release, use `npx create-unikit notebook` or `bun create unikit notebook`. To use the management commands without a global install, run `npm exec --package=create-unikit -- unikit info` inside a generated workspace.

## Incremental example

From a generated project root (with `CLI` set as above):

```sh
node "$CLI" add ui --dry-run --json
node "$CLI" add ui
node "$CLI" g feature chat
node "$CLI" g component message --feature chat
node "$CLI" add query
node "$CLI" add zod
node "$CLI" g resource document
node "$CLI" add mobile
node "$CLI" add desktop
node "$CLI" add ota --url https://updates.example.com
node "$CLI" dev mobile
# In a second terminal at the project root:
node "$CLI" dev desktop
```

`--example` generates the Notes reference application instead of a blank workspace. The service in `packages/features/src/notes` accepts a storage contract and an ID source. Web and the local Tauri window use browser storage and DOM controls. Expo Router renders a separate React Native screen with a SQLite-backed adapter. Each app has its own data; this is code sharing, not cloud sync. `--ui unikit` uses the published component package; `--ui registry` prepares a Vite web consumer for `ui add button` ([registry limits](docs/registry.md)).

`new --web next` uses Next App Router with a server layout/page and an interactive client boundary. Next does not use Vite for the app build. The Tauri shell currently embeds the Vite web build, so Next + Tauri and Next + Vite+ are rejected rather than silently changing the build system.

`init` adopts a standalone Vite React app using npm or Bun. It validates package declarations and `index.html`, extends array workspaces with `apps/*`, preserves existing scripts, source, tsconfig and existing AGENTS.md, and does not move the web app. This layout supports `add mobile`, `add ota`, `add rustra` and `add scriptca`, not web template replacements. Check `init --dry-run --json` first.

## Commands and file ownership

- `new --config <unikit.config.json> --no-interactive` replays template choices. Use `--skip-install` and `--skip-git` to suppress external side effects. Commit application lockfiles (including native consumers' lockfiles). A manifest reproduces template files, not the historical contents of a remote registry or a transitive dependency graph without lockfiles.
- `g feature|module|component|screen|hook|service|repository|resource|query|store <name>` generates owned source. Use `--feature <existing-feature>` for members. Query/store require the corresponding library. Resource emits a type, service and repository contract; schema/query/store are selected via `add zod|query|zustand`. Wire providers, routes and concrete persistence in the app; the generator does not create a server. Generated components/screens target DOM unless `--platform mobile` is selected.
- `dev|build [web|mobile|desktop]`, `test`, `check` invoke package scripts. Default target is web. `build mobile` exports an Android JS bundle, **not an APK**. For native builds use `npm run android` / `npm run ios` in `apps/mobile` with the Expo SDK prerequisites. Tauri requires Rust and the [official OS dependencies](https://v2.tauri.app/start/prerequisites/); `build desktop` builds a local executable, not a signed installer.
- `add ota --url https://<origin>` enables Expo Updates and the Tauri updater behind one generated Cloudflare Worker in `updates/`; `unikit ota keys|deploy|publish|list|activate` manage keys, deploys and releases. See [docs/ota.md](docs/ota.md).
- `add rustra|scriptca` sets up isolated Bun consumers in `native/`. `codegen [rustra|scriptca]` delegates to official tooling. See [native walkthrough](docs/native.md) for the actual host, invocation and build requirements. Outside shared mode these consumers are not linked to the mobile or Tauri UI. Do not expect Expo Go to load a custom native module.
- `info` / `config` print the manifest. `doctor --json` reports missing template files and mismatches in expected package scripts/dependencies. It is not a native SDK, ABI or lockfile validator.
- `migrate --toolchain vite-plus` updates the known Vite template, keeping domain code. All file-changing commands plan before writing. A conflict aborts the file plan. `--force`, where offered, opts into replacing conflicting template files; inspect a dry-run first. `new` never reuses a nonempty directory. User edits outside the transition are untouched. Work in a trusted, non-concurrently-mutated checkout; the CLI is not a filesystem sandbox.
- Failed file writes trigger best-effort rollback. Installation and Git initialization run **after** generation; if they fail, generated sources remain. Run the indicated package manager's install in the generated root or native subproject, not `new` over the same directory. Registry dry-runs stage official output in a temporary directory but do not modify the project.

## Verification and outstanding work

```sh
cd starter
npm test
UNIKIT_WEB_INTEGRATION=1 UNIKIT_NATIVE_E2E=1 UNIKIT_REGISTRY_LIVE=1 UNIKIT_OTA_E2E=1 npm test
```

The live suite needs network access, Bun, Cargo and a native linker; `UNIKIT_OTA_TAURI=1` additionally builds the Tauri updater artifacts during the OTA test. See [compatibility and observed results](docs/compatibility.md), [upstream investigation](docs/upstreams.md), and [architecture decisions and roadmap](docs/decisions.md). Unsupported options fail; they do not install placeholder adapters.
