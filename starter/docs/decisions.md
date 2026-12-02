# ADR 1: isolate the starter, compose source files

The host is an existing site and MCP workspace (`packages/*`), not an empty CLI repository. Keep `starter/` standalone so site installs, lockfiles, and release workflows stay separate. Use a single ESM package with `create-unikit` (creation shorthand) and `unikit` (maintenance): the npm package is `create-unikit`, not the unrelated published package `unikit`. The Rustra checkout exposes `rustra` without an `unikit` alias. Generated native consumers invoke the pinned 0.13.0 package entry directly to avoid resolving the wrong binary during the transition. Publish the Starter independently of MCP.

Commander (15.1.0) and CAC (7.1.1) offer command/option parsing, Clack (1.9.0) interactive prompts. For this initial fixed grammar use Node `parseArgs` and `readline/promises`; neither the generator nor its consumers need a CLI framework. Use fixed template revisions, explicit file maps and workspace package exports; no plugin host. File planning must not execute installs or change disk. Never replace user code by default. Reject extensions that have no working adapter.

## Implementation order

1. Implement manifest, new-project planner, CLI and safe creation; exercise installed npm tarball as consumer.
2. Compose React front end, optional Notes feature, Vite and Vite+; add feature-local generators and package-based UI. Build generated apps, not only templates.
3. Introduce separate mobile/desktop composition roots and platform contract; don't claim native support without SDK verification.
4. Add Rustra and Scriptca after published artifact and ABI checks; add migrations only between tested schema pairs. Cross-platform consumer checks before publishing. Do not add future renderers as stubs.
