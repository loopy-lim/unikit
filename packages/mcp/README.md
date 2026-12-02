# @unikit-bridge/mcp

MCP server for the [unikit-bridge](https://unikit.ll3.kr) family — starting with [UniKit UI](https://ui.ll3.kr), the component registry where **one source renders on both React (web) and React Native**.

The server bundles its data at build time — the UniKit UI registry snapshot (71 items: full sources plus theme tokens & CSS), per-product `llms.txt` docs, and per-component usage snippets (split out of the UI repo's `docs/components.md` so `view_item` returns only that component's share) — so it runs with **zero network access**. Data refreshes with each npm release. It lives in the family portal repo ([`loopy-lim/unikit`](https://github.com/loopy-lim/unikit), `packages/mcp`) so it can serve every sibling product, not just the UI.

## Tools

| Tool | What it does |
|---|---|
| `search_items` | Search UniKit UI registry items by name/title/description (empty query lists all 71) |
| `view_item` | Full item payload — metadata, dependencies, that component's usage snippet (extracted from `docs/components.md`), complete source (`files[].content`), and theme `cssVars` / style CSS |
| `get_install_command` | Install commands in both modes: npm package deps and shadcn CLI source copy |
| `plan_setup` | Setup guide by platform (`web`, `server`, `native`, `tauri`), product (`ui`, `rustra`, `scriptca`), and optional `projectMode` (`existing`, `new`). Returns install steps, source examples, or integration guides and identifies unsupported combinations. The same recipes power the portal's [`llms.txt`](https://unikit.ll3.kr/llms.txt) |
| `get_docs` | Product docs (`llms.txt`). No argument → family overview; `{"product":"unikit-ui"}` → full token rules, entrypoints, known limitations. Read before writing components |

## Setup

Claude Code:

```sh
claude mcp add unikit-bridge -- npx -y @unikit-bridge/mcp
```

Run `claude mcp list` to verify the connection. For other clients, run `npx -y @unikit-bridge/mcp` as a stdio server and verify that the tools appear in your client. If the installed server does not expose `projectMode`, refer to the portal's [`llms.txt`](https://unikit.ll3.kr/llms.txt) for the current recipes.

## Starter CLI tools (opt-in)

Start `npx -y @unikit-bridge/mcp@0.3.0 --starter-root /absolute/path/to/workspaces` with an existing trusted parent directory. `starter_new` and `starter_add` use `create-unikit@0.1.0` to preview the proposed files by default. In a client supporting form elicitation, `mode: "apply"` asks the user to confirm the command, target and files before writing. Without approval no changes are made. Neither tool installs dependencies, initializes Git, or forces an overwrite. Without `--starter-root` the server exposes only its original tools.

## Regenerate bundled data

The sync reads sibling checkouts, so run it on a machine with the family repos side by side (`.../ll3/{unikit,unikit-ui,scriptca,rustra}`). CI never regenerates — it verifies the committed `src/data.ts` only (typecheck + smoke test against the bundled data):

```sh
cd packages/mcp && bun run sync:data
```

The sync also regenerates the portal's `public/llms.txt` from `src/scenarios.ts`. To refresh the recipes without sibling checkouts, run `bun run sync:recipes`. The smoke test checks that the generated file matches the current recipes.

Sources: portal `src/site.ts` (`PROJECTS`), the sibling `unikit-ui` repo (`registry.json` + `shadcn/registry` `loadRegistryItem` — the same data as `https://ui.ll3.kr/r/<name>.json` — and `docs/components.md`, split per component into usage snippets), and each product root `llms.txt` (all three products: `unikit-ui`, `rustra`, `scriptca`). Products without an `llms.txt` yet are listed with `docsAvailable: false`; writing their `llms.txt` and re-running the sync picks them up automatically.
