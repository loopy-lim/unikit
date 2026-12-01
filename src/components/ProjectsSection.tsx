import { PROJECTS, SHELL, type Project } from '../site';
import { ProjectRow } from './ProjectRow';

export function ProjectsSection({ onStart }: { onStart: (project: Project) => void }) {
  return (
    <section id="projects" className="landing-section product-section">
      <div className={SHELL}>
        <div className="section-intro">
          <h2 className="section-title" data-section-heading tabIndex={-1}>제품 비교</h2>
        </div>
        <ul className="product-list">
          {PROJECTS.map(project => <ProjectRow key={project.id} project={project} onStart={onStart} />)}
        </ul>
      </div>
    </section>
  );
}
