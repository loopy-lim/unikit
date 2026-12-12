import type { ReactNode } from 'react';
import { SHELL } from '../site';
import './guide-page.css';

export function GuidePage({ title, description, sidebar, children }: { title: string; description?: string; sidebar: ReactNode; children: ReactNode }) {
  return (
    <div className="guide-page">
      <header className="guide-header">
        <div className={`${SHELL} guide-heading`}>
          <h1 className="site-display">{title}</h1>
          {description && <p>{description}</p>}
        </div>
      </header>
      <div className={`${SHELL} guide-layout`}>
        <div className="guide-sidebar">{sidebar}</div>
        <div className="guide-article">{children}</div>
      </div>
    </div>
  );
}
