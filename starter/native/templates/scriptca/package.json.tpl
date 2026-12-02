{
  "name": "scriptca",
  "version": "0.1.0",
  "private": true,
  "type": "module",
  "scripts": {
    "build": "scriptcable build",
    "doctor": "scriptcable doctor",
    "contract:check": "scriptcable diff --fail-on-breaking",
    "start": "bun src/main.ts"
  },
  "engines": {
    "bun": ">=1.2.0"
  },
  "dependencies": {
    "@unikit-bridge/scriptcable": "0.1.1",
    "scriptc": "0.4.12"
  },
  "trustedDependencies": [
    "scriptc"
  ]
}
