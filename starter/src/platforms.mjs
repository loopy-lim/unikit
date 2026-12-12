import { json } from "./files.mjs";
import { PLACEHOLDER_PUBKEY } from "../ota/index.mjs";

export function platformFiles(c) {
  const f = {};
  const ota = c.ota;
  if (c.platforms.desktop) {
    const tool = c.toolchain === "vite-plus" ? "vp dev" : "vite";
    const icon = "tauri icon app-icon.svg";
    Object.assign(f, {
      "apps/desktop/package.json": json({
        name: "@starter/desktop",
        private: true,
        scripts: {
          dev: `${icon} && tauri dev`,
          build: ota
            ? `${icon} && node scripts/tauri.mjs build`
            : `${icon} && tauri build --no-bundle`,
          ...(ota && { tauri: "node scripts/tauri.mjs" }),
        },
        devDependencies: { "@tauri-apps/cli": "2.13.0" },
      }),
      "apps/desktop/app-icon.svg":
        '<svg xmlns="http://www.w3.org/2000/svg" width="128" height="128" viewBox="0 0 128 128"><rect width="128" height="128" rx="24" fill="#24394a"/><path d="M32 34v36a32 32 0 0064 0V34H82v36a18 18 0 01-36 0V34z" fill="white"/></svg>\n',
      "apps/desktop/src-tauri/Cargo.toml": `[package]\nname = "starter-desktop"\nversion = "0.1.0"\nedition = "2021"\n\n[dependencies]\ntauri = "=2.12.5"\n${
        ota
          ? 'serde_json = "1"\ntauri-plugin-process = "=2.4.0"\ntauri-plugin-updater = "=2.14.1"\n'
          : ""
      }\n[build-dependencies]\ntauri-build = "=2.7.4"\n\n[workspace]\n`,
      "apps/desktop/src-tauri/src/main.rs": ota
        ? '#![cfg_attr(not(debug_assertions), windows_subsystem = "windows")]\n\nfn main() {\n    tauri::Builder::default()\n        .plugin(tauri_plugin_process::init())\n        .plugin(tauri_plugin_updater::Builder::new().build())\n        .run(tauri::generate_context!())\n        .expect("desktop startup failed");\n}\n'
        : '#![cfg_attr(not(debug_assertions), windows_subsystem = "windows")]\n\nfn main() {\n    tauri::Builder::default().run(tauri::generate_context!()).expect("desktop startup failed");\n}\n',
      "apps/desktop/src-tauri/build.rs": "fn main() { tauri_build::build() }\n",
      "apps/desktop/src-tauri/.gitignore": "/target/\n/gen/\n/icons/\n",
      "apps/desktop/src-tauri/tauri.conf.json": json({
        productName: c.name,
        version: "0.1.0",
        identifier: `app.unikit.${c.name.replaceAll("-", "")}`,
        build: {
          beforeDevCommand: `cd ../web && ${c.packageManager === "bun" ? "bun x" : "npm exec --"} ${tool} --port 1420 --strictPort`,
          beforeBuildCommand: `cd ../web && ${c.packageManager} run build`,
          devUrl: "http://localhost:1420",
          frontendDist: "../../web/dist",
        },
        app: {
          windows: [{ title: c.name, width: 960, height: 720 }],
          security: {
            csp: "default-src 'self'; style-src 'self' 'unsafe-inline'",
          },
        },
        ...(ota && {
          plugins: {
            updater: {
              pubkey: PLACEHOLDER_PUBKEY,
              endpoints: [`${c.ota.url}/tauri/latest.json`],
            },
          },
        }),
        bundle: ota
          ? {
              active: true,
              targets: ["appimage", "deb", "nsis", "app"],
              createUpdaterArtifacts: true,
              icon: [
                "icons/32x32.png",
                "icons/128x128.png",
                "icons/128x128@2x.png",
                "icons/icon.icns",
                "icons/icon.ico",
              ],
            }
          : { active: false },
      }),
    });
    if (ota)
      Object.assign(f, {
        "apps/desktop/scripts/tauri.mjs": `import { spawnSync } from "node:child_process";\nimport { existsSync, readFileSync } from "node:fs";\nimport { createRequire } from "node:module";\nimport { fileURLToPath } from "node:url";\n\nconst args = process.argv.slice(2);\nconst env = { ...process.env };\nconst key = fileURLToPath(new URL("../../../updates/keys/tauri.key", import.meta.url));\nif (args[0] === "build" && !env.TAURI_SIGNING_PRIVATE_KEY && existsSync(key))\n  env.TAURI_SIGNING_PRIVATE_KEY = readFileSync(key, "utf8");\nlet cli;\ntry {\n  cli = createRequire(import.meta.url).resolve("@tauri-apps/cli/tauri.js");\n} catch {\n  console.error("Install the apps/desktop dependencies first");\n  process.exit(1);\n}\nconst result = spawnSync(process.execPath, [cli, ...args], { stdio: "inherit", env });\nprocess.exit(result.status ?? 1);\n`,
        "apps/desktop/src-tauri/capabilities/default.json": json({
          identifier: "default",
          description: "Updater and process commands for the main window",
          windows: ["main"],
          permissions: ["core:default", "process:default", "updater:default"],
        }),
      });
  }
  if (c.platforms.mobile) {
    const dependencies = {
      expo: "58.1.0",
      "expo-router": "58.0.33",
      "expo-constants": "58.0.16",
      "expo-linking": "58.0.17",
      react: "19.3.1",
      "react-native": "0.88.1",
      "react-native-screens": "4.30.1",
      "react-native-safe-area-context": "5.11.1",
    };
    const kit = c.ui === "unikit";
    if (kit) {
      Object.assign(dependencies, {
        "@unikit-bridge/ui": "0.6.0",
        "class-variance-authority": "0.7.1",
        clsx: "2.1.1",
        "tailwind-merge": "3.7.0",
        "react-hook-form": "7.92.0",
        "lucide-react-native": "1.71.0",
        "react-native-svg": "15.16.0",
        uniwind: "1.13.2",
        tailwindcss: "4.3.5",
      });
      f["apps/mobile/metro.config.js"] =
        `const { getDefaultConfig } = require('expo/metro-config');\nconst { withUniwindConfig } = require('uniwind/metro');\nmodule.exports = withUniwindConfig(getDefaultConfig(__dirname), { cssEntryFile: './global.css' });\n`;
      f["apps/mobile/global.css"] =
        `@import 'tailwindcss';\n@import 'uniwind';\n@source '../../node_modules/@unikit-bridge/ui/src';\n@source './node_modules/@unikit-bridge/ui/src';\n@theme { --color-primary: #263e52; --color-primary-foreground: white; }\n`;
      f["apps/mobile/app-action.tsx"] =
        `import { Button } from '@unikit-bridge/ui';\nexport function AppAction({title, ...props}: {title: string; disabled?: boolean; onPress(): void}) { return <Button {...props}>{title}</Button>; }\n`;
    }
    if (c.example)
      Object.assign(dependencies, {
        "@starter/features": "0.0.0",
        "expo-sqlite": "58.0.18",
      });
    if (ota) dependencies["expo-updates"] = "58.0.23";
    Object.assign(f, {
      "apps/mobile/package.json": json({
        name: "@starter/mobile",
        private: true,
        main: "expo-router/entry",
        scripts: {
          dev: "expo start",
          build: "expo export --platform android",
          android: "expo run:android",
          ios: "expo run:ios",
        },
        dependencies,
      }),
      "apps/mobile/app.json": json({
        expo: {
          name: c.name,
          slug: c.name,
          scheme: c.name,
          ...(ota && {
            version: "0.1.0",
            runtimeVersion: { policy: "fingerprint" },
            updates: {
              url: `${c.ota.url}/expo/manifest`,
              requestHeaders: { "expo-channel-name": "production" },
            },
          }),
          plugins: ["expo-router"],
          android: { package: `app.unikit.${c.name.replaceAll("-", "")}` },
          ios: { bundleIdentifier: `app.unikit.${c.name}` },
        },
      }),
      "apps/mobile/app/_layout.tsx":
        (kit ? 'import "../global.css";\n' : "") +
        'import { Stack } from "expo-router";\nexport default function Layout() { return <Stack />; }\n',
      "apps/mobile/app/index.tsx": c.example
        ? kit
          ? mobileNotes.replace(
              "import { Button, ScrollView",
              `import { AppAction as Button } from '../app-action';\nimport { ScrollView`,
            )
          : mobileNotes
        : kit
          ? `import { useState } from 'react';\nimport { View, Text } from 'react-native';\nimport { AppAction } from '../app-action';\nexport default function Home() { const [open, setOpen] = useState(false); return <View><AppAction title="Workspace details" onPress={() => setOpen(!open)} />{open && <Text>Workspace ready</Text>}</View>; }\n`
          : 'import { Text, View } from "react-native";\nexport default function Home() { return <View><Text>Workspace ready</Text></View>; }\n',
      "apps/mobile/.gitignore": "/.expo/\n/android/\n/ios/\n",
    });
  }
  if (c.platforms.nsh) {
    Object.assign(f, {
      "apps/nsh/package.json": json({
        name: "@starter/nsh",
        private: true,
        scripts: {
          dev: "nsh run .",
          build: "nsh build --release .",
          check: "nsh check .",
          test: "nsh test .",
          package: "nsh package .",
        },
        ...((c.example || c.nshUi) && {
          dependencies: {
            ...(c.example && { "@starter/features": "0.0.0" }),
            ...(c.nshUi && { "@unikit-bridge/ui": "file:../../vendor/unikit-ui.tgz" }),
          },
        }),
      }),
      "apps/nsh/nsh.json": json({
        name: c.name,
        id: `app.unikit.${c.name.replaceAll("-", "")}`,
        version: "0.1.0",
        build: 1,
        window: {
          defaultSize: { width: 960, height: 720 },
          title: c.name,
        },
        ...(c.example && {
          resolve: {
            alias: {
              "@starter/features/notes": "../../packages/features/src/notes/index.ts",
            },
          },
        }),
        ...(ota && {
          updater: {
            url: `${c.ota.url}/nsh/latest.json`,
            publicKey: PLACEHOLDER_PUBKEY,
            packages: {
              roots: [PLACEHOLDER_PUBKEY],
            },
          },
        }),
      }),
      "apps/nsh/tsconfig.json": json({
        extends: "./.nsh/tsconfig.json",
        include: ["**/*.ts", "**/*.tsx"],
      }),
      "apps/nsh/App.tsx": nshApp(c),
      "apps/nsh/.gitignore": ".nsh/\ntarget/\n",
    });
    if (c.nshUi && c.example) f["apps/nsh/App.test.tsx"] = `import { expect, open, test } from "nsh/test";

test("saves a note with the UniKit button", async () => {
  const app = await open("./App.tsx");
  await app.type("label:Note text", "Native note");
  await app.press("role:button[Save note]");
  await app.waitFor("text:Native note");
  expect(app.texts()).toContain("Native note");
});
`;
    if (ota) f["apps/nsh/updater.ts"] = nshUpdater;
  }
  return f;
}
function nshApp(c) {
  const render = c.example ? nshNotes : nshBlank;
  const imports = c.nshUi ? 'import { applyTheme, Button } from "@unikit-bridge/ui/nsh";\n' : '';
  return imports + render(c.nshUi) + (c.nshUi ? 'applyTheme();\n' : '') + 'mount(App);\n';
}
const detailsButton = `<View
        onPress={() => open.update((value) => !value)}
        role="button"
        class="rounded-(--radius) bg-primary px-5 py-3 active:bg-primary/90"
      >
        <Text class="text-base text-primary-foreground">
          {open() ? "Hide details" : "Workspace details"}
        </Text>
      </View>`;
const notesButton = `<View
          onPress={save}
          role="button"
          class="self-start rounded-(--radius) bg-primary px-4 py-2 active:bg-primary/90"
        >
          <Text class="text-sm font-medium text-primary-foreground">
            {editing() ? "Update note" : "Save note"}
          </Text>
        </View>`;
const nshBlank = (kit) => `import { mount, signal, Text, View } from "nsh";

function App() {
  const open = signal(false);
  return (
    <View class="flex-1 items-center justify-center gap-4 bg-background p-6">
      <Text class="text-2xl font-semibold text-foreground">Workspace ready</Text>
      ${kit ? '<Button title={open() ? "Hide details" : "Workspace details"} onPress={() => open.update(value => !value)} />' : detailsButton}
      {open() ? <Text class="text-sm text-muted-foreground">Running on NSH</Text> : null}
    </View>
  );
}

`;
const nshNotes = (kit) => `import { mount, Scroll, signal, Storage, Text, View } from "nsh";
import { Input } from "nsh/base";
import { createNotes, type Note } from "@starter/features/notes";

let cache: Note[] = [];
const notes = createNotes(
  {
    read: () => cache,
    write(items) {
      cache = items;
      void Storage.setItem("notes", JSON.stringify(items));
    },
  },
  () => Date.now().toString(36) + Math.random().toString(36).slice(2),
);

function App() {
  const items = signal<Note[]>([]);
  const text = signal("");
  const editing = signal<string | null>(null);

  void Storage.getItem("notes").then((stored) => {
    if (!stored) return;
    try {
      cache = JSON.parse(stored) as Note[];
      items.set(notes.list());
    } catch {}
  });

  function reset() {
    editing.set(null);
    text.set("");
    items.set(notes.list());
  }

  function save() {
    const value = text();
    if (!value.trim()) return;
    const id = editing();
    if (id) notes.update(id, value);
    else notes.create(value);
    reset();
  }

  return (
    <Scroll class="flex-1 bg-background p-5">
      <View class="gap-3">
        <Text class="text-2xl font-semibold text-foreground">Notes</Text>
        <Input
          accessibilityLabel="Note text"
          value={text()}
          onChange={({ value }) => text.set(value)}
          placeholder="Note text"
          class="h-10 rounded-(--radius) border border-border px-3 text-base text-foreground"
        />
        ${kit ? '<Button title={editing() ? "Update note" : "Save note"} onPress={save} />' : notesButton}
        {items().map((item) => (
          <View class="gap-2 rounded-(--radius) border border-border p-3">
            <Text class="text-base text-foreground">{item.text}</Text>
            <View class="flex-row gap-2">
              <View
                onPress={() => {
                  editing.set(item.id);
                  text.set(item.text);
                }}
                role="button"
                class="rounded-(--radius) bg-secondary px-3 py-1"
              >
                <Text class="text-sm text-secondary-foreground">Edit</Text>
              </View>
              <View
                onPress={() => {
                  notes.remove(item.id);
                  reset();
                }}
                role="button"
                class="rounded-(--radius) bg-secondary px-3 py-1"
              >
                <Text class="text-sm text-secondary-foreground">Delete</Text>
              </View>
            </View>
          </View>
        ))}
      </View>
    </Scroll>
  );
}

`;
const nshUpdater = `import { platform } from "nsh";
import { checkForPackage, downloadPackage, restartToPackage } from "nsh/updater";

export async function checkForUpdates() {
  const pkg = await checkForPackage();
  return pkg ? { version: pkg.version, build: pkg.build, size: pkg.size ?? null } : null;
}

export async function installUpdate() {
  const pkg = await checkForPackage();
  if (!pkg) return false;
  await downloadPackage();
  if (platform.desktop) await restartToPackage();
  return true;
}
`;
const mobileNotes = `import { useState } from 'react';
import { Button, ScrollView, Text, TextInput, View } from 'react-native';
import Storage from 'expo-sqlite/kv-store';
import { createNotes } from '@starter/features/notes';

const notes = createNotes({
  read: () => JSON.parse(Storage.getItemSync('notes') ?? '[]'),
  write: items => Storage.setItemSync('notes', JSON.stringify(items)),
}, () => Date.now().toString(36) + Math.random().toString(36).slice(2));

export default function Notes() {
  const [items, refresh] = useState(notes.list);
  const [text, setText] = useState('');
  const [id, edit] = useState<string | null>(null);
  function reset() { edit(null); setText(''); refresh(notes.list()); }
  return <ScrollView contentContainerStyle={{ padding: 20, gap: 12 }}>
    <Text accessibilityRole="header">Notes</Text>
    <TextInput accessibilityLabel="Note text" value={text} onChangeText={setText} />
    <Button title="Save note" disabled={!text.trim()} onPress={() => { if (id) notes.update(id, text); else notes.create(text); reset(); }} />
    {items.map(item => <View key={item.id}><Text>{item.text}</Text>
      <Button title="Edit" onPress={() => { edit(item.id); setText(item.text); }} />
      <Button title="Delete" onPress={() => { notes.remove(item.id); reset(); }} /></View>)}
  </ScrollView>;
}
`;
