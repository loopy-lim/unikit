import { useId, useRef, useState, type KeyboardEvent } from 'react';
import { Check } from 'lucide-react';
import { Button } from '@unikit-bridge/ui';
import { PROJECTS } from '../site';
import { highlightCode } from '../highlight';
import type { ProductId } from '../../packages/mcp/src/scenarios';
import './product-flow.css';

const DEMOS = {
  ui: { title: '웹과 React Native의 저장 버튼', file: 'SaveButton.tsx', lang: 'tsx', code: 'import { Button } from\n  "@unikit-bridge/ui";\n\nconst save = <Button>저장</Button>;' },
  rustra: { title: '생성된 클라이언트로 Rust 함수 호출', file: 'src/main.ts', lang: 'ts', code: 'import { addNumbers } from "./generated/node.js";\n\nconst { value } = await addNumbers({ a, b });' },
  scriptca: { title: '컴파일한 코어의 덧셈 함수 호출', file: 'src/main.ts', lang: 'ts', code: 'import { createClient } from\n  "@unikit-bridge/scriptca-client";\nconst client = await createClient();\nconst value = client.add(a, b);\nclient.dispose();' },
};

function SavePreview({ native = false }: { native?: boolean }) {
  const [saved, setSaved] = useState(false);
  return (
    <div className="device-preview">
      <p>{native ? 'React Native 미리보기' : '웹'}</p>
      <Button className="demo-save site-focusable" accessibilityLabel={native ? '모바일 미리보기 저장' : '웹 미리보기 저장'} onPress={() => setSaved(true)}>
        {saved && <Check className="demo-check size-4" aria-hidden />}<span>{saved ? '저장됨' : '저장'}</span>
      </Button>
      <span className="sr-only" role="status">{saved ? '미리보기에서 저장했습니다.' : ''}</span>
    </div>
  );
}

function CorePreview({ product }: { product: 'rustra' | 'scriptca' }) {
  const [result, setResult] = useState<number>(42);
  const example = product === 'scriptca' ? 'https://scriptca.ll3.kr/#demo' : 'https://github.com/loopy-lim/unikit-bridge/tree/main/examples/calculator';
  return (
    <div className="core-preview">
      <div className="core-controls">
        <form onSubmit={event => {
          event.preventDefault();
          const data = new FormData(event.currentTarget);
          setResult(Number(data.get('a')) + Number(data.get('b')));
        }}>
          <label><span>a</span><input type="number" name="a" required defaultValue={20} min={-9999} max={9999} /></label>
          <label><span>b</span><input type="number" name="b" required defaultValue={22} min={-9999} max={9999} /></label>
          <button type="submit" className="site-focusable">합계 계산</button>
        </form>
        <div className="core-output"><span>반환값</span><output aria-label="코어 호출 예시 결과"><span key={result} className="core-value">{result}</span></output></div>
      </div>
      <p>이 예제는 JavaScript로 계산합니다. <a className="site-focusable" href={example}>실제 코어 예제</a></p>
    </div>
  );
}

export function ProductFlow() {
  const [selection, setSelection] = useState<number | null>(null);
  const active = selection ?? 0;
  const tabs = useRef<HTMLDivElement>(null);
  const id = useId();
  const product: ProductId = PROJECTS[active].id;

  const onKeyDown = (event: KeyboardEvent<HTMLButtonElement>, index: number) => {
    const last = PROJECTS.length - 1;
    let next: number;
    switch (event.key) {
      case 'ArrowRight': next = index === last ? 0 : index + 1; break;
      case 'ArrowLeft': next = index === 0 ? last : index - 1; break;
      case 'Home': next = 0; break;
      case 'End': next = last; break;
      default: return;
    }
    event.preventDefault();
    if (next !== active) setSelection(next);
    tabs.current?.querySelectorAll<HTMLButtonElement>('[role="tab"]')[next]?.focus();
  };

  return (
    <section id="demo" className="demo-stage" aria-labelledby={`${id}-heading`}>
      <div className="demo-index">
        <h2 id={`${id}-heading`} className="demo-heading" data-section-heading tabIndex={-1}>제품 예제</h2>
        <div ref={tabs} className="demo-tabs" role="tablist" aria-label="제품 데모 선택">
          {PROJECTS.map((project, index) => (
            <button key={project.id} id={`${id}-${project.id}-tab`} className="site-focusable" type="button" role="tab"
              tabIndex={active === index ? 0 : -1} aria-selected={active === index} aria-controls={`${id}-${project.id}-panel`}
              onClick={() => { if (index !== active) setSelection(index); }} onKeyDown={event => onKeyDown(event, index)}>{project.name}</button>
          ))}
        </div>
      </div>
      <div className="demo-panels">
        {PROJECTS.map(project => {
          const demo = DEMOS[project.id];
          const selected = product === project.id;
          return (
            <div key={project.id} id={`${id}-${project.id}-panel`} role="tabpanel" aria-labelledby={`${id}-${project.id}-tab`}
              inert={!selected} data-enter={selected && selection !== null} tabIndex={selected ? 0 : -1} className="site-focusable demo-panel">
              <div className="demo-editor ink-code">
                <h3>{demo.title}</h3>
                <p className="site-mono">{demo.file}</p>
                <pre className="site-mono"><code>{highlightCode(demo.code, demo.lang)}</code></pre>
              </div>
              {project.id === 'ui' ? <div className="device-grid"><SavePreview /><SavePreview native /></div> : <CorePreview product={project.id} />}
            </div>
          );
        })}
      </div>
    </section>
  );
}
