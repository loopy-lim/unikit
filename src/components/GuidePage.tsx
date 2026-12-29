import type { ReactNode } from 'react';
import { SHELL } from '../site';
import { useNavigationHref } from '../navigation';
import './guide-page.css';

export function GuideLinks() {
  const href = useNavigationHref();
  const path = location.pathname.replace(/(?:\.html|\/)$/, '');
  return (
    <nav className="guide-links" aria-label="설치 방법">
      <a className="site-focusable" href={href('/setup')} aria-current={path === '/setup' ? 'page' : undefined}>제품별 설치</a>
      <a className="site-focusable" href="/engine" aria-current={path === '/engine' ? 'page' : undefined}>Engine 설치</a>
      <a className="site-focusable" href={href('/mcp')} aria-current={path === '/mcp' ? 'page' : undefined}>MCP 연결</a>
    </nav>
  );
}

export function GuidePage({ title, description, sidebar, children }: { title: string; description?: string; sidebar: ReactNode; children: ReactNode }) {
  return (
    <div className="guide-page">
      <header className="guide-header">
        <div className={`${SHELL} guide-heading`}>
          <div>
            <h1>{title}</h1>
            {description && <p>{description}</p>}
          </div>
          <GuideLinks />
        </div>
      </header>
      <div className={`${SHELL} guide-layout`}>
        <div className="guide-sidebar">{sidebar}</div>
        <div className="guide-article">{children}</div>
      </div>
    </div>
  );
}
