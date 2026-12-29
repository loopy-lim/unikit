import assert from 'node:assert/strict';
import { mkdtempSync, readdirSync, readFileSync, rmSync, appendFileSync, existsSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import test from 'node:test';
import { Client } from '@modelcontextprotocol/sdk/client/index.js';
import { StdioClientTransport } from '@modelcontextprotocol/sdk/client/stdio.js';
import { ElicitRequestSchema } from '@modelcontextprotocol/sdk/types.js';

async function connect(t, args, capabilities = {}) {
  const cli = fileURLToPath(new URL('../dist/index.js', import.meta.url));
  const client = new Client({ name:'starter-test', version:'1' }, {capabilities});
  await client.connect(new StdioClientTransport({command:process.execPath,args:[cli,...args],stderr:'pipe'}));
  t.after(() => client.close());
  return client;
}
function temp(t) {
  const root = mkdtempSync(join(tmpdir(),'unikit-mcp-'));
  t.after(() => rmSync(root,{recursive:true,force:true}));
  return root;
}
test('Starter tools are opt-in; unsupported clients can preview but cannot apply',async t=>{
  const offline = await connect(t,[]);
  assert.ok(!(await offline.listTools()).tools.some(tool=>tool.name.startsWith('starter_')));
  const root = temp(t), client = await connect(t,['--starter-root',root]);
  const call = options => client.callTool({name:'starter_new', arguments:{project:'notes',...options}});
  assert.equal(JSON.parse((await call({})).content[0].text).dryRun,true);
  const shared = JSON.parse((await call({shared:true, mobile:true, desktop:true, rustra:true, scriptca:true})).content[0].text);
  for (const file of ['packages/app-ui/index.jsx','apps/mobile/app/index.tsx','apps/web/src/verify.js','native/rustra/src/lib.rs','native/scriptca/src/core.ts']) assert.ok(shared.files.includes(file), file);
  assert.equal((await call({shared:true, web:'next'})).isError,true);
  assert.equal((await call({unsupportedPlatform:true})).isError,true);
  assert.equal((await call({mode:'apply'})).isError,true);
  assert.equal((await call({project:'../outside'})).isError,true);
  assert.deepEqual(readdirSync(root),[]);
});
test('stdio approval binds the displayed command and files to one application',async t=>{
  const root = temp(t), client = await connect(t,['--starter-root',root],{elicitation:{form:{}}});
  let approve=false, mutate=false, prompts=[];
  const manifest=join(root,'notes','unikit.config.json');
  client.setRequestHandler(ElicitRequestSchema,req=>{
    prompts.push(req.params.message);
    if (mutate) appendFileSync(manifest,'\n');
    return approve ? {action:'accept',content:{approve:true}} : {action:'decline'};
  });
  const create=()=>client.callTool({name:'starter_new',arguments:{project:'notes',mode:'apply'}});
  const add=()=>client.callTool({name:'starter_add',arguments:{project:'notes',integration:'zod',mode:'apply'}});
  assert.equal(JSON.parse((await create()).content[0].text).applied,false);
  assert.deepEqual(readdirSync(root),[]);
  approve=true;
  assert.equal(JSON.parse((await create()).content[0].text).dryRun,false);
  assert.match(prompts[1],/unikit new notes/);assert.match(prompts[1],/apps\/web\/package.json/);
  assert.ok(!existsSync(join(root,'notes','.git')) && !existsSync(join(root,'notes','node_modules')));
  mutate=true; assert.equal((await add()).isError,true); assert.ok(!JSON.parse(readFileSync(manifest)).libraries);
  mutate=false; assert.equal(JSON.parse((await add()).content[0].text).dryRun,false);assert.deepEqual(JSON.parse(readFileSync(manifest)).libraries,['zod']);
});
