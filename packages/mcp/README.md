# @unikit-bridge/mcp

MCP server for the [unikit-bridge](https://unikit.ll3.kr) family — starting with [UniKit UI](https://ui.ll3.kr), the component registry where **one source renders on both React (web) and React Native**.

The server bundles its data at build time — the UniKit UI registry snapshot (71 items: full sources plus theme tokens & CSS), per-product `llms.txt` docs, and per-component usage snippets (split out of the UI repo's `docs/components.md` so `view_item` returns only that component's share) — so the five default tools run with **zero network access**. Data refreshes with each npm release. It lives in the family portal repo ([`loopy-lim/unikit`](https://github.com/loopy-lim/unikit), `packages/mcp`) so it can serve every sibling product, not just the UI.

## Tools

| Tool | What it does |
|---|---|
| `search_items` | Search UniKit UI registry items by name/title/description (empty query lists all 71) |
| `view_item` | Full item payload — metadata, dependencies, that component's usage snippet (extracted from `docs/components.md`), complete source (`files[].content`), and theme `cssVars` / style CSS |
| `get_install_command` | Install commands in both modes: npm package deps and shadcn CLI source copy |
| `plan_setup` | Setup guide by platform (`web`, `server`, `native`, `tauri`, `expo-tauri` for a paired mobile/desktop session), product (`ui`, `rustra`, `scriptca`), and optional `projectMode` (`existing`, `new`). Returns install steps, source examples, or integration guides and identifies unsupported combinations. The same recipes power the portal's [`llms.txt`](https://unikit.ll3.kr/llms.txt) |
| `get_docs` | Product docs (`llms.txt`). No argument → family overview; `{"product":"unikit-ui"}` → full token rules, entrypoints, known limitations. Read before writing components |

## Setup

Claude Code:

```sh
claude mcp add unikit-bridge -- npx -y @unikit-bridge/mcp
```

Run `claude mcp list` to verify the connection. For other clients, run `npx -y @unikit-bridge/mcp` as a stdio server and verify that the tools appear in your client. If the installed server does not accept the selected platform or `projectMode`, refer to the portal's [`llms.txt`](https://unikit.ll3.kr/llms.txt) for the current recipes.

## Starter CLI tools (opt-in)

From this checkout, run `bun run --cwd packages/mcp bundle` then `node packages/mcp/dist/index.js --starter-root /absolute/path/to/workspaces` with an existing trusted parent directory. The build copies the matching Starter CLI and templates into `dist/starter`; the published MCP 0.3.0 does not include these changes. `starter_new` accepts `shared`, `rustra` and `scriptca` booleans. `starter_add` also accepts `shared`, `mobile` and `rustra`. Set `shared`, `mobile` and `rustra` to true with `packageManager: "bun"` for Expo with the Rustra JSI adapter. See [shared apps](../../starter/docs/shared.md). Both tools preview files by default; `starter_new` takes optional `mobile` and `otaUrl` options and `starter_add` accepts `integration: "ota"` with `url`, the https origin of the updates Worker configured for enabled native apps. In a client supporting form elicitation, `mode: "apply"` asks the user to confirm the command, target and files before writing. Without approval no changes are made. Neither tool installs dependencies, initializes Git, or forces an overwrite. Without `--starter-root` the server exposes only its original tools.

## Rust pair runner

Use this optional local mode to verify the same `addNumbers(42,58)` call in an Expo native APK and a Linux Tauri webview. The default stdio server never registers this tool. It is a calculator demo, not an installer for your own apps. Expo Go cannot load the Rust module.

1. On a **Linux desktop** with a working display and accessibility bus, install Python 3 with PyGObject/AT-SPI, Git, Bun, Node.js, Rust 1.95.0 (Android `x86_64-linux-android` and `aarch64-linux-android` targets), cargo-ndk, JDK 17 and the [Tauri v2 prerequisites](https://v2.tauri.app/start/prerequisites/). Set `ANDROID_HOME` to the SDK with platform-tools, Android 36, build-tools 36.0.0, CMake 3.22.1 and NDK 27.1.12297006. Boot a disposable x86_64 Android emulator and check its serial with `adb devices`. The MCP client must inherit this environment. Allow network access and several GB of free disk space.
2. In this portal checkout run `bun install --frozen-lockfile` and `bun run --cwd packages/mcp bundle`. Register the **local build** in your MCP client. Replace the path and serial below. The server runs nothing until asked. If using Claude Code:

   ```sh
   claude mcp add unikit-rust-pair -- node /absolute/path/to/unikit/packages/mcp/dist/index.js --rust-pair emulator-5554
   ```

   Other stdio clients: use `node` as the command and `["/absolute/path/to/unikit/packages/mcp/dist/index.js", "--rust-pair", "emulator-5554"]` as its arguments. Do not auto-approve the execution tool.
3. Ask: **“Expo와 Tauri에서 같은 Rust 계산기를 확인해 줘. 실행 대상을 먼저 보여주고, 승인하면 두 앱을 띄워 결과를 알려줘.”** `run_rust_pair({"action":"preview"})` shows the pinned revision, emulator and side effects. After approval, `start` launches both builds as one job. `status` shows the current stage, build log path and separate host receipts. Only `verified` means both runtimes returned the expected value. Repeating `start` while active returns the same job. `stop` cancels a build or closes the verified desktop window. Closing that window also ends the session.

The runner downloads [the pinned calculator source](https://github.com/loopy-lim/unikit-bridge/tree/ad827e7c76c03535e76536e50c1a108e1d89a25f) and builds it under `$XDG_CACHE_HOME/unikit-rust-pair` (default `~/.cache/unikit-rust-pair`), not in your checkout. The private copy sets the Tauri input to `42,58` and grants only `core:event:allow-listen` to `main` so the stock event subscription does not leave the view at `pending`. Android verification checks the running app's 13-check marker and this build's fingerprint. Desktop verification reads the live window's accessibility tree, not a Rust-only startup probe. No Metro server or desktop port is required. Build files are removed when the job ends; the build log and SDK/dependency caches remain. The dedicated `dev.unikit.rustpair` APK is installed or updated only on the configured emulator; remove it manually with `adb -s emulator-5554 uninstall dev.unikit.rustpair` if desired.

If `status` reports `failed`, open its `log`, fix the missing prerequisite, then request a new preview and start. An `offline`/missing serial in `adb devices` must be fixed before building; a Tauri result timeout needs a working desktop accessibility bus, not just a successful build. To exercise the full test yourself after bundling, run `UNIKIT_TEST_EMULATOR=emulator-5554 node --test scripts/rust-pair.test.mjs` from `packages/mcp` in that desktop session. Without this variable the smoke suite skips the actual device build.

## Regenerate bundled data

The sync reads sibling checkouts, so run it on a machine with the family repos side by side (`.../ll3/{unikit,unikit-ui,scriptca,rustra}`). CI never regenerates — it verifies the committed `src/data.ts` only (typecheck + smoke test against the bundled data):

```sh
cd packages/mcp && bun run sync:data
```

The sync also regenerates the portal's `public/llms.txt` from `src/scenarios.ts`. To refresh the recipes without sibling checkouts, run `bun run sync:recipes`. The smoke test checks that the generated file matches the current recipes.

Sources: portal `src/site.ts` (`PROJECTS`), the sibling `unikit-ui` repo (`registry.json` + `shadcn/registry` `loadRegistryItem` — the same data as `https://ui.ll3.kr/r/<name>.json` — and `docs/components.md`, split per component into usage snippets), and each product root `llms.txt` (all three products: `unikit-ui`, `rustra`, `scriptca`). Products without an `llms.txt` yet are listed with `docsAvailable: false`; writing their `llms.txt` and re-running the sync picks them up automatically.
