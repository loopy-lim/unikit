import type { ReactNode } from 'react';
import { ChevronRight } from 'lucide-react';
import { SHELL } from '../site';
import './guide-page.css';

export function GuidePage({ title, description, sidebar, children }: { title: string; description: string; sidebar: ReactNode; children: ReactNode }) {
  return (
    <div className={`${SHELL} guide-page`}>
      <header className="guide-header">
        <nav aria-label="현재 위치"><a href="/" className="site-focusable">홈</a><ChevronRight size={14} aria-hidden /><span aria-current="page">{title}</span></nav>
        <h1>{title}</h1>
        <p>{description}</p>
      </header>
      <div className="guide-layout">
        <div className="guide-sidebar">{sidebar}</div>
        <div className="guide-article">{children}</div>
      </div>
    </div>
  );
}
