import { ArrowRight, ArrowUpRight, Braces, Layers3, Terminal } from 'lucide-react';
import { repoUrl, type Project } from '../site';

const PROJECT_ICONS = { ui: Layers3, rustra: Terminal, scriptca: Braces };

export function ProjectRow({ project, onStart }: { project: Project; onStart: (project: Project) => void }) {
  const Icon = PROJECT_ICONS[project.id];

  return (
    <li className="product-card" data-product={project.id}>
      <div className="product-card-top">
        <span className="product-mark"><Icon aria-hidden /></span>
        <p className="product-role site-mono">{project.role}</p>
      </div>
      <h3 className="site-display product-name">{project.name}</h3>
      <p className="product-description">{project.body}</p>
      <dl className="product-facts">
        <div><dt>실행 환경</dt><dd>{project.runtime}</dd></div>
        <div><dt>설치 상태</dt><dd>{project.availability}</dd></div>
      </dl>
      <button type="button" className="site-focusable product-start" onClick={() => onStart(project)}>
        <span>{project.name} 설치 가이드</span><ArrowRight className="size-4 shrink-0" aria-hidden />
      </button>
      <div className="product-links">
        <a href={project.docs} className="site-focusable" aria-label={`${project.name} 제품 문서`}>제품 문서 <ArrowUpRight aria-hidden /></a>
        <a href={repoUrl(project.repo)} className="site-focusable" aria-label={`${project.name} GitHub`}>GitHub <ArrowUpRight aria-hidden /></a>
        {project.packages.filter(pkg => pkg.url).map(pkg => (
          <a key={pkg.name} href={pkg.url} className="site-focusable" aria-label={`${pkg.name} ${pkg.registry}`}>{pkg.registry} <ArrowUpRight aria-hidden /></a>
        ))}
      </div>
    </li>
  );
}
