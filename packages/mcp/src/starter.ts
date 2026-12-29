import { execFile } from 'node:child_process';
import { createHash } from 'node:crypto';
import { lstatSync, readFileSync, realpathSync, statSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { isAbsolute, join, relative, resolve, sep } from 'node:path';
import { promisify } from 'node:util';
import type { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js';
import { z } from 'zod';

const exec = promisify(execFile);
const name = z.string().max(80).regex(/^[a-z][a-z0-9]*(?:-[a-z0-9]+)*$/);
const url = z.string().url().regex(/^https:\/\/[^/?#]+$/).optional();
const mode = z.enum(['preview', 'apply']).default('preview');
const summary = z.object({root: z.string(), dryRun: z.boolean(), files: z.array(z.string()), install: z.literal(false), git: z.literal(false), nativeInstalls: z.array(z.string()).length(0)});
const result = (data: unknown) => ({content: [{type: 'text' as const, text: JSON.stringify(data, null, 2)}]});

export function registerStarter(server: McpServer, directory: string) {
  if (!isAbsolute(directory)) throw Error('--starter-root requires an absolute directory');
  const root = realpathSync(directory);
  if (!statSync(root).isDirectory()) throw Error('--starter-root must be a directory');
  const cli = fileURLToPath(new URL('./starter/bin/starter.mjs', import.meta.url));
  let writing = false;

  async function execute(project: string, args: string[], apply: boolean) {
    const target = join(root, project);
    const cwd = args[0] === 'new' ? root : target;
    const fixed = [...args, '--skip-install', '--no-interactive', '--json'];
    async function run(preview: boolean) {
      if (realpathSync(root) !== root) throw Error('Workspace root changed');
      const info = lstatSync(target, {throwIfNoEntry: false});
      if (info && (!info.isDirectory() || realpathSync(target) !== target)) throw Error('Expected a direct project directory');
      try {
        const { stdout } = await exec(process.execPath, [cli, ...fixed, ...(preview ? ['--dry-run'] : [])], {cwd, timeout: 30000, maxBuffer: 512 * 1024});
        const plan = summary.parse(JSON.parse(stdout));
        if (plan.root !== target || plan.dryRun !== preview) throw Error('Unexpected Starter plan');
        return plan;
      } catch (error) {
        if (error instanceof Error && 'stderr' in error && typeof error.stderr === 'string' && error.stderr.trim()) throw Error(error.stderr.trim());
        throw error;
      }
    }
    function snapshot(plan: z.infer<typeof summary>) {
      const hash = createHash('sha256').update(JSON.stringify(plan));
      for (const key of new Set(['unikit.config.json', ...plan.files])) {
        const file = resolve(target, key);
        const rel = relative(target, file);
        if (!rel || rel === '..' || rel.startsWith('..' + sep) || isAbsolute(rel)) throw Error('Invalid plan path');
        const info = lstatSync(file, {throwIfNoEntry: false});
        if (info && (!info.isFile() || realpathSync(file) !== file)) throw Error('Expected a plain project file');
        hash.update(JSON.stringify([key, info ? createHash('sha256').update(readFileSync(file)).digest('hex') : null]));
      }
      return hash.digest('hex');
    }
    const plan = await run(true);
    if (!apply || !plan.files.length) return result(plan);
    if (!server.server.getClientCapabilities()?.elicitation?.form) throw Error('Apply requires MCP form elicitation; use preview or run the CLI manually.');
    const before = snapshot(plan);
    const answer = await server.server.elicitInput({mode: 'form', message: `Apply this Starter command in ${cwd}?\nunikit ${fixed.join(' ')}\nTarget: ${target}\nFiles:\n${plan.files.join('\n')}\nNo dependency installation or Git initialization.`, requestedSchema: {type: 'object', properties: {approve: {type: 'boolean', title: 'Write these files', default: false}}, required: ['approve']}});
    if (answer.action !== 'accept' || answer.content?.approve !== true) return result({applied:false, reason:'Not approved'});
    if (writing) throw Error('Another Starter operation is running. Request a fresh preview.');
    writing = true;
    try {
      if (snapshot(await run(true)) !== before) throw Error('Project changed since approval was requested. Preview again.');
      return result(await run(false));
    } finally { writing = false; }
  }

  server.registerTool('starter_new', {
    description: 'Preview a new UniKit workspace in the configured parent directory. Apply asks the user to confirm this exact file plan. No install or git init.',
    inputSchema: z.strictObject({
      project: name, mode,
      toolchain: z.enum(['vite','vite-plus']).default('vite'),
      web: z.enum(['vite','next']).default('vite'),
      ui: z.enum(['none','unikit','registry']).optional(),
      packageManager: z.enum(['npm','bun']).optional(),
      example: z.boolean().optional(),
      shared: z.boolean().default(false),
      rustra: z.boolean().default(false),
      scriptca: z.boolean().default(false),
      mobile: z.boolean().default(false),
      desktop: z.boolean().default(false),
      otaUrl: url,
    }),
  }, opts => execute(opts.project, ['new', opts.project, '--skip-git', '--toolchain', opts.toolchain, '--web', opts.web, '--ui', opts.ui ?? (opts.shared ? 'unikit' : 'none'), ...(opts.packageManager ? ['--package-manager', opts.packageManager] : []), (opts.example ?? opts.shared) ? '--example' : '--no-example', ...(opts.shared ? ['--shared'] : []), ...(opts.rustra ? ['--bridge','rustra'] : []), ...(opts.scriptca ? ['--scriptca'] : []), ...(opts.mobile ? ['--mobile','expo'] : []), ...(opts.desktop ? ['--desktop','tauri'] : []), ...(opts.otaUrl ? ['--ota-url', opts.otaUrl] : [])], opts.mode === 'apply'));
  server.registerTool('starter_add', {
    description: 'Preview adding a platform or integration to a named Starter workspace. Apply requires user confirmation. Dependencies are not installed. integration ota also needs url, the https origin of the updates worker.',
    inputSchema: {project: name, mode, integration: z.enum(['shared','ui','mobile','desktop','ota','rustra','scriptca','query','zustand','zod']), url},
  }, opts => execute(opts.project, ['add', opts.integration, ...(opts.url ? ['--url', opts.url] : [])], opts.mode === 'apply'));
}
