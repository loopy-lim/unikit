import { lazy, Suspense, useEffect, useRef, useState } from 'react';
import { ArrowRight, ArrowUpRight, CirclePlay, Menu, MousePointerClick, Terminal } from 'lucide-react';
import { buttonVariants, cn } from '@unikit-bridge/ui';
import { DeviceArt } from './components/DeviceArt';
import { GITHUB_URL, SECTIONS, SHELL } from './site';
import { followSection, useNavigationHref } from './navigation';
import { CommandPaletteTrigger } from './components/CommandPalette';
import { McpSection } from './components/McpSection';
import { ProjectsSection } from './components/ProjectsSection';
import { SetupPlanner } from './components/SetupPlanner';
import { ProofSection, QuickstartSection } from './components/ShowcaseSections';
import { demoColors, initialTitle, SharedDemo } from './components/SharedDemo';
import { ThemeCustomizer, ThemeToggle } from './components/site-theme';
import './landing.css';
import './spectrum.css';
import './playground.css';

const DocsPage = lazy(() => import('./components/DocsPage'));

function SiteNav({ path }: { path: string }) {
  const href = useNavigationHref();
  const menu = useRef<HTMLDetailsElement>(null);
  const desktopLinks = SECTIONS.filter(section => section.id !== 'mcp');

  return (
    <header className="landing-header sticky top-0 z-20 border-b backdrop-blur-sm">
      <a href="#main-content" className="skip-link site-focusable" onClick={followSection}>
        본문 바로 가기
      </a>
      <div className={`${SHELL} flex h-18 items-center justify-between gap-3`}>
        <a href="/" aria-label="UniKit 홈" className="site-brand site-focusable inline-flex items-center gap-2.5">
          <img src="/favicon.svg" alt="" width={30} height={30} />
          <span className="site-display text-2xl font-extrabold tracking-tight">UniKit</span>
        </a>

        <nav aria-label="주요 메뉴" className="hidden items-center gap-6 lg:flex xl:gap-8">
          {desktopLinks.map(section => (
            <a
              key={section.id}
              href={href(section.href)}
              aria-current={section.href === path ? 'page' : undefined}
              className="site-focusable nav-link"
              onClick={followSection}
            >
              {section.label}
            </a>
          ))}
        </nav>

        <div className="flex items-center gap-1.5">
          <CommandPaletteTrigger />
          <ThemeToggle />
          <details
            ref={menu}
            className="mobile-nav lg:hidden"
            onKeyDown={event => {
              if (event.key === 'Escape' && menu.current?.open) {
                menu.current.open = false;
                menu.current.querySelector('summary')?.focus();
              }
            }}
          >
            <summary className="site-focusable">
              <Menu className="size-4" aria-hidden />
              <span className="max-[380px]:sr-only">메뉴</span>
            </summary>
            <nav aria-label="모바일 메뉴" className="mobile-nav-panel">
              {SECTIONS.map(section => (
                <a
                  key={section.id}
                  href={href(section.href)}
                  aria-current={section.href === path ? 'page' : undefined}
                  className="site-focusable nav-link"
                  onClick={event =>
                    followSection(event, () => {
                      if (menu.current) menu.current.open = false;
                    })
                  }
                >
                  {section.label}
                </a>
              ))}
              <div className="mobile-nav-theme flex items-center gap-2">
                <ThemeCustomizer />
              </div>
            </nav>
          </details>
          <a href={GITHUB_URL} className="nav-source site-focusable hidden items-center gap-2 sm:inline-flex">
            GitHub <ArrowUpRight size={16} aria-hidden />
          </a>
        </div>
      </div>
    </header>
  );
}

function Home() {
  const [color, setColor] = useState(demoColors[0]);
  const [title, setTitle] = useState(initialTitle);
  function cycleColor() {
    setColor(current => demoColors[(demoColors.indexOf(current) + 1) % demoColors.length]);
  }

  return (
    <>
      <section id="top" className={`${SHELL} launch`}>
        <div className="launch-copy">
          <a className="launch-source site-mono site-focusable" href={GITHUB_URL}>
            <Terminal size={18} strokeWidth={2.5} aria-hidden /> UniKit Starter <span>React · Expo · Tauri</span>
          </a>
          <h1 data-section-heading tabIndex={-1}>웹에서 시작해,<br /><em>어디까지든.</em></h1>
          <p>React로 웹 앱을 만들고, 같은 화면과 로직으로 <br />모바일과 데스크톱까지 확장하세요.</p>
          <div className="launch-actions">
            <a href="/#quickstart" onClick={followSection} className={cn(buttonVariants({ size: 'lg' }), 'site-focusable launch-start')}>
              시작하기 <ArrowRight size={18} aria-hidden />
            </a>
            <a href="/#demo" onClick={followSection} className={cn(buttonVariants({ size: 'lg', variant: 'outline' }), 'site-focusable launch-demo')}>
              <CirclePlay size={18} aria-hidden /> 라이브 데모
            </a>
          </div>
        </div>
        <button type="button" className="launch-art play-art site-focusable" onClick={cycleColor}
          aria-label={`세 화면의 색상 바꾸기 (현재 ${color.name})`}>
          <DeviceArt hue={color.hue} />
          <span className="art-hint" aria-hidden><MousePointerClick />세 화면의 색상 바꾸기</span>
        </button>
      </section>
      <SharedDemo color={color} onColorChange={setColor} title={title} onTitleChange={setTitle} />
      <QuickstartSection title={title} color={color.value} />
      <ProofSection />
      <ProjectsSection />
    </>
  );
}

function Footer() {
  const href = useNavigationHref();
  return (
    <footer className="border-t border-border py-8 text-sm text-muted-foreground">
      <div className={`${SHELL} flex flex-wrap items-center justify-between gap-4`}>
        <div className="flex items-center gap-2.5">
          <img src="/favicon.svg" alt="" width={18} height={18} className="rounded-sm" />
          <a href="/" className="site-focusable site-display text-base font-extrabold text-foreground">
            UniKit
          </a>
          <span className="hidden text-xs sm:inline">— 웹에서 시작해, 어디까지든.</span>
        </div>

        <nav aria-label="하단 메뉴" className="flex flex-wrap items-center gap-x-5 gap-y-2 text-xs sm:text-sm">
          <a href="/docs" className="site-focusable hover:text-foreground hover:underline">개발 문서</a>
          <a href={href('/setup')} className="site-focusable hover:text-foreground hover:underline">
            설치 가이드
          </a>
          <a href={href('/mcp')} className="site-focusable hover:text-foreground hover:underline">
            MCP 연결
          </a>
          <a href="/llms.txt" className="site-focusable site-mono hover:text-foreground hover:underline">
            llms.txt
          </a>
          <a href="https://ui.ll3.kr" className="site-focusable hover:text-foreground hover:underline">
            UniKit UI
          </a>
          <a href="https://rustra.ll3.kr" className="site-focusable hover:text-foreground hover:underline">
            rustra
          </a>
          <a href="https://scriptca.ll3.kr" className="site-focusable hover:text-foreground hover:underline">
            scriptca
          </a>
          <a href={GITHUB_URL} className="site-focusable inline-flex items-center gap-1 hover:text-foreground hover:underline">
            GitHub <ArrowUpRight className="size-3.5" aria-hidden />
          </a>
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
    <div className="landing bg-background text-foreground">
      <SiteNav path={path} />
      <main id="main-content" tabIndex={-1}>
        {path === '/docs' ? (
          <Suspense fallback={<p role="status" className={`${SHELL} py-12`}>문서 불러오는 중…</p>}>
            <DocsPage />
          </Suspense>
        ) : path === '/setup' ? (
          <SetupPlanner />
        ) : path === '/mcp' ? (
          <McpSection />
        ) : (
          <Home />
        )}
      </main>
      <Footer />
    </div>
  );
}
