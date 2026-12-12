import { readFileSync } from "node:fs";
import { json } from "./files.mjs";

export function composeShared(c, files) {
  const desktop = c.platforms.desktop && c.rustra;
  const jsi = c.rustra && c.platforms.mobile && c.packageManager === "bun";
  const web = JSON.parse(files["apps/web/package.json"]);
  const ui = { "@unikit-bridge/ui": "0.7.2" };
  const deps = {
    ...ui,
    "@starter/app-ui": "0.0.0",
    "@starter/core-client": "0.0.0",
  };
  Object.assign(web.dependencies, deps);
  files["packages/app-ui/package.json"] = json({
    name: "@starter/app-ui",
    private: true,
    version: "0.0.0",
    type: "module",
    exports: { ".": { types: "./index.d.ts", default: "./index.jsx" } },
    dependencies: { "@starter/core-client": "0.0.0", ...ui },
    peerDependencies: { react: "^19" },
  });
  files["packages/app-ui/index.jsx"] = readFileSync(
    new URL("../templates/web/shared-notes.jsx.tpl", import.meta.url),
    "utf8",
  );
  files["packages/app-ui/index.d.ts"] =
    `import type { ReactElement } from 'react';
import type { CoreClient } from '@starter/core-client';
export function NotesApp(props: { client: CoreClient }): ReactElement;
`;
  files["packages/core-client/package.json"] = json({
    name: "@starter/core-client",
    private: true,
    version: "0.0.0",
    type: "module",
    exports: "./index.ts",
    dependencies: { "@starter/features": "0.0.0" },
  });
  files["packages/core-client/index.ts"] =
    `import type { createNotes } from '@starter/features/notes';

export interface CoreClient {
  notes: ReturnType<typeof createNotes>;
  verify?: () => Promise<string>;
}

export function createClient(notes: CoreClient['notes'], verify?: CoreClient['verify']): CoreClient {
  return { notes, verify };
}
`;
  files["apps/web/src/unikit.css"] += '@source "../../../packages/app-ui";\n';
  files["apps/web/src/App.tsx"] = `import { NotesApp } from "@starter/app-ui";
import { createClient } from "@starter/core-client";
import { notes } from "./browser-notes";
import "./unikit.css";
${desktop || c.scriptca ? 'import { verify } from "./verify";\n' : ""}
const client = createClient(notes${desktop || c.scriptca ? ", verify" : ""});
export function App() {
  return (
    <main>
      <NotesApp client={client} />
    </main>
  );
}
`;
  if (c.platforms.mobile) {
    const mobile = JSON.parse(files["apps/mobile/package.json"]);
    Object.assign(mobile.dependencies, deps, { "react-strict-dom": "0.0.55" });
    if (c.packageManager === "bun") {
      files["patches/expo-modules-jsi.patch"] = readFileSync(
        new URL("../templates/expo-modules-jsi.patch.tpl", import.meta.url),
        "utf8",
      );
    }
    if (jsi) {
      files["patches/rustra-android.patch"] = readFileSync(
        new URL("../templates/rustra-android.patch.tpl", import.meta.url),
        "utf8",
      );
      mobile.dependencies["@unikit-bridge/rustra"] = "0.15.0";
      mobile.scripts.codegen = "rustra codegen --config unikit.json";
      files["apps/mobile/metro.config.js"] +=
        `const path = require('node:path');
const resolver = module.exports.resolver;
const previous = resolver.resolveRequest;
resolver.resolveRequest = (context, name, platform) => {
  if (path.dirname(context.originModulePath) === path.join(__dirname, 'generated') && name.startsWith('./') && name.endsWith('.js')) {
    name = name.slice(0, -3) + '.ts';
  }
  return (previous || context.resolveRequest)(context, name, platform);
};
`;
      const rustManifest = "../../native/rustra/Cargo.toml";
      files["apps/mobile/unikit.json"] = json({
        schema: "./generated/schema.json",
        output: "./generated",
        codegen: { rustManifest, rustBinary: "generate" },
        reactNative: { rustManifest },
      });
      files["native/rustra/Cargo.toml"] +=
        '\n[lib]\ncrate-type = ["rlib", "staticlib"]\n';
      const lib = "native/rustra/src/lib.rs";
      files[lib] =
        files[lib].replace(
          '    Package::builder("app.demo").command_fn(echo).build()',
          `    static PACKAGE: std::sync::OnceLock<Package> = std::sync::OnceLock::new();
    PACKAGE.get_or_init(|| {
        let package = Package::builder("app.demo").command_fn(echo).build();
        package.register_ffi();
        package
    }).clone()`,
        ) + "\nunikit_bridge::native_entry!(package);\n";
      files["apps/mobile/verify.ts"] =
        `import { echo, unikit } from './generated/react-native';

export async function verify() {
  await unikit.ready();
  const result = await echo({ message: 'hello from TypeScript' });
  if (result.message !== 'hello from TypeScript') throw Error('Unexpected Rust response');
  return 'Rustra: ' + result.message;
}
`;
    }
    files["apps/mobile/package.json"] = json(mobile);
    files["apps/mobile/global.css"] += '@source "../../packages/app-ui";\n';
    files["apps/mobile/app/_layout.tsx"] = files[
      "apps/mobile/app/_layout.tsx"
    ].replace("<Stack />", "<Stack screenOptions={{ headerShown: false }} />");
    files["apps/mobile/app/index.tsx"] =
      `import { ScrollView } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import Storage from 'expo-sqlite/kv-store';
import { NotesApp } from '@starter/app-ui';
import { createClient } from '@starter/core-client';
import { createNotes } from '@starter/features/notes';
${jsi ? "import { verify } from '../verify';\n" : ""}
const client = createClient(createNotes({
  read: () => JSON.parse(Storage.getItemSync('notes') ?? '[]'),
  write: items => Storage.setItemSync('notes', JSON.stringify(items)),
}, () => Date.now().toString(36) + Math.random().toString(36).slice(2))${jsi ? ", verify" : ""});

export default function Home() {
  return <SafeAreaView style={{ flex: 1 }}>
    <ScrollView keyboardShouldPersistTaps="handled"><NotesApp client={client} /></ScrollView>
  </SafeAreaView>;
}
`;
  }
  if (desktop) {
    web.dependencies["@tauri-apps/api"] = "2.13.0";
    const cargo = "apps/desktop/src-tauri/Cargo.toml";
    files[cargo] = files[cargo].replace(
      "[dependencies]",
      `[dependencies]
unikit-app = { path = "../../../native/rustra" }
${c.ota ? "" : 'serde_json = "1"'}`,
    );
    const configPath = "apps/desktop/src-tauri/tauri.conf.json";
    const config = JSON.parse(files[configPath]);
    config.app.security.csp += "; connect-src 'self' ipc: http://ipc.localhost";
    files[configPath] = json(config);
    const main = "apps/desktop/src-tauri/src/main.rs";
    files[main] = files[main]
      .replace(
        "fn main()",
        `#[tauri::command]
fn echo(message: String) -> Result<serde_json::Value, String> {
    unikit_app::package()
        .invoke_json("echo", serde_json::json!({ "message": message }))
        .map_err(|error| error.to_string())
}

fn main()`,
      )
      .replace(
        "tauri::Builder::default()",
        "tauri::Builder::default()\n        .invoke_handler(tauri::generate_handler![echo])",
      );
  }
  if (c.scriptca) {
    const path = "native/scriptca/package.json";
    const core = JSON.parse(files[path]);
    core.scripts["build:all"] =
      "scriptcable build --target both --hosts browser,bun";
    files[path] = json(core);
    for (const key of ["build", "dev"])
      web.scripts[key] =
        `bun run --cwd ../../native/scriptca build:all && ${web.scripts[key]}`;
    if (c.platforms.desktop) {
      const path = "apps/desktop/src-tauri/tauri.conf.json";
      const config = JSON.parse(files[path]);
      config.build.beforeDevCommand = `cd ../web && ${c.packageManager} run dev ${c.packageManager === "npm" ? "-- " : ""}--port 1420 --strictPort`;
      config.app.security.csp += "; script-src 'self' 'wasm-unsafe-eval'";
      files[path] = json(config);
    }
  }
  if (desktop || c.scriptca) {
    files["apps/web/src/verify.d.ts"] =
      "export const verify: (() => Promise<string>) | undefined;\n";
    files["apps/web/src/verify.js"] =
      `${desktop ? 'import { invoke, isTauri } from "@tauri-apps/api/core";\n' : ""}${c.scriptca ? 'import { createClient } from "../../../native/scriptca/.scriptcable/generated/browser";\nimport wasmUrl from "../../../native/scriptca/.scriptcable/generated/scriptca.wasm?url";\n' : ""}
async function check() {
  const results = [];
${
  desktop
    ? `  if (isTauri()) {
    const result = await invoke("echo", { message: "hello from TypeScript" });
    if (result.message !== "hello from TypeScript") throw Error("Unexpected Rust response");
    results.push("Rustra: " + result.message);
  }
`
    : ""
}${
        c.scriptca
          ? `  const wasm = await createClient({ wasmUrl: new URL(wasmUrl, document.baseURI) });
  const sum = wasm.add(20, 22);
  if (sum !== 42) throw Error("Unexpected WASM response");
  results.push("Scriptca: " + sum);
`
          : ""
      }  return results.join(" · ");
}
export const verify = ${c.scriptca ? "check" : "isTauri() ? check : undefined"};
`;
  }
  files["apps/web/package.json"] = json(web);
  files["packages/app-ui/README.md"] = `# Shared Notes

Web, Tauri and Expo mount NotesApp with their own CoreClient. The notes service uses browser storage or Expo SQLite, not cloud sync. NSH renders its own TSX over the same feature.\n${jsi ? "\nRun unikit codegen rustra before the Expo native build. Rebuild after schema changes. Expo Go cannot load the generated JSI adapter.\n" : ""}${desktop ? "\nRun unikit dev desktop and press Check core to exercise Rustra echo through Tauri IPC.\n" : ""}${c.scriptca ? "\nInstall Bun and Zig 0.13.0. Web dev/build compile Scriptcable first. Press Check core for the WASM addition result (42).\n" : ""}`;
}
