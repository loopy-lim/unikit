import { useEffect, useRef } from 'react';
import { ArrowRight, ArrowUpRight, Menu } from 'lucide-react';
import { GITHUB_URL, SECTIONS, SHELL } from './site';
import { followSection, useNavigationHref } from './navigation';
import { guideHref } from './guide-links';
import { CommandPaletteTrigger } from './components/CommandPalette';
import { McpSection } from './components/McpSection';
import { ProjectsSection } from './components/ProjectsSection';
import { ProductFlow } from './components/ProductFlow';
import { SetupPlanner } from './components/SetupPlanner';
import { ThemeCustomizer, ThemeToggle } from './components/site-theme';
import './landing.css';

function SiteNav({ path }: { path: string }) {
  const href = useNavigationHref();
  const menu = useRef<HTMLDetailsElement>(null);
  const navigation = SECTIONS.filter(section => section.id !== 'demo');

  return (
    <header className="landing-header">
      <a href="#main-content" className="skip-link site-focusable" onClick={followSection}>본문 바로 가기</a>
      <div className={`${SHELL} flex min-h-16 items-center justify-between gap-3`}>
        <a href="/" aria-label="UniKit 홈" className="site-focusable inline-flex min-h-11 shrink-0 items-center gap-2.5">
          <span className="site-display text-2xl font-extrabold tracking-tight">UniKit</span>
        </a>
        <nav aria-label="주요 메뉴" className="hidden items-center gap-6 lg:flex">
          {navigation.filter(section => section.id !== 'setup').map(section => (
            <a key={section.id} href={href(section.href)} aria-current={section.href === path ? 'page' : undefined} className="site-focusable nav-link" onClick={followSection}>{section.label}</a>
          ))}
        </nav>
        <div className="flex items-center gap-2">
          <CommandPaletteTrigger />
          <div className="hidden sm:flex"><ThemeToggle /></div>
          <details ref={menu} className="mobile-nav lg:hidden" onKeyDown={event => {
            if (event.key === 'Escape' && menu.current?.open) {
              menu.current.open = false;
              menu.current.querySelector('summary')?.focus();
            }
          }}>
            <summary className="site-focusable"><Menu className="size-4" aria-hidden />메뉴</summary>
            <nav aria-label="모바일 메뉴" className="mobile-nav-panel">
              {navigation.map(section => (
                <a key={section.id} href={href(section.href)} aria-current={section.href === path ? 'page' : undefined} className="site-focusable nav-link" onClick={event => followSection(event, () => { if (menu.current) menu.current.open = false; })}>{section.label}</a>
              ))}
              <div className="mobile-nav-theme"><ThemeToggle /></div>
            </nav>
          </details>
          <a href={href('/setup')} aria-current={path === '/setup' ? 'page' : undefined} className="site-focusable header-cta hidden sm:inline-flex">설치 가이드</a>
        </div>
      </div>
    </header>
  );
}

function Hero() {
  return (
    <section id="top" className="landing-hero">
      <div className={`${SHELL} hero-grid`}>
        <div className="hero-content">
          <h1 className="site-display hero-title" data-section-heading tabIndex={-1}>웹과 모바일, 하나의 <span className="whitespace-nowrap">React UI</span></h1>
          <p className="hero-description">컴포넌트와 테마는 UniKit UI로 공유하고, Rust나 TypeScript로 작성한 코어는 앱에 연결하세요.</p>
          <div className="hero-actions">
            <a href={guideHref('setup', { product: 'ui', platform: 'expo-tauri', mode: 'new' })} className="site-focusable hero-primary">Expo + Tauri 함께 보기 <ArrowRight size={17} aria-hidden /></a>
            <a href="#projects" onClick={followSection} className="site-focusable hero-secondary">제품 비교</a>
          </div>
        </div>
        <ProductFlow />
      </div>
    </section>
  );
}

function Footer() {
  const href = useNavigationHref();
  return (
    <footer className="landing-footer border-t border-border py-6">
      <div className={`${SHELL} flex flex-wrap items-center justify-between gap-4`}>
        <a href="/" className="site-focusable site-display text-lg font-extrabold">UniKit</a>
        <nav aria-label="하단 메뉴" className="flex flex-wrap items-center gap-4 text-sm">
          <a href={href('/setup')} className="site-focusable">설치 가이드</a>
          <a href={href('/mcp')} className="site-focusable">MCP 연결</a>
          <a href="/llms.txt" className="site-focusable site-mono">llms.txt</a>
          <a href={GITHUB_URL} className="site-focusable inline-flex items-center gap-2">GitHub <ArrowUpRight className="size-4" aria-hidden /></a>
          <ThemeCustomizer />
        </nav>
      </div>
    </footer>
  );
}

export default function App() {
  const path = location.pathname.replace(/(?:\.html|\/)$/, '') || '/';

  useEffect(() => {
    function followHash() {
      if (path === '/' && (location.hash === '#setup' || location.hash === '#mcp')) {
        location.replace(`/${location.hash.slice(1)}${location.search}`);
      } else if (location.hash) {
        const target = document.getElementById(location.hash.slice(1));
        if (target?.hasAttribute('data-section-heading')) target.focus({ preventScroll: true });
        target?.scrollIntoView({ behavior: 'instant' });
      }
    }
    followHash();
    window.addEventListener('hashchange', followHash);
    return () => window.removeEventListener('hashchange', followHash);
  }, [path]);

  return (
    <div className="landing">
      <SiteNav path={path} />
      <main id="main-content" tabIndex={-1}>
        {path === '/setup' ? <SetupPlanner /> : path === '/mcp' ? <McpSection /> : <>
          <Hero />
          <ProjectsSection />
        </>}
      </main>
      <Footer />
    </div>
  );
}
