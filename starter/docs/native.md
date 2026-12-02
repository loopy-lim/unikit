# Optional native cores

`unikit add rustra` and `unikit add scriptca` create independent projects under `native/`. Neither is a dependency of the web app. Adding one writes source; installing dependencies, generating clients and compiling the core are explicit steps. Run these commands from the generated project root:

```sh
(cd native/rustra && bun install && bun run start)
(cd native/scriptca && bun install && bun run build && bun run start)
```

- **Rustra:** edit `native/rustra/src/lib.rs`. `start` invokes the pinned Rustra 0.13.0 CLI by package entry, not by looking up `unikit` on PATH, generates the Rust schema and TS client, builds the Rust executable, then runs `src/index.ts` with Bun using the generated **Node process transport**. Expected output includes `hello from TypeScript` from the Rust `echo` command. This is not a browser call.
- **Scriptca:** edit `native/scriptca/src/core.ts`. The spec is inferred from its exports by the **published predecessor** `@unikit-bridge/scriptcable@0.1.1`; there is no alias to the renamed source package. `build` compiles the core, generates `.scriptcable/generated` and links `@unikit-bridge/scriptcable-client` into the local `node_modules`. `start` imports that client in Bun; expected result: `{"sum":42,"hi":"hello, bun"}`. Rebuild after changing exports or reinstalling dependencies. Do not edit generated bindings.

Commit the per-core `bun.lock` and Rustra's `Cargo.lock` after the first install/build. Even if the main app uses npm, these upstream examples require Bun. Rustra needs Cargo and Rust ≥1.88; Scriptcable needs a supported `scriptc` binary/runtime for the host and a native compiler/linker. First builds may need network access. Linux x64 with Bun 1.4.3, Rust 1.100 and clang 23 was exercised; other architectures and OSes are not verified here.

## Verify or refresh the templates

From a clean scratch directory, reproduce the source with the published binaries (no upstream checkout):

```sh
bunx --bun --package @unikit-bridge/rustra@0.13.0 unikit init rustra --host node
bunx --bun --package @unikit-bridge/scriptcable@0.1.1 scriptcable init scriptca --host bun
```

`starter/native/templates/` stores these CLI outputs as UTF-8 files with a `.tpl` suffix. Starter pins the generated Rustra JS and Cargo dependencies to 0.13.0 and Scriptcable/compiler to 0.1.1/0.4.12. For Scriptcable it omits the temporary `.scriptcable/generated` placeholder and corresponding `file:` dependency, and ignores the entire output directory. The official build links the **real** client; this keeps build outputs out of Starter's managed files. See [package and source evidence](upstreams.md).

From this repository run `UNIKIT_NATIVE_E2E=1 node --test starter/test/native.test.mjs`. It materializes both optional projects, installs the pinned packages, builds both native producers and checks both return values. Set `TMPDIR` to a writable disk with sufficient build space if `/tmp` has a quota. Without the flag the test checks only scaffold selection and dependency pins.

**Host limits:** No Starter browser/WASM, React Native JSI, Expo device or Tauri IPC adapter is wired to either core. A Vite build or Expo web export does not establish native linkage. Rustra's published `init` lacks a Tauri host; Scriptca under its renamed npm identity was unpublished at inspection. Choose the corresponding upstream host integration and test its generated bindings on that target before exposing native capabilities in an app.
