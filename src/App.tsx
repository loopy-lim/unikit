import { useEffect, useRef } from 'react';
import { ArrowUpRight, Menu } from 'lucide-react';
import { GITHUB_URL, SECTIONS, SHELL } from './site';
import { followSection, useNavigationHref } from './navigation';
import { ArchitectureSection } from './components/ArchitectureSection';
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
          <img src="/favicon.svg" alt="" className="size-8 rounded-lg" />
          <span className="site-display text-xl font-bold tracking-tight">UniKit</span>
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
          <h1 className="hero-title" data-section-heading tabIndex={-1}>웹과 모바일에 같은 React UI</h1>
          <div className="hero-description">
            <p>UniKit UI로 웹과 <span className="whitespace-nowrap">React Native</span>에서 같은 컴포넌트를 쓰세요.</p>
            <p>Rust 코어는 <strong>rustra</strong>로, <span className="whitespace-nowrap">TypeScript 코어는</span> <strong>scriptca</strong>로 앱에 연결합니다.</p>
          </div>
          <div className="hero-actions">
            <a href="/setup" className="site-focusable hero-primary">설치 가이드</a>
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
        <a href="/" className="site-focusable site-display text-lg font-bold">UniKit</a>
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
        document.getElementById(location.hash.slice(1))?.scrollIntoView({ behavior: 'instant' });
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
          <ArchitectureSection />
        </>}
      </main>
      <Footer />
    </div>
  );
}
