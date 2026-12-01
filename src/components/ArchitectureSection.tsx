import { ArrowRight } from 'lucide-react';
import { PROJECTS, SHELL, type Project } from '../site';

export function ArchitectureSection({ onStart }: { onStart: (project: Project) => void }) {
  const cores = PROJECTS.filter(project => project.id !== 'ui');

  return (
    <section id="architecture" className="landing-section comparison-section">
      <div className={`${SHELL} comparison-layout`}>
        <div className="section-intro">
          <p className="section-kicker site-mono">02 / 코어 비교</p>
          <h2 className="section-title" data-section-heading tabIndex={-1}>코어는 어디서 실행하나요?</h2>
          <p>이미 Rust 코드가 있다면 rustra를 고르세요. 브라우저 안에서 코어를 실행해야 한다면 scriptca의 WebAssembly 경로가 맞습니다.</p>
        </div>
        <div className="comparison-choices">
          {cores.map(project => (
            <article key={project.id} className="comparison-choice" data-product={project.id}>
              <div><p className="site-mono">{project.input}</p><h3 className="site-display">{project.name}</h3></div>
              <div><p>{project.tagline}</p><p className="comparison-runtime">{project.runtime}</p></div>
              <button type="button" className="site-focusable" onClick={() => onStart(project)} aria-label={`${project.name} 플랜 열기`}>플랜 열기 <ArrowRight className="size-4 shrink-0" aria-hidden /></button>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
