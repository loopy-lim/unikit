import { useState } from 'react';
import { ArrowUpRight, RotateCcw } from 'lucide-react';
import {
  Badge,
  Button,
  Input,
  Label,
  Separator,
  Switch,
  ToggleGroup,
  ToggleGroupItem,
  cn,
} from '@unikit-bridge/ui';
import { highlightCode } from '../highlight';

const UI_CODE = `import { Button, Input, Switch } from "@unikit-bridge/ui";`;
const RUSTRA_CODE = `import { addNumbers } from "./generated/node.js";
const { value } = await addNumbers({ a, b });`;
const SCRIPTCA_WASM_CODE = `import { createClient } from "@unikit-bridge/scriptca-client";
const client = await createClient(); // WebAssembly (.wasm)
const value = client.add(20, 22);`;
const SCRIPTCA_NATIVE_CODE = `import { createClient } from "@unikit-bridge/scriptca-client";
const client = await createClient(); // Native (.so / .dylib)
const value = client.add(20, 22);`;

export function UiDemoTab() {
  const [docTitle, setDocTitle] = useState('UniKit Markdown');
  const [formats, setFormats] = useState<string[]>(['bold']);
  const [showTitle, setShowTitle] = useState(true);

  return (
    <div className="flex flex-col gap-4">
      <div className="flex flex-col gap-3">
        <div className="flex flex-col gap-1.5">
          <Label className="text-xs text-muted-foreground">문서 제목 (Input)</Label>
          <Input
            value={docTitle}
            onChangeText={setDocTitle}
            placeholder="제목을 입력하세요"
            aria-label="문서 제목"
          />
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-col gap-1.5">
            <Label className="text-xs text-muted-foreground">서식 도구 (ToggleGroup)</Label>
            <ToggleGroup
              type="multiple"
              variant="outline"
              size="sm"
              value={formats}
              onValueChange={setFormats}
            >
              <ToggleGroupItem value="bold" aria-label="굵게">
                B
              </ToggleGroupItem>
              <ToggleGroupItem value="italic" aria-label="기울임">
                I
              </ToggleGroupItem>
              <ToggleGroupItem value="code" aria-label="코드">
                &lt;/&gt;
              </ToggleGroupItem>
            </ToggleGroup>
          </div>

          <div className="flex items-center gap-2.5 pt-4">
            <Switch
              checked={showTitle}
              onCheckedChange={setShowTitle}
              accessibilityLabel="제목 표시"
            />
            <span className="text-sm text-foreground">제목 표시</span>
          </div>
        </div>

        <Separator />

        <div className="flex flex-wrap items-center justify-between gap-3">
          {showTitle ? (
            <output className={cn('min-w-0 flex-1 break-all', formats.includes('bold') && 'font-bold', formats.includes('italic') && 'italic', formats.includes('code') && 'site-mono text-primary')}>
              {docTitle || '제목 없음'}
            </output>
          ) : <Badge variant="secondary">제목 숨김</Badge>}
          <Button size="sm" onPress={() => {
            setDocTitle('UniKit Markdown');
            setFormats(['bold']);
            setShowTitle(true);
          }}>
            <span className="flex items-center gap-1.5"><RotateCcw size={14} aria-hidden /> 초기화</span>
          </Button>
        </div>
      </div>

      <pre className="workbench-code site-mono ink-code">
        <code>{highlightCode(UI_CODE, 'tsx')}</code>
      </pre>
    </div>
  );
}

function parseI64(value: string) {
  if (!/^-?\d{1,19}$/.test(value)) return null;
  const n = BigInt(value);
  return BigInt.asIntN(64, n) === n ? n : null;
}

export function RustraDemoTab() {
  const [rustA, setRustA] = useState('42');
  const [rustB, setRustB] = useState('58');
  const a = parseI64(rustA);
  const b = parseI64(rustB);
  const sum = a === null || b === null ? null : a + b;

  return (
    <div className="flex flex-col gap-4">
      <div className="grid grid-cols-2 gap-3">
        <div className="flex flex-col gap-1.5">
          <Label className="site-mono text-xs text-muted-foreground">a: i64</Label>
          <Input
            value={rustA}
            onChangeText={setRustA}
            inputMode="numeric"
            aria-label="rustra 입력 a"
            className="site-mono"
          />
        </div>
        <div className="flex flex-col gap-1.5">
          <Label className="site-mono text-xs text-muted-foreground">b: i64</Label>
          <Input
            value={rustB}
            onChangeText={setRustB}
            inputMode="numeric"
            aria-label="rustra 입력 b"
            className="site-mono"
          />
        </div>
      </div>

      <output className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-border bg-muted/40 px-3.5 py-2.5 text-sm">
        {sum === null ? '두 입력란에 i64 범위의 정수를 입력하세요.' : BigInt.asIntN(64, sum) !== sum ? '합계가 i64 범위를 벗어납니다.' : (
          <>
            <span className="site-mono break-all text-xs text-muted-foreground">addNumbers({`{ a: ${a}, b: ${b} }`})</span>
            <span className="site-mono text-base font-bold text-foreground">= {String(sum)}</span>
          </>
        )}
      </output>

      <div className="flex flex-wrap items-center gap-1.5">
        <Badge variant="secondary">Node · Bun</Badge>
        <Badge variant="secondary">Expo APK</Badge>
        <Badge variant="secondary">Tauri Desktop</Badge>
        <a
          href="https://github.com/loopy-lim/unikit-bridge/tree/main/examples/calculator"
          className="site-focusable ml-auto inline-flex items-center gap-1 text-xs font-medium text-primary hover:underline"
        >
          실제 Rust 예제 <ArrowUpRight className="size-3.5" aria-hidden />
        </a>
      </div>

      <pre className="workbench-code site-mono ink-code">
        <code>{highlightCode(RUSTRA_CODE, 'ts')}</code>
      </pre>
    </div>
  );
}

export function ScriptcaDemoTab() {
  const [scriptTarget, setScriptTarget] = useState<'wasm' | 'native'>('wasm');

  return (
    <div className="flex flex-col gap-4">
      <div className="flex flex-col gap-1.5">
        <Label className="text-xs text-muted-foreground">컴파일 타깃 선택</Label>
        <ToggleGroup
          type="single"
          variant="outline"
          value={scriptTarget}
          onValueChange={val => {
            if (val === 'wasm' || val === 'native') setScriptTarget(val);
          }}
          className="web:w-full"
        >
          <ToggleGroupItem value="wasm" className="flex-1">
            WebAssembly
          </ToggleGroupItem>
          <ToggleGroupItem value="native" className="flex-1">
            Native
          </ToggleGroupItem>
        </ToggleGroup>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-border bg-muted/40 px-3.5 py-2.5">
        <span className="text-xs text-muted-foreground">
          {scriptTarget === 'wasm'
            ? '브라우저에서 서버 왕복 없이 WASM 모듈 실행'
            : 'Node.js · Bun · React Native · Tauri 네이티브 라이브러리 링크'}
        </span>
        <Badge variant="outline" className="site-mono">
          {scriptTarget === 'wasm' ? '.wasm' : '.so / .dylib'}
        </Badge>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-2">
        <span className="site-mono text-xs text-muted-foreground">client.add(20, 22) → 42</span>
        <a
          href="https://scriptca.ll3.kr/#demo"
          className="site-focusable inline-flex items-center gap-1 text-xs font-medium text-primary hover:underline"
        >
          WASM 라이브 데모 <ArrowUpRight className="size-3.5" aria-hidden />
        </a>
      </div>

      <pre className="workbench-code site-mono ink-code">
        <code>
          {highlightCode(
            scriptTarget === 'wasm' ? SCRIPTCA_WASM_CODE : SCRIPTCA_NATIVE_CODE,
            'ts',
          )}
        </code>
      </pre>
    </div>
  );
}
