import { PROJECTS, SHELL, type Project } from '../site';

export function ArchitectureSection({ onStart }: { onStart: (project: Project) => void }) {
  const cores = PROJECTS.filter(project => project.id !== 'ui');

  return (
    <section id="architecture" className="landing-section comparison-section">
      <div className={`${SHELL} comparison-layout`}>
        <div className="section-intro">
          <h2 className="section-title" data-section-heading tabIndex={-1}>Rust와 TypeScript 코어</h2>
          <p>기존 Rust 코어에는 rustra를 쓰세요. 브라우저에서 코어가 직접 실행돼야 한다면 scriptca로 TypeScript를 WebAssembly로 빌드하세요.</p>
        </div>
        <div className="comparison-choices">
          {cores.map(project => (
            <article key={project.id} className="comparison-choice">
              <div><h3 className="site-display">{project.name}</h3><p>{project.input}</p></div>
              <button type="button" className="site-focusable product-start" onClick={() => onStart(project)} aria-label={`${project.name} 설치 가이드`}>설치 가이드</button>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
