import { ArrowRight, ArrowUpRight, Globe, Monitor, MousePointerClick, Smartphone } from 'lucide-react';
import { DeviceArt } from './DeviceArt';
import {
  Tabs,
  TabsContent,
  TabsList,
  TabsTrigger,
  buttonVariants,
  cn,
} from '@unikit-bridge/ui';
import { guideHref } from '../guide-links';
import { GITHUB_URL, SHELL } from '../site';
import { CodeBlock, CopyButton } from './CopyButton';

const QUICKSTART_TABS = [
  {
    id: 'web',
    label: '웹', icon: Globe,
    title: 'Vite · 웹 앱 만들기',
    code: `git clone --depth 1 ${GITHUB_URL}.git
cd unikit
CLI="$PWD/starter/bin/starter.mjs"
node "$CLI" new notes --shared --package-manager bun \\
  --no-interactive --skip-git
cd notes && node "$CLI" dev`,
    note: 'macOS·Linux에서 Git, Node.js, Bun이 필요합니다. --shared는 저장소의 CLI로 실행하세요.',
  },
  {
    id: 'mobile',
    label: '모바일', icon: Smartphone,
    title: 'Expo · 모바일 추가',
    code: `node "$CLI" add mobile
node "$CLI" dev mobile`,
    note: '웹 앱을 만든 터미널에서 Ctrl+C로 서버를 멈춘 뒤 실행하세요. 같은 메모 화면을 Expo의 SQLite에 연결합니다.',
  },
  {
    id: 'desktop',
    label: '데스크톱', icon: Monitor,
    title: 'Tauri · 데스크톱 추가',
    code: `node "$CLI" add desktop
node "$CLI" dev desktop`,
    note: 'Rust와 Tauri 개발 환경이 필요합니다. 웹 앱을 만든 터미널에서 Ctrl+C로 서버를 멈춘 뒤 실행하면 앱 전용 웹 저장소를 씁니다.',
  },
] as const;

export function ProofSection() {
  return (
    <section id="proof" className="py-14 sm:py-20">
      <div className={SHELL}>
        <div className="mb-8 flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
          <div className="max-w-2xl">
            <h2 className="showcase-heading" data-section-heading tabIndex={-1}>
              Android와 Linux에서 같은 편집기
            </h2>
            <p className="showcase-description mt-3">
              UniKit Markdown의 실제 실행 화면입니다. 편집기와 툴바를 공유하고 문서는 기기마다 따로 저장합니다.
            </p>
          </div>
          <a
            href={guideHref('setup', { product: 'ui', platform: 'expo-tauri', mode: 'new' })}
            className={cn(buttonVariants(), 'site-focusable min-h-11 w-fit shrink-0')}
          >
            직접 실행해 보기 <ArrowRight className="size-3.5" aria-hidden />
          </a>
        </div>

        <div className="proof-gallery">
          <figure className="overflow-hidden rounded-lg border border-border bg-card">
            <a href="/screens/expo-markdown.webp" className="site-focusable block">
              <img
                src="/screens/expo-markdown.webp"
                width={780}
                height={1440}
                loading="lazy"
                alt="Android Expo Go에서 실행한 UniKit Markdown 편집 화면"
                className="h-auto w-full"
              />
            </a>
            <figcaption className="flex items-center justify-between border-t border-border px-3.5 py-2.5 text-xs">
              <span className="font-semibold text-foreground">Expo Go · Android</span>
              <span className="site-mono text-muted-foreground">apps/mobile</span>
            </figcaption>
          </figure>

          <figure className="overflow-hidden rounded-lg border border-border bg-card">
            <a href="/screens/tauri-markdown.webp" className="site-focusable block">
              <img
                src="/screens/tauri-markdown.webp"
                width={1080}
                height={720}
                loading="lazy"
                alt="Linux Tauri 창에서 실행한 UniKit Markdown 편집 화면"
                className="h-auto w-full"
              />
            </a>
            <figcaption className="flex items-center justify-between border-t border-border px-3.5 py-2.5 text-xs">
              <span className="font-semibold text-foreground">Tauri v2 · Linux</span>
              <span className="site-mono text-muted-foreground">apps/desktop</span>
            </figcaption>
          </figure>
        </div>
        <a className="site-focusable site-mono mt-3 inline-flex text-xs text-muted-foreground hover:underline" href="https://github.com/loopy-lim/unikit-ui/tree/58e9b59">unikit-ui · 58e9b59 <ArrowUpRight size={14} aria-hidden /></a>
      </div>
    </section>
  );
}

export function QuickstartSection({ title, color, hue, cycleColor }: { title: string; color: string; hue: number; cycleColor: () => void }) {
  const heading = `<Text className="text-2xl font-semibold" style={{ color: '${color}' }}>{${JSON.stringify(title)}}</Text>`;
  return (
    <section id="quickstart" className="quickstart-band py-14 sm:py-20">
      <div className={SHELL} id="story">
        <div className="grid gap-8 lg:grid-cols-[minmax(0,0.82fr)_minmax(0,1.18fr)] lg:items-start">
          <div>
            <h2 className="showcase-heading" data-section-heading tabIndex={-1}>첫 메모 앱 만들기</h2>
            <p className="showcase-description mt-3">
              웹에서 시작해 필요한 플랫폼만 추가하세요. 메모 화면과 편집 로직은 공유하고 저장소만 바꿉니다.
            </p>
            <div className="mt-5 flex flex-wrap gap-x-5 gap-y-2">
              <a
                href="/docs"
                className={cn(buttonVariants(), 'site-focusable min-h-11')}
              >
                Starter 실습 보기 <ArrowRight className="size-4" aria-hidden />
              </a>
              <a href="/docs?topic=architecture" className="detail-link site-focusable">공유 코드 구조</a>
            </div>
            <button type="button" className="launch-art play-art site-focusable" onClick={cycleColor} aria-label="미리보기와 복사할 제목의 색상 바꾸기">
              <DeviceArt hue={hue} />
              <span className="art-hint" aria-hidden><MousePointerClick />제목 코드 색상 바꾸기</span>
            </button>
          </div>

          <Tabs defaultValue="web" className="min-w-0 gap-3">
            <TabsList className="quickstart-tabs" accessibilityLabel="실행 예제">
              {QUICKSTART_TABS.map(({ id, label, icon: Icon }) => (
                <TabsTrigger key={id} value={id}>
                  <Icon size={16} aria-hidden />{label}
                </TabsTrigger>
              ))}
            </TabsList>

            {QUICKSTART_TABS.map(tab => (
              <TabsContent key={tab.id} value={tab.id} accessibilityLabel={tab.title} className="mt-0">
                <div className="overflow-hidden rounded-lg border border-border bg-card">
                  <CodeBlock
                    title={tab.title}
                    lang="sh"
                    code={tab.code}
                    defaultWrap
                    className="border-y-0"
                  />
                  <div className="border-t border-border px-4 py-3 text-sm leading-relaxed">
                    {tab.note} {tab.id !== 'web' && <a className="site-focusable underline underline-offset-4" href="/docs?topic=platforms">준비물 확인</a>}
                  </div>
                </div>
              </TabsContent>
            ))}
            <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
              <div className="min-w-0 text-sm leading-relaxed">
                <strong className="flex items-center gap-2">
                  <span className="size-3 shrink-0 rounded-full" style={{ backgroundColor: color }} />
                  {title.trim() || '빈 제목'} 적용하기
                </strong>
                <p className="text-muted-foreground [overflow-wrap:anywhere]">
                  <code>packages/app-ui/index.jsx</code>에서 Notes 제목 줄을 교체하세요.
                </p>
              </div>
              <CopyButton key={heading} text={heading} label="제목 코드 복사" />
            </div>
          </Tabs>
        </div>
      </div>
    </section>
  );
}
