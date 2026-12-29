# Scriptca core

Call two compiled TypeScript functions from Bun. This example uses `@unikit-bridge/scriptcable@0.1.1` with the native target. It runs independently of the web app.

## Build and run

Use Bun 1.2 or later and a native compiler and linker. On Apple Silicon, install the Xcode Command Line Tools for Clang. Run these commands in `native/scriptca`:

```sh
bun install
bun run doctor
bun run build
bun run start
```

The sample adds `20` and `22`, greets the host and prints:

```json
{"sum":42,"hi":"hello, bun"}
```

## Change the example

| File | Purpose |
| --- | --- |
| [src/core.ts](src/core.ts) | Export the functions that define the client contract |
| [src/main.ts](src/main.ts) | Create the client, call the functions and dispose of it |
| [scriptcable.config.ts](scriptcable.config.ts) | Set the entry file, output directory and build target |

Run `bun run build` again after changing exports or reinstalling dependencies. It generates `.scriptcable/generated` and links `@unikit-bridge/scriptcable-client` into `node_modules`. If the import fails, rebuild rather than editing generated files. Commit `bun.lock` with your changes.

For an iOS device library on Apple Silicon, run `SCRIPTC_TARGET=aarch64-apple-ios bun run build`. Run the default build again before testing the Bun host.
