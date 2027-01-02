import ts from 'typescript';
import { readFileSync, readdirSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { pathToFileURL } from 'node:url';

const [packageDir, uiRepo] = process.argv.slice(2);
if (!packageDir || !uiRepo) throw Error('bun scripts/component-api.ts <unpacked-ui-0.7.2> <unikit-ui-checkout>');
const manifest = JSON.parse(readFileSync(resolve(packageDir, 'package.json'), 'utf8'));
if (manifest.name !== '@unikit-bridge/ui' || manifest.version !== '0.7.2')
  throw Error('Expected @unikit-bridge/ui@0.7.2');
const { catalog } = await import(pathToFileURL(resolve(uiRepo, 'apps/web/components/showcase/catalog.ts')).href);
const root = resolve(packageDir, 'src');
const entries = new Map<string, string>();
for (const file of readdirSync(`${root}/exports`)) {
  const source = ts.createSourceFile(
    file,
    readFileSync(`${root}/exports/${file}`, 'utf8'),
    ts.ScriptTarget.Latest,
  );
  for (const node of source.statements) {
    if (ts.isExportDeclaration(node) && node.moduleSpecifier && ts.isStringLiteral(node.moduleSpecifier)) {
      const name = node.moduleSpecifier.text.split('/').at(-1)!;
      entries.set(name, `${root}/exports/${file}`);
    }
  }
}
entries.set('chart', `${root}/components/chart/index.tsx`);
entries.set('editor', `${root}/editor/web.tsx`);
const program = ts.createProgram([...new Set(entries.values()), `${root}/bridge/types.ts`], {
  moduleResolution: ts.ModuleResolutionKind.Bundler,
  jsx: ts.JsxEmit.ReactJSX,
  noLib: true,
  types: [],
});
const checker = program.getTypeChecker();
const printer = ts.createPrinter({ removeComments: true });
function describe(file: string, name: string) {
  const source = program.getSourceFile(file);
  if (!source) throw Error(file);
  const values: string[] = [];
  const types: string[] = [];
  const variants = new Map<string, string[]>();
  const seen = new Set<ts.Node>();
  function includeType(node: ts.TypeAliasDeclaration | ts.InterfaceDeclaration) {
    if (seen.has(node)) return;
    seen.add(node);
    function visit(child: ts.Node) {
      if (ts.isTypeReferenceNode(child)) {
        const dependency = checker.getSymbolAtLocation(child.typeName)?.declarations?.[0];
        if (
          dependency &&
          dependency.getSourceFile() === node.getSourceFile() &&
          (ts.isTypeAliasDeclaration(dependency) || ts.isInterfaceDeclaration(dependency))
        )
          includeType(dependency);
      }
      ts.forEachChild(child, visit);
    }
    visit(node);
    types.push(printer.printNode(ts.EmitHint.Unspecified, node, node.getSourceFile()).replace(/^export /, ''));
  }
  for (const symbol of checker.getExportsOfModule(checker.getSymbolAtLocation(source)!)) {
    const declaration = symbol.declarations?.[0];
    if (file.includes('/exports/')) {
      if (!declaration || !ts.isExportSpecifier(declaration)) throw Error(`Unexpected export: ${symbol.name}`);
      const module = declaration.parent.parent.moduleSpecifier;
      if (!module || !ts.isStringLiteral(module) || module.text !== `../components/${name}`) continue;
    }
    const original = symbol.flags & ts.SymbolFlags.Alias ? checker.getAliasedSymbol(symbol) : symbol;
    const node = original.declarations?.[0];
    if (!node) throw Error(`Missing declaration: ${name}/${symbol.name}`);
    if (ts.isTypeAliasDeclaration(node) || ts.isInterfaceDeclaration(node)) {
      if (name === 'primitives' && !symbol.name.endsWith('Props')) continue;
      includeType(node);
    } else {
      values.push(symbol.name);
      if (
        ts.isVariableDeclaration(node) &&
        node.initializer &&
        ts.isCallExpression(node.initializer) &&
        node.initializer.expression.getText() === 'cva'
      ) {
        const options = node.initializer.arguments[1];
        if (!options || !ts.isObjectLiteralExpression(options)) continue;
        const get = (object: ts.ObjectLiteralExpression, key: string) =>
          object.properties.find(
            (item): item is ts.PropertyAssignment => ts.isPropertyAssignment(item) && item.name.getText() === key,
          )?.initializer;
        const choices = get(options, 'variants');
        const defaults = get(options, 'defaultVariants');
        if (!choices || !ts.isObjectLiteralExpression(choices)) continue;
        const lines: string[] = [];
        for (const prop of choices.properties) {
          if (!ts.isPropertyAssignment(prop) || !ts.isObjectLiteralExpression(prop.initializer)) continue;
          const key = prop.name.getText();
          const initial = defaults && ts.isObjectLiteralExpression(defaults) && get(defaults, key);
          const names = prop.initializer.properties.map(
            (item) => `\`${item.name?.getText().replaceAll('"', '')}\``,
          );
          lines.push(`- \`${key}\`: ${names.join(', ')}${initial ? ` (기본값: \`${initial.getText()}\`)` : ''}`);
        }
        if (lines.length) variants.set(symbol.name, lines);
      }
    }
  }
  if (!types.length) throw Error(`No types: ${name}`);
  return { values, types, variants };
}
const output = [
  '# UniKit UI 컴포넌트 API',
  '기준은 공유 템플릿(`--shared`)의 `@unikit-bridge/ui@0.7.2`입니다. 기본 Vite·모바일 템플릿은 `0.6.0`을 사용하며 전체 고정 버전은 [패키지 버전과 소스 조사](upstreams.md)에 정리합니다. 각 항목에 가져올 수 있는 값과 공개 타입, 이해에 필요한 내부 타입을 모았습니다. 속성명 뒤에 `?`가 있으면 생략할 수 있습니다. `Omit`은 나열한 속성을 제외하고, `&`는 양쪽 속성을 합칩니다. 선언은 참조용이며 내부 타입과 외부 라이브러리까지 포함한 독립 실행 파일은 아닙니다.',
  '웹과 Expo의 공통 입력 이벤트는 `onChangeText`, 버튼 동작은 `onPress`입니다. `ViewProps`, `TextProps`, `PressableProps`, `TextInputProps`는 마지막 공통 속성 항목을 참고하세요. 실제 적용 예시는 [서비스 실습](service.md)에서 확인할 수 있습니다.',
];
for (const { name, title, description } of catalog) {
  const file = entries.get(name);
  if (!file) throw Error(`Missing module: ${name}`);
  const { values, types, variants } = describe(file, name);
  entries.delete(name);
  const subpath = ['editor', 'chart'].includes(name) ? `/${name}` : '';
  output.push(
    `## ${title}`,
    `${description} [사용 예시 보기](https://ui.ll3.kr/components/${name})`,
    `\`\`\`ts\nimport { ${values.join(', ')} } from "@unikit-bridge/ui${subpath}";\n\`\`\``,
  );
  for (const [key, lines] of variants) {
    if (types.some((type) => type.includes(`typeof ${key}>`))) output.push(`\`${key}\` 선택지`, lines.join('\n'));
  }
  if (name === 'button') output.push('아이콘만 표시할 때는 `accessibilityLabel`을 지정하세요.');
  output.push(`\`\`\`ts\n${types.join('\n\n')}\n\`\`\``);
}
if (entries.size) throw Error(`Missing catalog entries: ${[...entries.keys()]}`);
const common = describe(`${root}/bridge/types.ts`, 'primitives');
output.push(
  '## 공통 속성',
  '기본 렌더러에서 제공하는 속성입니다. 타입을 가져올 때는 `@unikit-bridge/ui/primitives`를 사용하세요.',
  `\`\`\`ts\n${common.types.join('\n\n')}\n\`\`\``,
);
writeFileSync('starter/docs/api.md', output.join('\n\n') + '\n');
