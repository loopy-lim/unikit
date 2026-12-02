# Editable web button

Create a Vite web app with `--ui registry`, then run these from the generated project root:

```sh
unikit ui add button --dry-run
unikit ui add button
```

Import `{ Button }` from `@/components/unikit/button` in `apps/web`. The template starts with the package-based Action; adding the button does not rewrite your screens. If you skipped installation when creating the project, run your package manager's install command at the workspace root before building.

The starter runs `shadcn@4.23.1 add --yes https://ui.ll3.kr/r/button.json` through npm in a disposable directory. The official CLI resolves the public registry item and its `utils` dependency. Only `apps/web/src/components/unikit/button.tsx` and `apps/web/src/lib/utils.ts` can be applied to your project. Review the source and commit it to pin what you ship: the CLI version is pinned but the public registry is live.

Both preview and add require npm and network access, even in Bun projects. They may populate npm's cache but never install into the workspace or update a project lockfile. `--skip-install` does not disable the temporary CLI resolution. Identical files are kept; a conflicting file stops both writes unless you pass `--force`. Neither mode prompts. `--json` reports changed paths, not upstream logs.

Only `button` and the generated `components.json` layout are supported by the wrapper. For other items, custom aliases, Next.js or native components, use the upstream instructions rather than passing arbitrary URLs or flags here.

Run the live fetch, conflict check and build from the repository with `UNIKIT_REGISTRY_LIVE=1 node --test starter/test/registry.test.mjs`.
