# UniKit MCP

`@unikit-bridge/mcp` is a stdio server for coding agents. Look up UniKit UI components, inspect their source and get setup instructions for an existing app. The five default tools read bundled data. They do not install packages, edit files or make network requests.

[Client setup](https://unikit.ll3.kr/mcp) · [한국어 실습](../../starter/docs/agents.md) · [Setup recipes](https://unikit.ll3.kr/llms.txt) · [npm](https://www.npmjs.com/package/@unikit-bridge/mcp)

## Connect a client

In Claude Code, register the server and check the connection:

```sh
claude mcp add unikit-bridge -- npx -y @unikit-bridge/mcp
claude mcp list
```

For other stdio clients, set the command to `npx` and the arguments to `["-y", "@unikit-bridge/mcp"]`. The first `npx` run may download the package. Once connected, try this request:

> Find the UniKit button, show me its React Native example and compare the package install with copying the source. Don't change any files.

## Read-only tools

| Tool | Example arguments | What you get |
| --- | --- | --- |
| `search_items` | `{"query":"button"}` | Matching registry entries. Use `{}` for the full catalog |
| `view_item` | `{"name":"button"}` | Dependencies, usage, source files and any theme tokens or CSS |
| `get_install_command` | `{"names":["button","dialog"]}` | Package dependencies and shadcn source copy commands |
| `plan_setup` | `{"platform":"native","products":["ui"],"projectMode":"existing"}` | Setup steps, examples, manual integration steps or an unsupported combination |
| `get_docs` | `{"product":"unikit-ui"}` | Product documentation. Use `{}` for an overview |

`plan_setup` accepts `web`, `server`, `native`, `tauri` or `expo-tauri`. Choose `existing` or `new` for `projectMode`. The `products` array accepts `ui`, `rustra` and `scriptca`. For an older server, check the [portal recipes](https://unikit.ll3.kr/llms.txt) if an option is missing.

**Running React Native on desktop?** [UniKit Engine](https://unikit.ll3.kr/docs?topic=engine) runs through the Starter CLI. It is not a `plan_setup` product or an MCP execution tool. The Rust pair example below uses Tauri, not Engine.

## Optional local tools

| Enable with | Adds | Side effects |
| --- | --- | --- |
| `--starter-root /absolute/path` | `starter_new`, `starter_add` | Writes project files only after preview and approval |
| `--rust-pair emulator-5554` | `run_rust_pair` | Downloads and builds a sample, installs an APK and opens a desktop window on `start` |

Version 0.4.2 includes the Rust runner, Starter 0.2.2 and its templates. `create-unikit@0.2.2` predates `migrate mobile`; use the repository CLI for that command. For example, run `npx -y @unikit-bridge/mcp@0.4.2 --starter-root /absolute/path` to enable the Starter tools. To use the local build in the examples below, run these commands once at the `unikit` repository root:

```sh
bun install --frozen-lockfile
bun run --cwd packages/mcp bundle
```

### Preview a Starter project

Choose an existing, trusted parent directory. This example creates a dedicated one:

```sh
mkdir -p "$HOME/unikit-workspaces"
claude mcp add unikit-local -- node "$PWD/packages/mcp/dist/index.js" --starter-root "$HOME/unikit-workspaces"
```

Call `starter_new` with the following arguments. The response lists the planned files without creating `notes/`.

```json
{
  "project": "notes",
  "shared": true,
  "packageManager": "bun",
  "mobile": true,
  "desktop": true,
  "mode": "preview"
}
```

To write the files, change `mode` to `apply` and confirm the command, path and files in the client's approval form. Without form elicitation, use preview and apply the changes with the [Starter CLI](../../starter/README.md). Neither tool installs dependencies, initializes Git or forces an overwrite.

- `starter_new` also accepts `rustra`, `scriptca` and an HTTPS Worker origin in `otaUrl`.
- `starter_add` extends an existing project. For example, pass `{"project":"notes","integration":"rustra"}`. Use `shared` for a compatible Notes app or `ota` with a `url` for [updates](../../starter/docs/updates.md).

## Rust pair runner

This optional Linux demo calls `addNumbers(42, 58)` in an Expo native APK and a Tauri WebView. It tests a pinned calculator, not your project. Expo Go cannot load the Rust module.

### Prepare the machine

| Host | Requirements |
| --- | --- |
| Linux desktop | Working display and accessibility bus, Python 3 with PyGObject and AT-SPI, Git, Bun, Node.js and [Tauri v2 dependencies](https://v2.tauri.app/start/prerequisites/) |
| Rust | Rust 1.95.0, `cargo-ndk`, `x86_64-linux-android` and `aarch64-linux-android` targets |
| Android | JDK 17 and `ANDROID_HOME` pointing to the SDK with platform-tools, Android 36, build-tools 36.0.0, CMake 3.22.1 and NDK 27.1.12297006 |

Allow network access and several GB of free storage. Boot a disposable x86_64 emulator. Check its serial with `adb devices` and replace `emulator-5554` below. The MCP client must inherit the build environment.

### Register and verify

Build the [local bundle](#optional-local-tools) first. From the repository root:

```sh
claude mcp add unikit-rust-pair -- node "$PWD/packages/mcp/dist/index.js" --rust-pair emulator-5554
```

For another client, use `node` with the absolute bundle path, `--rust-pair` and the emulator serial as separate arguments. Do not auto-approve this tool.

| `run_rust_pair` action | What to check |
| --- | --- |
| `preview` | Confirm the revision, target emulator and side effects before approving a build |
| `start` | Starts both builds as one job. Repeating it during a build returns the same job |
| `status` | Check the stage, log and both host results. Only `verified` means both returned `100` |
| `stop` | Cancel the build or close the verified desktop window. Closing the window also ends the session |

If the job fails, open the `log` path from `status`, correct the prerequisite and request another preview. Fix an offline or missing emulator before building. A Tauri timeout can mean the accessibility bus is unavailable even after a successful build.

<details>
<summary>Source, verification, cleanup and device test</summary>

The runner downloads the [pinned calculator](https://github.com/loopy-lim/unikit-bridge/tree/ad827e7c76c03535e76536e50c1a108e1d89a25f) into `$XDG_CACHE_HOME/unikit-rust-pair`, defaulting to `~/.cache/unikit-rust-pair`. Its private copy sets the Tauri input to `42,58` and grants `core:event:allow-listen` to `main` for the event subscription. It does not edit the checkout.

Android verification checks the running app's 13-check marker and build fingerprint. Desktop verification reads the live window's accessibility tree. Neither Metro nor a desktop port is required.

The runner removes build files when the job ends. Logs, dependency caches and the APK remain. To remove just the demo, run `adb -s emulator-5554 uninstall dev.unikit.rustpair` with the correct serial.

After bundling, run the device test from `packages/mcp` in that desktop session. Without the environment variable the suite skips the live build.

```sh
UNIKIT_TEST_EMULATOR=emulator-5554 node --test scripts/rust-pair.test.mjs
```

</details>

## Regenerate bundled data

The checkout contains a snapshot of 71 registry items, component examples and product docs. Clients get new data when they update the package. CI checks the committed snapshot rather than regenerating it.

Run these commands in `packages/mcp`:

| Task | Command | Inputs and outputs |
| --- | --- | --- |
| Refresh portal recipes only | `bun run sync:recipes` | Writes `public/llms.txt` from `src/scenarios.ts` |
| Refresh everything | `bun run sync:data` | Writes `src/data.ts` and the portal recipes. Requires sibling checkouts |
| Verify the snapshot | `bun run typecheck` and `bun run smoke` | Bundles the server, exercises the tools and checks recipe consistency |

For a full refresh, place `unikit`, `unikit-ui`, `rustra` and `scriptca` side by side. The sync reads the portal's `src/site.ts`, each product's `llms.txt`, the UI registry and `docs/components.md`. Products without documentation get `docsAvailable: false` until the next sync that finds their file.
