import { useEffect, useRef, useState } from 'react';
import { ArrowDown, ArrowRight, ArrowUpRight, Menu } from 'lucide-react';
import { GITHUB_URL, PROJECTS, SECTIONS, SHELL, type Project } from './site';
import { followSection, navigateToSection } from './navigation';
import { ArchitectureSection } from './components/ArchitectureSection';
import { CommandPaletteTrigger } from './components/CommandPalette';
import { McpSection } from './components/McpSection';
import { ProjectsSection } from './components/ProjectsSection';
import { ProductFlow } from './components/ProductFlow';
import { SetupPlanner, type SetupSelection } from './components/SetupPlanner';
import { ThemeCustomizer, ThemeToggle } from './components/site-theme';
import './landing.css';

function SiteNav() {
  const menu = useRef<HTMLDetailsElement>(null);
  const navigation = SECTIONS.filter(section => section.id !== 'demo');

  return (
    <header className="landing-header">
      <a href="#main-content" className="skip-link site-focusable" onClick={followSection}>본문 바로 가기</a>
      <div className={`${SHELL} flex min-h-16 items-center justify-between gap-3`}>
        <a href="#top" className="site-focusable inline-flex min-h-11 shrink-0 items-center gap-2.5" onClick={followSection}>
          <img src="/favicon.svg" alt="" className="size-8 rounded-lg" />
          <span className="site-display text-xl font-bold tracking-tight">UniKit</span>
        </a>
        <nav aria-label="주요 메뉴" className="hidden items-center gap-6 lg:flex">
          {navigation.filter(section => section.id !== 'setup').map(section => (
            <a key={section.id} href={`#${section.id}`} className="site-focusable nav-link" onClick={followSection}>{section.label}</a>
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
                <a key={section.id} href={`#${section.id}`} className="site-focusable nav-link" onClick={event => followSection(event, () => { if (menu.current) menu.current.open = false; })}>{section.label}</a>
              ))}
              <div className="mobile-nav-theme"><ThemeToggle /></div>
            </nav>
          </details>
          <a href="#setup" className="site-focusable header-cta hidden sm:inline-flex" onClick={followSection}>설치 가이드 <ArrowRight className="size-4" aria-hidden /></a>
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
          <p className="hero-eyebrow site-mono"><span aria-hidden /> UI · Rust · TypeScript</p>
          <h1 className="hero-title" data-section-heading tabIndex={-1}>UI는 공유하고,<br /> <span>코어는 원하는 언어로.</span></h1>
          <p className="hero-description">웹과 React Native에서 같은 UI를 쓰고, Rust나 TypeScript로 만든 코어를 앱에 연결하세요.</p>
          <div className="hero-actions">
            <a href="#projects" onClick={followSection} className="site-focusable hero-primary">내게 맞는 제품 고르기 <ArrowDown className="size-4" aria-hidden /></a>
            <a href="#setup" onClick={followSection} className="site-focusable hero-secondary">설치 가이드 <ArrowRight className="size-4" aria-hidden /></a>
          </div>
        </div>
        <ProductFlow />
      </div>
    </section>
  );
}

function Footer() {
  return (
    <footer className="landing-footer border-t border-border py-6">
      <div className={`${SHELL} flex flex-wrap items-center justify-between gap-4`}>
        <a href="#top" className="site-focusable site-display text-lg font-bold" onClick={followSection}>UniKit</a>
        <nav aria-label="하단 메뉴" className="flex flex-wrap items-center gap-4 text-sm">
          <a href="/llms.txt" className="site-focusable site-mono">llms.txt</a>
          <a href={GITHUB_URL} className="site-focusable inline-flex items-center gap-2">GitHub <ArrowUpRight className="size-4" aria-hidden /></a>
          <ThemeCustomizer />
        </nav>
      </div>
    </footer>
  );
}

export default function App() {
  const [selection, setSelection] = useState<SetupSelection>({ platform: 'web', product: 'ui', mode: 'existing' });
  const [setupRequest, setSetupRequest] = useState(0);

  useEffect(() => {
    if (location.hash) document.getElementById(location.hash.slice(1))?.scrollIntoView({ behavior: 'instant' });
  }, []);

  const start = (project: Project) => {
    setSelection({ ...project.start, product: project.id });
    setSetupRequest(request => request + 1);
    navigateToSection('setup');
  };

  return (
    <div className="landing">
      <SiteNav />
      <main id="main-content" tabIndex={-1}>
        <Hero />
        <ProjectsSection onStart={start} />
        <ArchitectureSection onStart={start} />
        <SetupPlanner key={setupRequest} selection={selection} onChange={setSelection} />
        <McpSection />
      </main>
      <Footer />
    </div>
  );
}
