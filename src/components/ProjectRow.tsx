import { ArrowRight } from 'lucide-react';
import { guideHref } from '../guide-links';
import { repoUrl, type Project } from '../site';

export function ProjectRow({ project }: { project: Project }) {
  return (
    <li className="product-row">
      <div>
        <h3 className="site-display product-name">{project.name}</h3>
        <p className="product-role">{project.role}</p>
      </div>
      <div>
        <p className="product-description">{project.tagline}</p>
        <dl className="product-facts">
          <div><dt>실행 환경</dt><dd>{project.runtime}</dd></div>
          <div><dt>설치 상태</dt><dd>{project.availability}</dd></div>
        </dl>
      </div>
      <div className="product-actions">
        <a href={guideHref('setup', { product: project.id, ...project.start })} className="site-focusable product-start" aria-label={`${project.name} 설치 가이드`}>설치 가이드 <ArrowRight size={16} aria-hidden /></a>
        <div className="product-links">
          <a href={project.docs} className="site-focusable" aria-label={`${project.name} 제품 문서`}>문서</a>
          <a href={repoUrl(project.repo)} className="site-focusable" aria-label={`${project.name} GitHub`}>GitHub</a>
          {project.packages.filter(pkg => pkg.url).map(pkg => (
            <a key={pkg.name} href={pkg.url} className="site-focusable" aria-label={`${pkg.name} ${pkg.registry}`}>{pkg.registry}</a>
          ))}
        </div>
      </div>
    </li>
  );
}
