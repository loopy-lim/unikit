import { json } from "./files.mjs";
import { registryFiles } from "../registry/index.mjs";
import { nextFiles } from "../next/index.mjs";
import { nativeFiles } from "../native/index.mjs";
import { platformFiles } from "./platforms.mjs";
import { otaFiles } from "../ota/index.mjs";
import { composeShared } from "./shared.mjs";
import { webFiles } from "../templates/web.mjs";

export function slug(value) {
  if (
    typeof value !== "string" ||
    !/^[a-z][a-z0-9]*(?:-[a-z0-9]+)*$/.test(value) ||
    value.length > 80 ||
    /^(con|prn|aux|nul|com[1-9]|lpt[1-9])$/.test(value)
  )
    throw Error("Expected a lowercase kebab-case name (1–80 characters)");
  return value;
}
export function validate(c) {
  if (
    !c ||
    typeof c !== "object" ||
    Object.keys(c).some(
      (k) =>
        ![
          "schemaVersion",
          "templateVersion",
          "migrationVersion",
          "name",
          "toolchain",
          "packageManager",
          "platforms",
          "ui",
          "example",
          "shared",
          "nshUi",
          "rustra",
          "scriptca",
          "features",
          "libraries",
          "layout",
          "ota",
        ].includes(k),
    )
  )
    throw Error("Invalid manifest fields");
  slug(c.name);
  if (c.shared && c.rustra && c.platforms?.mobile && c.packageManager !== "bun")
    throw Error("Shared Expo + Rustra requires --package-manager bun for the generated JSI workspace");
  if (c.ota !== undefined) {
    if (!c.platforms?.mobile && !c.platforms?.desktop && !c.platforms?.nsh)
      throw Error(
        "ota requires platforms.mobile (expo), platforms.desktop (tauri), or platforms.nsh (nsh)",
      );
    if (
      typeof c.ota !== "object" ||
      c.ota === null ||
      Object.keys(c.ota).join() !== "url" ||
      typeof c.ota.url !== "string"
    )
      throw Error('ota must be { "url": "https://updates.example.com" }');
    const message =
      "ota.url must be an https origin without a path, query or credentials";
    let url;
    try {
      url = new URL(c.ota.url);
    } catch {
      throw Error(message);
    }
    if (
      url.protocol !== "https:" ||
      url.origin !== c.ota.url ||
      !url.hostname.includes(".")
    )
      throw Error(message);
  }
  if (
    c.schemaVersion !== 1 ||
    c.migrationVersion !== 1 ||
    c.templateVersion !== "0.1.0"
  )
    throw Error("Unsupported manifest/template revision");
  if (
    !["vite", "vite-plus"].includes(c.toolchain) ||
    !["npm", "bun"].includes(c.packageManager) ||
    !["none", "unikit", "registry"].includes(c.ui) ||
    typeof c.example !== "boolean" ||
    !c.platforms ||
    Object.entries(c.platforms).some(
      ([k, v]) =>
        !{
          web: ["vite-react", "nextjs"],
          mobile: ["expo"],
          desktop: ["tauri"],
          nsh: ["nsh"],
        }[k]?.includes?.(v),
    ) ||
    (c.shared && (!c.example || c.ui !== "unikit" || c.platforms.web !== "vite-react")) ||
    (c.nshUi && !c.platforms.nsh) ||
    ["shared", "nshUi", "rustra", "scriptca", "features"].some(
      (k) => k in c && typeof c[k] !== "boolean",
    ) ||
    !c.platforms.web ||
    (c.platforms.web === "nextjs" &&
      (c.platforms.desktop || c.toolchain === "vite-plus")) ||
    (c.libraries !== undefined &&
      (!Array.isArray(c.libraries) ||
        c.libraries.some((k) => !["query", "zustand", "zod"].includes(k)) ||
        new Set(c.libraries).size !== c.libraries.length))
  )
    throw Error("Unsupported project configuration");
  if (
    c.layout !== undefined &&
    (c.layout !== "existing" ||
      c.ui !== "none" ||
      c.platforms.web !== "vite-react" ||
      c.platforms.desktop ||
      c.example ||
      c.features ||
      c.libraries ||
      c.toolchain !== "vite")
  )
    throw Error(
      "Existing layouts support add mobile, nsh, ota, rustra and scriptca only",
    );
  return c;
}
export function files(c) {
  validate(c);
  if (c.layout === "existing")
    return {
      ...platformFiles(c),
      ...nativeFiles(c),
      ...otaFiles(c),
      "unikit.config.json": json(c),
    };
  const scripts = Object.fromEntries(
    ["dev", "build", "test", "check"].map((key) => [
      key,
      `cd apps/web && ${c.packageManager} run ${key}`,
    ]),
  );
  const web =
    c.platforms.web === "nextjs"
      ? nextFiles(c)
      : webFiles({
          ...c,
          ui: c.ui === "registry" ? "unikit" : c.ui,
          updater: !!(c.ota && c.platforms.desktop),
        });
  if (c.ui === "registry") Object.assign(web, registryFiles(c, web));
  if (c.features || c.libraries?.length) {
    const key = "packages/features/package.json";
    const pkg = JSON.parse(
      web[key] ??
        json({
          name: "@starter/features",
          version: "0.0.0",
          private: true,
          type: "module",
          exports: { "./*": "./src/*/index.ts" },
          peerDependencies: { react: "^19.0.0" },
        }),
    );
    for (const library of c.libraries ?? []) {
      const [name, version] = {
        query: ["@tanstack/react-query", "5.108.4"],
        zustand: ["zustand", "5.1.0"],
        zod: ["zod", "4.6.7"],
      }[library];
      (pkg.dependencies ??= {})[name] = version;
    }
    web[key] = json(pkg);
    const app = JSON.parse(web["apps/web/package.json"]);
    app.dependencies["@starter/features"] = "0.0.0";
    web["apps/web/package.json"] = json(app);
  }
  const sources = { ...web, ...platformFiles(c), ...nativeFiles(c), ...otaFiles(c) };
  if (c.shared) composeShared(c, sources);
  return {
    ...sources,
    "package.json": json({
      name: c.name,
      private: true,
      type: "module",
      workspaces: ["apps/*", "packages/*"],
      ...(sources["patches/expo-modules-jsi.patch"] && {
        patchedDependencies: {
          "expo-modules-jsi@58.0.24": "patches/expo-modules-jsi.patch",
          ...(sources["patches/rustra-android.patch"] && { "@unikit-bridge/rustra@0.15.0": "patches/rustra-android.patch" }),
        },
      }),
      scripts,
    }),
    ".gitignore":
      "node_modules/\ndist/\n.vite/\n" +
      (c.platforms.web === "nextjs"
        ? ".next/\nnext-env.d.ts\n*.tsbuildinfo\n"
        : ""),
    "README.md": `# ${c.name}\n\nRun \`${c.packageManager} install\`, then \`${c.packageManager} run dev\`. Run check, test and build before shipping. Commit the generated lockfile.${c.shared ? " See [shared app](packages/app-ui/README.md) for host adapters and native builds." : ""}${c.ota ? " Publish OTA updates with unikit ota; see updates/README.md." : ""}\n`,
    "AGENTS.md": `# ${c.name}\n\napps/web owns DOM rendering, routing, providers and browser APIs. ${c.example ? "The Notes feature owns business rules; inject storage at the app boundary." : "Add shared logic only when a feature needs it."} Keep feature imports on public entry points. Never import an app from shared code.\n\nUse unikit g feature chat, then unikit g component message --feature chat. Keep JSX out of domain functions. ${c.ui === "unikit" ? "Use @unikit-bridge/ui directly for universal components." : c.ui === "registry" ? "Use unikit ui add button for owned component source." : "Use semantic DOM for web UI; no UI library selected."} Handle unavailable platform capabilities explicitly. ${c.platforms.mobile ? "apps/mobile owns Expo Router and React Native UI. " : ""}${c.platforms.desktop ? "apps/desktop owns the Tauri shell; it bundles the web UI locally. " : ""}${c.platforms.nsh ? "apps/nsh owns the NSH native TSX app (iOS, Android, macOS, Windows, Linux). " : ""}${c.rustra ? "Use native/rustra for the Rust core and official bridge codegen. " : ""}${c.scriptca ? "Use native/scriptca for bounded compiled compute only. " : ""}${c.ota ? "updates/ owns the Cloudflare Worker serving Expo Updates, Tauri releases, and NSH packages; publish with unikit ota publish and never commit updates/keys/*.key or updates/keys/*.secret. " : ""}Do not introduce native dependencies without an enabled integration or edit generated bindings. Starter-created source belongs to the developer.\n\nVerify with ${c.packageManager} run check, test and build at the root.\n`,
    "unikit.config.json": json(c),
  };
}
const symbol = (name) =>
  name
    .split("-")
    .map((x) => x[0].toUpperCase() + x.slice(1))
    .join("");
export function platformComponent(c, kind, name, platform, feature) {
  if (!["component", "screen"].includes(kind) || !["mobile", "nsh"].includes(platform) || !c.platforms[platform])
    throw Error("Select an enabled mobile or nsh platform for a component or screen");
  const dir = kind === "screen" ? "screens" : "components";
  const scope = feature === undefined ? "" : `features/${slug(feature)}/`;
  const path = `apps/${platform}/src/${scope}${dir}/${slug(name)}.tsx`;
  const source = platform === "mobile" ? "react-native" : "nsh";
  return { [path]: `import { Text, View } from '${source}';\n\nexport function ${symbol(name)}({ title }: { title: string }) {\n  return <View><Text>{title}</Text></View>;\n}\n` };
}
export function generate(kind, name, feature) {
  slug(name);
  if (feature !== undefined) slug(feature);
  if (
    ![
      "module",
      "feature",
      "component",
      "service",
      "hook",
      "screen",
      "repository",
    ].includes(kind)
  )
    throw Error(`Unsupported generator: ${kind}`);
  const scope = feature ?? name,
    base = `packages/features/src/${scope}`,
    id = symbol(name);
  if (kind === "feature" || kind === "module") {
    if (feature) throw Error("--feature is only valid for feature members");
    return {
      [`${base}/${name}.module.ts`]: `export const ${id}Module = { id: '${name}' } as const;\n`,
      [`${base}/index.ts`]: `export { ${id}Module } from './${name}.module';\n`,
    };
  }
  if (kind === "component" || kind === "screen") {
    const dir = kind === "screen" ? "screens" : "components";
    return {
      [`${base}/${dir}/${name}.tsx`]: `export function ${id}({ title }: { title: string }) {\n  return <${kind === "screen" ? "main" : "span"}>{title}</${kind === "screen" ? "main" : "span"}>;\n}\n`,
    };
  }
  if (kind === "repository")
    return {
      [`${base}/${name}.repository.ts`]: `export interface ${id}Repository<T> {\n  findById(id: string): Promise<T | undefined>;\n}\n`,
    };
  if (kind === "hook")
    return {
      [`${base}/hooks/${name}.ts`]: `import { useState } from 'react';\n\nexport function use${id.replace(/^Use/, "")}<T>(initial: T) {\n  return useState(initial);\n}\n`,
    };
  return {
    [`${base}/${name}.service.ts`]: `export function create${id}Service<T>(load: (id: string) => Promise<T>) {\n  return { load };\n}\n`,
  };
}
