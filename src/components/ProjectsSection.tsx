import { PROJECTS, SHELL, type Project } from '../site';
import { ProjectRow } from './ProjectRow';

export function ProjectsSection({ onStart }: { onStart: (project: Project) => void }) {
  return (
    <section id="projects" className="landing-section product-section">
      <div className={SHELL}>
        <div className="section-intro">
          <p className="section-kicker site-mono">01 / 제품</p>
          <h2 className="section-title" data-section-heading tabIndex={-1}>필요한 것만 골라 쓰세요.</h2>
          <p>화면을 공유하려면 UniKit UI를, 여러 앱에서 로직을 재사용하려면 코어에 맞는 도구를 고르세요. 세 제품은 각각 시작할 수 있습니다.</p>
        </div>
        <ul className="product-grid">
          {PROJECTS.map(project => <ProjectRow key={project.id} project={project} onStart={onStart} />)}
        </ul>
      </div>
    </section>
  );
}
