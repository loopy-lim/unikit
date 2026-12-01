import type { ReactNode } from 'react';
import { SHELL } from '../site';
import './guide-page.css';

export function GuidePage({ title, description, sidebar, children }: { title: string; description?: string; sidebar: ReactNode; children: ReactNode }) {
  return (
    <div className={`${SHELL} guide-page`}>
      <header className="guide-header">
        <h1 className="site-display">{title}</h1>
        {description && <p>{description}</p>}
      </header>
      <div className="guide-layout">
        <div className="guide-sidebar">{sidebar}</div>
        <div className="guide-article">{children}</div>
      </div>
    </div>
  );
}
