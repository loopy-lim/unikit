import { ArrowRight, ArrowUpRight } from 'lucide-react';
import {
  Badge,
  Tabs,
  TabsContent,
  TabsList,
  TabsTrigger,
  buttonVariants,
  cn,
} from '@unikit-bridge/ui';
import { guideHref } from '../guide-links';
import { GITHUB_URL, MCP_PACKAGE, SHELL } from '../site';
import { CodeBlock } from './CopyButton';

const QUICKSTART_TABS = [
  {
    id: 'web',
    label: '웹',
    title: 'Starter · 웹 메모 앱',
    code: `CLI="$PWD/starter/bin/starter.mjs"
node "$CLI" new notes --shared --package-manager bun \\
  --no-interactive --skip-git
cd notes && node "$CLI" dev`,
    note: 'Node.js와 Bun을 준비하고 UniKit 저장소 루트에서 실행하세요. npm의 create-unikit@0.1.0에는 --shared가 없습니다.',
  },
  {
    id: 'pair',
    label: '편집기',
    title: 'UniKit Markdown 동시 실행',
    code: `git clone --depth 1 https://github.com/loopy-lim/unikit-ui.git
cd unikit-ui && bun install --frozen-lockfile
bunx mprocs@0.9.6 --names Expo,Tauri \\
  "bun run --cwd apps/mobile start --go" \\
  "bun run --cwd apps/desktop tauri dev"`,
    note: '같은 Wi-Fi에서 Expo Go로 QR을 스캔하고, Tauri 창에서 .md 저장을 함께 확인합니다.',
  },
  {
    id: 'starter',
    label: '전체 앱',
    title: 'Starter · Expo, Tauri, NSH 포함',
    code: `# unikit 저장소 루트에서 실행
CLI="$PWD/starter/bin/starter.mjs"
node "$CLI" new notes --shared --package-manager bun \\
  --mobile expo --desktop tauri --nsh --no-interactive
cd notes && node "$CLI" dev`,
    note: '저장소 버전 기준입니다. 웹부터 실행한 뒤 dev mobile, dev desktop 또는 dev nsh로 확장하세요. NSH는 화면 대신 메모 로직을 공유합니다.',
  },
  {
    id: 'mcp',
    label: 'MCP',
    title: '@unikit-bridge/mcp 등록',
    code: MCP_PACKAGE.cliCommand,
    note: 'Claude Code에서 UI 컴포넌트 62종을 포함한 레지스트리 71개 항목과 플랫폼별 설치 방법을 오프라인으로 조회합니다.',
  },
] as const;

export function ProofSection() {
  return (
    <section id="proof" className="border-t border-border bg-muted/25 py-14 sm:py-20">
      <div className={SHELL}>
        <div className="mb-8 flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
          <div className="max-w-2xl">
            <div className="mb-2 flex items-center gap-2">
              <Badge variant="outline" className="site-mono text-[11px]">
                @unikit-bridge/ui/editor
              </Badge>
              <span className="text-xs text-muted-foreground">unikit-ui 58e9b59 실측 캡처</span>
            </div>
            <h2 className="text-2xl font-bold tracking-tight text-foreground sm:text-3xl" data-section-heading tabIndex={-1}>
              모바일과 데스크톱에서 같은 소스로 실행
            </h2>
            <p className="mt-1.5 text-sm leading-relaxed text-muted-foreground sm:text-base">
              브라우저 목업이 아니라 <code className="inline-code site-mono">apps/mobile</code>(Android Expo Go)과{' '}
              <code className="inline-code site-mono">apps/desktop</code>(Linux Tauri)에서 동일한 편집기와 툴바를 띄운 실제 화면입니다.
            </p>
          </div>
          <a
            href={guideHref('setup', { product: 'ui', platform: 'expo-tauri', mode: 'new' })}
            className={cn(buttonVariants({ variant: 'default', size: 'sm' }), 'site-focusable w-fit shrink-0')}
          >
            직접 실행해 보기 <ArrowRight className="size-3.5" aria-hidden />
          </a>
        </div>

        <div className="grid gap-5 md:grid-cols-[minmax(0,0.85fr)_minmax(0,2fr)] md:items-start">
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
      </div>
    </section>
  );
}

export function QuickstartSection() {
  return (
    <section id="quickstart" className="border-t border-border bg-muted/25 py-14 sm:py-20">
      <div className={SHELL}>
        <div className="grid gap-8 lg:grid-cols-[minmax(0,0.82fr)_minmax(0,1.18fr)] lg:items-start">
          <div>
            <h2 className="text-2xl font-bold tracking-tight text-foreground sm:text-3xl" data-section-heading tabIndex={-1}>
              빠른 시작
            </h2>
            <p className="mt-2 text-sm leading-relaxed text-muted-foreground sm:text-base">
              원하는 시작 방식을 골라 바로 실행하세요. 상세 전제 조건과 플랫폼별 조합은 대화형 설치 가이드에서 확인할 수 있습니다.
            </p>
            <div className="mt-6 flex flex-wrap gap-2.5">
              <a
                href="/setup"
                className={cn(buttonVariants({ variant: 'default', size: 'default' }), 'site-focusable')}
              >
                설치 가이드 열기 <ArrowRight className="size-4" aria-hidden />
              </a>
              <a
                href="/mcp"
                className={cn(buttonVariants({ variant: 'outline', size: 'default' }), 'site-focusable')}
              >
                MCP 연결 안내
              </a>
              <a
                href={GITHUB_URL}
                className={cn(buttonVariants({ variant: 'ghost', size: 'default' }), 'site-focusable')}
              >
                GitHub <ArrowUpRight className="size-4" aria-hidden />
              </a>
            </div>
          </div>

          <Tabs defaultValue="web" className="min-w-0 gap-3">
            <TabsList className="w-full sm:w-fit">
              {QUICKSTART_TABS.map(tab => (
                <TabsTrigger key={tab.id} value={tab.id}>
                  {tab.label}
                </TabsTrigger>
              ))}
            </TabsList>

            {QUICKSTART_TABS.map(tab => (
              <TabsContent key={tab.id} value={tab.id} className="mt-0">
                <div className="overflow-hidden rounded-lg border border-border bg-card">
                  <CodeBlock
                    title={tab.title}
                    lang="sh"
                    code={tab.code}
                    defaultWrap
                    className="border-y-0"
                  />
                  <p className="border-t border-border px-4 py-2.5 text-xs text-muted-foreground">
                    {tab.note}
                  </p>
                </div>
              </TabsContent>
            ))}
          </Tabs>
        </div>
      </div>
    </section>
  );
}
