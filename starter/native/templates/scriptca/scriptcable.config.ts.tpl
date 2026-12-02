import { defineConfig } from '@unikit-bridge/scriptcable';

/**
 * scriptcable config — fully typed.
 * Exports are inferred from `src/core.ts` (ABI-mappable exported functions),
 * so you never duplicate signatures here. To pin explicitly, add:
 *   exports: [{ name: "add", params: ["f64", "f64"], returns: "f64" }]
 */
export default defineConfig({
  name: 'scriptca',
  entry: 'src/core.ts',
  prefix: 'scriptca_',
  outDir: '.scriptcable',
  target: 'native',
});
