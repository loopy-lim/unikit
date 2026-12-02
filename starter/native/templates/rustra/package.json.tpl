{
  "name": "unikit-app",
  "private": true,
  "packageManager": "bun@1.4.0",
  "type": "module",
  "scripts": {
    "setup": "node ./node_modules/@unikit-bridge/rustra/dist/cli/index.js setup --config unikit.json",
    "start": "node ./node_modules/@unikit-bridge/rustra/dist/cli/index.js setup --config unikit.json --run",
    "doctor": "node ./node_modules/@unikit-bridge/rustra/dist/cli/index.js doctor --config unikit.json",
    "codegen": "node ./node_modules/@unikit-bridge/rustra/dist/cli/index.js codegen --config unikit.json",
    "codegen:check": "node ./node_modules/@unikit-bridge/rustra/dist/cli/index.js codegen --config unikit.json --check",
    "dev": "node ./node_modules/@unikit-bridge/rustra/dist/cli/index.js dev --config unikit.json",
    "demo": "bun run src/index.ts"
  },
  "dependencies": {
    "@unikit-bridge/rustra": "0.13.0"
  }
}
