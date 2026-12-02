import { json } from "./files.mjs";

export function platformFiles(c) {
  const f = {};
  if (c.platforms.desktop) {
    const tool = c.toolchain === "vite-plus" ? "vp dev" : "vite";
    const icon = "tauri icon app-icon.svg";
    Object.assign(f, {
      "apps/desktop/package.json": json({
        name: "@starter/desktop",
        private: true,
        scripts: {
          dev: `${icon} && tauri dev`,
          build: `${icon} && tauri build --no-bundle`,
        },
        devDependencies: { "@tauri-apps/cli": "2.13.0" },
      }),
      "apps/desktop/app-icon.svg":
        '<svg xmlns="http://www.w3.org/2000/svg" width="128" height="128" viewBox="0 0 128 128"><rect width="128" height="128" rx="24" fill="#24394a"/><path d="M32 34v36a32 32 0 0064 0V34H82v36a18 18 0 01-36 0V34z" fill="white"/></svg>\n',
      "apps/desktop/src-tauri/Cargo.toml":
        '[package]\nname = "starter-desktop"\nversion = "0.1.0"\nedition = "2021"\n\n[dependencies]\ntauri = "=2.12.5"\n\n[build-dependencies]\ntauri-build = "=2.7.4"\n\n[workspace]\n',
      "apps/desktop/src-tauri/src/main.rs":
        '#![cfg_attr(not(debug_assertions), windows_subsystem = "windows")]\n\nfn main() {\n    tauri::Builder::default().run(tauri::generate_context!()).expect("desktop startup failed");\n}\n',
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
        bundle: { active: false },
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
  return f;
}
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
