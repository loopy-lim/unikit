# Compatibility and verification — 2026-12-02

Linux x64, Node 26.13.0, npm 11.20.0, Bun 1.4.3, Cargo 1.100.0. Status applies **only to the named operation**. VERIFIED = ran; EXPERIMENTAL = usable but partial; BLOCKED = attempted, unmet prerequisite; NOT VERIFIED = not exercised; UNSUPPORTED = no adapter. Upstream support alone does not qualify.

| Generated consumer / operation | Result | Evidence / boundary |
| --- | --- | --- |
| Plain Vite 8.4.1 + React 19.3.1, minimal and Notes | VERIFIED | npm install, typecheck, Vitest, production bundle. Chromium Notes CRUD with reload. |
| Vite+ 1.8.0 + React | VERIFIED | local `vp dev`, `vp check`, `vp test`, `vp build`; Chromium CRUD. No custom bundler. |
| Vite and Vite+ + UniKit UI 0.6.0 | VERIFIED | published DOM button with Tailwind, browser interaction and production build. npm and Bun cases in web consumer tests. |
| Vite + source-owned UniKit UI | VERIFIED for button | Official shadcn CLI in a staging project; generated source imported by a typechecked, built Vite app. Other registry items UNSUPPORTED. |
| Next.js 16.4.6, with/without UI and Notes | VERIFIED for build | All four npm consumers installed, typechecked, tested and built with `next build`. Browser hydration and Bun NOT VERIFIED. |
| Expo SDK 58 + Expo Router + UniKit UI + Notes | VERIFIED on Android emulator | Metro Android export, x86_64 release APK, launch, native UI accessibility tree, create → process restart → persisted note → edit → delete. First all-ABI temporary build hit disk quota; rebuild in disk-backed workspace for emulator ABI succeeded. iOS and physical devices NOT VERIFIED. |
| Tauri 2 + UniKit UI + Notes | VERIFIED for Linux build and initial render | `tauri build --no-bundle` built a release executable. Ran it in an isolated GTK Broadway session; the accessibility tree contained Notes, Note text and Add note. Desktop edit automation BLOCKED: the accessible did not expose EditableText. Do not count desktop CRUD as verified. |
| Rustra 0.13.0 | VERIFIED for isolated process host | Official setup/codegen and a Rust call from the Bun-driven Node consumer returned `hello from TypeScript`. Expo + Rustra and Tauri + Rustra bindings UNSUPPORTED by Starter. |
| Scriptca / published Scriptcable 0.1.1 | VERIFIED for Bun native | Compiled and called `sum=42`, `hi="hello, bun"`. Vite + Scriptca WASM UNSUPPORTED. No acceleration or benchmark claim. |
| Web + mobile + desktop + native projects together | EXPERIMENTAL | One generated Notes workspace built Android and Linux; both native projects added and invoked there, doctor clean. No in-app invocation of native consumers; full cross-host parity NOT VERIFIED. |
| Vite → Vite+ migration and feature generation | VERIFIED | Installed CLI tarball; created Notes, added UI, chat/component, query + Zustand + Zod, generated document resource, migrated, ran check, test, build and doctor. Package edit preservation, repeat add, dry-run, path validation, symlink refusal and rollback covered by tests. |
| Existing Vite adoption | VERIFIED for file transition | `init` then `add mobile --skip-install` on a fixture preserved source and user scripts. Not a general third-party monorepo migrator. |
| macOS / Windows | NOT VERIFIED | CI jobs configured, not observed in this checkout. No device, installer, signing or release claims. |

## Reproduce the platform checks

Create a fresh project with `new notes --example --mobile expo --desktop tauri --ui unikit --no-interactive --skip-git`. Use `build`, `build mobile` and `build desktop` at its root. For the tested Android release build, set `ANDROID_HOME`, run `npx expo prebuild --platform android --no-install` under `apps/mobile`, then `./gradlew assembleRelease -PreactNativeArchitectures=x86_64` in its `android/`. Install the resulting APK on an x86_64 emulator and exercise the labeled controls. `dev desktop` requires a display. The Rustra and Scriptca checks require a separate Bun install under each enabled native consumer; `add` does that unless skipped.

## Gaps before release

- Publish nothing until package ownership, licenses, CI and package-name availability are reviewed again. The CLI has no runtime npm dependencies. Generated applications depend on their selected official tools.
- Keep matching artifact pairs for native codegen/hosts; do not substitute the unreleased Rustra CLI API or an unpublished `@unikit-bridge/scriptca`. Add RN development-build and Tauri host tests, browser WASM parity, failure/event/disposal tests and real-device coverage before expanding their support claims.
- General upgrades across Starter revisions, pnpm/Yarn, Uniwind Pro, broad registry coverage, platform filesystem/clipboard capabilities, reference app theme switching and full native command integration remain open. No future renderer adapters are shipped.
- Lockfile replay across OSes, duplicate React checks for every bundler, full monorepo task scheduling, Vite-to-Vite+ developer-tool parity, and crash recovery after process termination are not certified. CI should extend one verified consumer at a time.
