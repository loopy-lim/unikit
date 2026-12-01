import { useId, useRef, useState, type KeyboardEvent } from 'react';
import { ArrowUpRight, Check, Code2, Monitor, Play, Smartphone } from 'lucide-react';
import { Button } from '@unikit-bridge/ui';
import { PROJECTS } from '../site';
import { highlightCode } from '../highlight';
import type { ProductId } from '../../packages/mcp/src/scenarios';
import './product-flow.css';

const DEMO_CODE = {
  ui: { file: 'SaveButton.tsx', lang: 'tsx', code: 'import { Button } from "@unikit-bridge/ui";\n\nexport const SaveButton = () => <Button>저장</Button>;' },
  rustra: { file: 'src/main.ts', lang: 'ts', code: 'import { addNumbers } from "./generated/node.js";\n\nconst { value } = await addNumbers({ a, b });' },
  scriptca: { file: 'src/main.ts', lang: 'ts', code: 'import { createClient } from "@unikit-bridge/scriptca-client";\n\nconst client = await createClient();\nconst value = client.add(a, b);\nclient.dispose();' },
};

function SavePreview({ native = false }: { native?: boolean }) {
  const [saved, setSaved] = useState(false);
  const Icon = native ? Smartphone : Monitor;
  return (
    <div className="device-preview">
      <p className="device-label"><Icon className="size-4" aria-hidden />{native ? 'React Native UI' : '웹 UI'}</p>
      <div className="device-content">
        <span className="device-caption">{native ? '웹 미리보기' : '실제 컴포넌트'}</span>
        <Button className="demo-save" accessibilityLabel={native ? '모바일 미리보기 저장' : '웹 미리보기 저장'} onPress={() => setSaved(true)}>
          {saved && <Check className="size-4" aria-hidden />}<span className="demo-save-label">{saved ? '저장됨' : '저장'}</span>
        </Button>
        <span className="sr-only" role="status">{saved ? '미리보기에서 저장했습니다.' : ''}</span>
      </div>
    </div>
  );
}

function CorePreview({ product }: { product: 'rustra' | 'scriptca' }) {
  const [result, setResult] = useState<number>(42);
  const project = PROJECTS.find(item => item.id === product);
  return (
    <div className="core-preview">
      <form onSubmit={event => {
        event.preventDefault();
        const data = new FormData(event.currentTarget);
        setResult(Number(data.get('a')) + Number(data.get('b')));
      }}>
        <label><span>a</span><input type="number" name="a" required defaultValue={20} min={-9999} max={9999} /></label>
        <label><span>b</span><input type="number" name="b" required defaultValue={22} min={-9999} max={9999} /></label>
        <button type="submit" className="site-focusable"><Play className="size-3.5" aria-hidden />호출 예시 실행</button>
      </form>
      <div className="core-output"><span className="site-mono">반환값</span><output aria-label="코어 호출 예시 결과">{result}</output></div>
      <p>브라우저에서 계산을 흉내 낸 예시입니다. <a className="site-focusable" href={project?.site}>실제 제품 예제 <ArrowUpRight className="size-3.5" aria-hidden /></a></p>
    </div>
  );
}

export function ProductFlow() {
  const [active, setActive] = useState(0);
  const tabs = useRef<HTMLDivElement>(null);
  const id = useId();
  const product: ProductId = PROJECTS[active].id;
  const snippet = DEMO_CODE[product];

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
    setActive(next);
    tabs.current?.querySelectorAll<HTMLButtonElement>('[role="tab"]')[next]?.focus();
  };

  return (
    <section id="demo" className="demo-stage" aria-labelledby={`${id}-heading`}>
      <div className="demo-header">
        <h2 id={`${id}-heading`} data-section-heading tabIndex={-1}><Code2 className="size-4" aria-hidden /> 제품 데모</h2>
        <span className="demo-header-note site-mono">코드와 실행 결과</span>
      </div>
      <div ref={tabs} className="demo-tabs" role="tablist" aria-label="제품 데모 선택">
        {PROJECTS.map((project, index) => (
          <button key={project.id} id={`${id}-${project.id}-tab`} className="site-focusable" type="button" role="tab"
            tabIndex={active === index ? 0 : -1} aria-selected={active === index} aria-controls={`${id}-${project.id}-panel`}
            onClick={() => setActive(index)} onKeyDown={event => onKeyDown(event, index)}>{project.name}</button>
        ))}
      </div>
      {PROJECTS.map(project => (
        <div key={project.id} id={`${id}-${project.id}-panel`} role="tabpanel" aria-labelledby={`${id}-${project.id}-tab`} hidden={product !== project.id} tabIndex={0} className="site-focusable demo-panel">
          {product === project.id && <>
            <div className="demo-editor"><p className="site-mono">{snippet.file}</p><pre className="site-mono"><code>{highlightCode(snippet.code, snippet.lang)}</code></pre></div>
            {product === 'ui' ? <div className="device-grid"><SavePreview /><SavePreview native /></div> : <CorePreview product={product} />}
          </>}
        </div>
      ))}
    </section>
  );
}
