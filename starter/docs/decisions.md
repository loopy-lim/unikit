# ADR 1: isolate the starter, compose source files

The host is an existing site and MCP workspace (`packages/*`), not an empty CLI repository. Keep `starter/` standalone so site installs, lockfiles, and release workflows stay separate. Use a single ESM package with `create-unikit` (creation shorthand) and `unikit` (maintenance): the npm package is `create-unikit`, not the unrelated published package `unikit`. The Rustra checkout exposes `rustra` without an `unikit` alias. Generated native consumers invoke the pinned 0.13.0 package entry directly to avoid resolving the wrong binary during the transition. Publish the Starter independently of MCP.

Commander (15.1.0) and CAC (7.1.1) offer command/option parsing, Clack (1.9.0) interactive prompts. For this initial fixed grammar use Node `parseArgs` and `readline/promises`; neither the generator nor its consumers need a CLI framework. Use fixed template revisions, explicit file maps and workspace package exports; no plugin host. File planning must not execute installs or change disk. Never replace user code by default. Reject extensions that have no working adapter.

## Implementation order

1. Implement manifest, new-project planner, CLI and safe creation; exercise installed npm tarball as consumer.
2. Compose React front end, optional Notes feature, Vite and Vite+; add feature-local generators and package-based UI. Build generated apps, not only templates.
3. Introduce separate mobile/desktop composition roots and platform contract; don't claim native support without SDK verification.
4. Add Rustra and Scriptca after published artifact and ABI checks; add migrations only between tested schema pairs. Cross-platform consumer checks before publishing. Do not add future renderers as stubs.

# ADR 2: serve OTA from a generated Cloudflare Worker

Expo Updates and the Tauri updater only need a JSON endpoint plus signed artifacts, so one plain-JavaScript Worker over an R2 bucket serves both instead of two hosted services. The Worker has no dependencies or build step, is unit-tested with an in-memory bucket and runs under `wrangler dev`; publishing goes through its authenticated admin routes so the only credential outside Cloudflare is one shared secret. Artifacts above the 100 MB request cap are uploaded as R2 multipart parts through the same admin routes, so publishing never needs Wrangler credentials.

The Starter pins the official client versions it was verified with (`expo-updates@58.0.23`, `tauri-plugin-updater` 2.14.1, Tauri CLI 2.13.0) and delegates key generation and bundle export to their CLIs. It builds the Expo manifest itself because `expo export` no longer emits one: keys mirror Metro asset names so `require`d assets resolve locally, and hashes are base64url SHA-256 as both clients expect. The origin is part of the manifest (`ota.url`) and re-rendered into every enabled native app, because it is baked into every native build.

# ADR 3: add NSH as an optional cross-platform native target

NSH ships one TSX app (`apps/nsh/`) for iOS, Android, macOS, Windows and Linux rather than separate mobile and desktop shells, so it lives under `platforms.nsh: "nsh"` and can coexist with `apps/web`, `apps/mobile` and `apps/desktop` (including Next.js and adopted Vite projects). OTA extends the same Cloudflare Worker with `/nsh/latest.json[.sig]`, `/nsh/<channel>/latest.json[.sig]`, and `/nsh/releases/<build>/<file>`, delegating key generation, certificate issuance, `.nshpkg` packaging and manifest signing directly to the official `nsh` CLI (`keygen`, `certify`, `publish`, `update-manifest`) without reimplementing its signature format.
