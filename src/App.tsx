import { lazy, Suspense, useEffect, useRef, type PointerEvent } from 'react';
import { ArrowRight, ArrowUpRight, CirclePlay, Menu, Terminal } from 'lucide-react';
import { buttonVariants, cn } from '@unikit-bridge/ui';
import prism from './assets/prism.webp';
import prismCore from './assets/prism-core.webp';
import prismBase from './assets/prism-base.webp';
import { GITHUB_URL, SECTIONS, SHELL } from './site';
import { followSection, useNavigationHref } from './navigation';
import { CommandPaletteTrigger } from './components/CommandPalette';
import { McpSection } from './components/McpSection';
import { ProjectsSection } from './components/ProjectsSection';
import { SetupPlanner } from './components/SetupPlanner';
import { ProofSection, QuickstartSection } from './components/ShowcaseSections';
import { StarterStory } from './components/StarterStory';
import { ThemeCustomizer, ThemeToggle } from './components/site-theme';
import './landing.css';
import './spectrum.css';

const DocsPage = lazy(() => import('./components/DocsPage'));

function SiteNav({ path }: { path: string }) {
  const href = useNavigationHref();
  const menu = useRef<HTMLDetailsElement>(null);
  const desktopLinks = SECTIONS.filter(section => section.id !== 'setup' && section.id !== 'architecture');

  return (
    <header className="landing-header sticky top-0 z-20 border-b backdrop-blur-sm">
      <a href="#main-content" className="skip-link site-focusable" onClick={followSection}>
        본문 바로 가기
      </a>
      <div className={`${SHELL} flex h-16 items-center justify-between gap-4`}>
        <a href="/" aria-label="UniKit 홈" className="site-brand site-focusable inline-flex items-center gap-2.5">
          <img src="/favicon.svg" alt="" width={24} height={24} className="rounded-md" />
          <span className="site-display text-xl font-extrabold tracking-tight">UniKit</span>
        </a>

        <nav aria-label="주요 메뉴" className="hidden items-center gap-5 lg:flex">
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
          <div className="hidden sm:flex">
            <ThemeCustomizer />
          </div>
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
              {SECTIONS.filter(section => section.id !== 'architecture').map(section => (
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
          <a
            href={href('/setup')}
            aria-current={path === '/setup' ? 'page' : undefined}
            className={cn(buttonVariants({ variant: 'default', size: 'sm' }), 'nav-install site-focusable hidden sm:inline-flex')}
          >
            설치 가이드
          </a>
        </div>
      </div>
    </header>
  );
}

function tiltStack({ currentTarget, pointerType, clientX, clientY }: PointerEvent<HTMLAnchorElement>) {
  if (pointerType === 'touch' || !matchMedia('(prefers-reduced-motion: no-preference)').matches) return;
  const { left, top, width, height } = currentTarget.getBoundingClientRect();
  const pitch = (0.5 - (clientY - top) / height) * 14;
  const yaw = ((clientX - left) / width - 0.5) * 18;
  currentTarget.style.setProperty('--tilt', `rotateX(${pitch}deg) rotateY(${yaw}deg)`);
}

function Hero() {
  return (
    <section id="top" className="prism-hero">
      <div className={`${SHELL} prism-stage`}>
        <div className="prism-copy">
          <div className="prism-links">
            <a className="site-focusable prism-source site-mono" href={GITHUB_URL}>
              <Terminal size={17} aria-hidden /> UniKit Starter <span>MIT</span> <ArrowUpRight size={14} aria-hidden />
            </a>
            <a href="/#story" className="site-focusable" onClick={followSection}>
              <CirclePlay size={16} aria-hidden /> 앱 미리 보기
            </a>
          </div>
          <h1 data-section-heading tabIndex={-1}>
            React 화면 하나로<br />
            웹, 모바일, 데스크톱.
          </h1>
          <p>웹에서 만든 화면을 Expo와 Tauri에서 그대로 쓰세요. <br />기존 앱에는 UI나 Rust·TypeScript 코어만 추가할 수 있습니다.</p>
          <div className="prism-actions">
            <a href="/docs" className="site-focusable prism-start">
              Starter로 시작하기 <ArrowRight size={18} aria-hidden />
            </a>
            <a href="/setup" className="site-focusable prism-add">기존 앱에 추가</a>
          </div>
        </div>
        <a
          href="/#projects"
          aria-label="제품별 데모 둘러보기"
          className="prism-stack site-focusable"
          onClick={followSection}
          onPointerMove={tiltStack}
          onPointerLeave={event => event.currentTarget.style.removeProperty('--tilt')}
        >
          <span className="prism-layers">
            <img src={prismBase} width={1200} height={1050} alt="" />
            <img src={prismCore} width={1200} height={1050} alt="" />
            <img className="prism-art" src={prism} width={1200} height={1050} alt="" fetchPriority="high" />
          </span>
        </a>
      </div>
    </section>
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
          <span className="hidden text-xs sm:inline">— 공유 UI와 Rust · TypeScript 코어 툴체인</span>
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
          <>
            <Hero />
            <ProjectsSection />
            <StarterStory />
            <QuickstartSection />
            <ProofSection />
          </>
        )}
      </main>
      <Footer />
    </div>
  );
}
