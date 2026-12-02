import { webFiles } from "../templates/web.mjs";
import { json } from "../src/files.mjs";

export function nextFiles(c) {
  const web = webFiles({ ...c, toolchain: "vite" });
  const files = Object.fromEntries(
    Object.entries(web).filter(
      ([name]) =>
        name.startsWith("packages/features/") ||
        (name.startsWith("apps/web/src/") && !name.endsWith("/main.tsx")) ||
        name.startsWith("apps/web/test/") ||
        name === "apps/web/postcss.config.mjs",
    ),
  );
  const pkg = JSON.parse(web["apps/web/package.json"]);
  delete pkg.devDependencies.vite;
  pkg.dependencies.next = "16.4.6";
  pkg.devDependencies["@types/node"] = "^22.0.0";
  pkg.scripts = {
    dev: "next dev",
    build: "next build",
    check: "next typegen && tsc --noEmit",
    test: "vitest run",
  };
  const transpilePackages = [
    c.example && "@starter/features",
    c.ui === "unikit" && "@unikit-bridge/ui",
  ].filter(Boolean);
  Object.assign(files, {
    "apps/web/package.json": json(pkg),
    "apps/web/next.config.mjs": `export default ${json({ output: "standalone", transpilePackages }).trim()};\n`,
    "apps/web/tsconfig.json": json({
      compilerOptions: {
        target: "ES2022",
        lib: ["dom", "dom.iterable", "esnext"],
        strict: true,
        noEmit: true,
        allowJs: true,
        skipLibCheck: true,
        module: "esnext",
        moduleResolution: "bundler",
        jsx: "react-jsx",
        esModuleInterop: true,
        resolveJsonModule: true,
        isolatedModules: true,
        incremental: true,
        plugins: [{ name: "next" }],
      },
      include: [
        "next-env.d.ts",
        "app/**/*.tsx",
        "src/**/*",
        ".next/types/**/*.ts",
        ".next/dev/types/**/*.ts",
        "../../packages/features/src/**/*",
      ],
      exclude: ["node_modules"],
    }),
    "apps/web/app/layout.tsx": `import type { ReactNode } from "react";\nimport "../src/base.css";\n\nexport default function RootLayout({ children }: { children: ReactNode }) {\n  return <html lang="en"><body>{children}</body></html>;\n}\n`,
    "apps/web/app/page.tsx": `import { App } from "../src/App";\n\nexport default function Page() {\n  return <App />;\n}\n`,
    "apps/web/src/App.tsx": `"use client";\n\n${web["apps/web/src/App.tsx"]}`,
  });
  if (!c.example)
    files["apps/web/test/app.test.ts"] =
      `import { createElement } from "react";\nimport { renderToStaticMarkup } from "react-dom/server";\nimport { expect, test } from "vitest";\nimport Page from "../app/page";\n\ntest("the home route renders before browser hydration", () => {\n  const html = renderToStaticMarkup(createElement(Page));\n  expect(html).toContain("Your workspace");\n  expect(html).toContain("Show details");\n});\n`;
  return files;
}
