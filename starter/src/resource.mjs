import { slug } from "./project.mjs";

export function resourceFiles(kind, name, feature, config) {
  const id = slug(name)
    .split("-")
    .map((s) => s[0].toUpperCase() + s.slice(1))
    .join("");
  const dir = `packages/features/src/${slug(feature ?? name)}`;
  const libraries = config.libraries ?? [];
  if (kind === "resource") {
    const files = {
      [`${dir}/${name}.types.ts`]: `export interface ${id} { id: string; title: string }\n`,
      [`${dir}/${name}.repository.ts`]: `import type { ${id} } from './${name}.types';\n\nexport interface ${id}Repository {\n  list(): Promise<${id}[]>;\n  save(item: ${id}): Promise<void>;\n  remove(id: string): Promise<void>;\n}\n`,
      [`${dir}/${name}.service.ts`]: `import type { ${id}Repository } from './${name}.repository';\n\nexport function create${id}Service(repo: ${id}Repository) {\n  return { list: () => repo.list(), remove: (id: string) => repo.remove(id),\n    save(id: string, title: string) {\n      if (!title.trim()) throw new Error('Title is required');\n      return repo.save({ id, title: title.trim() });\n    },\n  };\n}\n`,
      [`${dir}/index.ts`]: `export type { ${id} } from './${name}.types';\nexport type { ${id}Repository } from './${name}.repository';\nexport { create${id}Service } from './${name}.service';\n`,
    };
    if (libraries.includes("zod"))
      files[`${dir}/${name}.schema.ts`] =
        `import { z } from 'zod';\n\nexport const ${id}Schema = z.object({ id: z.string(), title: z.string().trim().min(1) });\n`;
    for (const [lib, gen] of [
      ["query", "query"],
      ["zustand", "store"],
    ])
      if (libraries.includes(lib))
        Object.assign(files, resourceFiles(gen, name, feature, config));
    return files;
  }
  const lib = kind === "query" ? "query" : "zustand";
  if (!libraries.includes(lib))
    throw Error(`Run unikit add ${lib} first`);
  if (kind === "query")
    return {
      [`${dir}/${name}.query.ts`]: `import { queryOptions } from '@tanstack/react-query';\n\nexport function ${id}Query<T>(load: () => Promise<T>) {\n  return queryOptions({ queryKey: ['${name}'], queryFn: load });\n}\n`,
    };
  return {
    [`${dir}/${name}.store.ts`]: `import { createStore } from 'zustand/vanilla';\n\nexport function create${id}Store() {\n  return createStore<{ selected: string | null; select: (id: string | null) => void }>(set => ({\n    selected: null, select: selected => set({ selected }),\n  }));\n}\n`,
  };
}
