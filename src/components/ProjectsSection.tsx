import { PROJECTS, SHELL } from '../site';
import { ProjectRow } from './ProjectRow';

export function ProjectsSection() {
  return (
    <section id="projects" className="landing-section product-section">
      <div className={SHELL}>
        <div className="section-intro">
          <h2 className="site-display section-title" data-section-heading tabIndex={-1}>제품 비교</h2>
        </div>
        <div className="product-list">
          <ul aria-label="공유 UI">{PROJECTS.filter(project => project.id === 'ui').map(project => <ProjectRow key={project.id} project={project} />)}</ul>
          <ul id="architecture" aria-label="Rust와 TypeScript 코어 비교" tabIndex={-1} data-section-heading>
            {PROJECTS.filter(project => project.id !== 'ui').map(project => <ProjectRow key={project.id} project={project} />)}
          </ul>
        </div>
      </div>
    </section>
  );
}
