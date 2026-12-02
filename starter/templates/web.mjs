import { readFileSync } from "node:fs";

const source = (name) =>
  readFileSync(new URL(`./web/${name}.tpl`, import.meta.url), "utf8");
const json = (value) => `${JSON.stringify(value, null, 2)}\n`;

export function webFiles({ toolchain, example, ui }) {
  const plus = toolchain === "vite-plus";
  const kit = ui === "unikit";
  const dependencies = { react: "19.3.1", "react-dom": "19.3.1" };
  if (example) dependencies["@starter/features"] = "0.0.0";
  if (kit)
    Object.assign(dependencies, {
      "@unikit-bridge/ui": "0.6.0",
      "class-variance-authority": "^0.7.1",
      clsx: "^2.1.1",
      "tailwind-merge": "^3.0.0",
      "lucide-react": "^1.71.0",
      "react-hook-form": "^7.0.0",
    });
  const devDependencies = {
    "@types/react": "^19.3.0",
    "@types/react-dom": "^19.3.0",
    typescript: "6.0.3",
    ...(plus ? { "vite-plus": "1.8.0" } : { vite: "8.4.1", vitest: "5.1.2" }),
    ...(kit
      ? {
          "@tailwindcss/postcss": "4.3.5",
          tailwindcss: "4.3.5",
          postcss: "^8.5.0",
        }
      : {}),
  };
  const scripts = plus
    ? {
        dev: "vp dev",
        build: "vp build",
        test: "vp test",
        check: "vp check src test && tsc --noEmit",
      }
    : {
        dev: "vite",
        build: "vite build",
        test: "vitest run",
        check: "tsc --noEmit",
      };
  const files = {
    "apps/web/package.json": json({
      name: "@starter/web",
      private: true,
      type: "module",
      scripts,
      dependencies,
      devDependencies,
    }),
    "apps/web/index.html": source("index.html"),
    "apps/web/vite.config.ts": `import { defineConfig } from '${plus ? "vite-plus" : "vite"}';\n\nexport default defineConfig(${kit ? '{ optimizeDeps: { include: ["@unikit-bridge/ui", "react-dom"] } }' : "{}"});\n`,
    "apps/web/tsconfig.json": json({
      compilerOptions: {
        target: "ES2022",
        module: "ESNext",
        moduleResolution: "Bundler",
        jsx: "react-jsx",
        strict: true,
        noEmit: true,
        skipLibCheck: true,
        types: [],
      },
      include: ["src", "../../packages/features/src"],
    }),
    "apps/web/src/main.tsx": source("main.tsx"),
    "apps/web/src/App.tsx": source(example ? "notes-app.tsx" : "blank-app.tsx"),
    "apps/web/src/Action.d.ts": source("Action.d.ts"),
    "apps/web/src/Action.jsx": source(kit ? "unikit-action.jsx" : "action.jsx"),
    "apps/web/src/base.css": source("base.css"),
    "apps/web/src/styles.d.ts": 'declare module "*.css";\n',
    "apps/web/test/app.test.ts": source(
      example ? "notes.test.ts" : "app.test.ts",
    ).replace("RUNNER", plus ? "vite-plus/test" : "vitest"),
  };
  if (example)
    Object.assign(files, {
      "packages/features/package.json": json({
        name: "@starter/features",
        version: "0.0.0",
        private: true,
        type: "module",
        exports: { "./*": "./src/*/index.ts" },
        peerDependencies: { react: "^19.0.0" },
      }),
      "packages/features/src/notes/index.ts": source("notes.ts"),
      "apps/web/src/browser-notes.ts": source("browser-notes.ts"),
    });
  if (kit)
    Object.assign(files, {
      "apps/web/postcss.config.mjs":
        'export default { plugins: { "@tailwindcss/postcss": {} } };\n',
      "apps/web/src/unikit.css": source("unikit.css"),
    });
  return files;
}
