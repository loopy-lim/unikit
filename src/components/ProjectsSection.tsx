import { ArrowRight, ArrowUpRight } from 'lucide-react';
import {
  Badge,
  Separator,
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
  buttonVariants,
  cn,
} from '@unikit-bridge/ui';
import { guideHref } from '../guide-links';
import { PROJECTS, SHELL, repoUrl } from '../site';

const PLATFORM_SHORTCUTS = [
  { label: 'Web (Vite · Next.js)', href: guideHref('setup', { product: 'ui', platform: 'web', mode: 'existing' }) },
  { label: 'Expo · React Native', href: guideHref('setup', { product: 'ui', platform: 'native', mode: 'existing' }) },
  { label: 'Tauri Desktop', href: guideHref('setup', { product: 'ui', platform: 'tauri', mode: 'existing' }) },
  { label: 'Node.js · Bun', href: guideHref('setup', { product: 'rustra', platform: 'server', mode: 'new' }) },
  { label: 'Expo + Tauri 함께 실행', href: guideHref('setup', { product: 'ui', platform: 'expo-tauri', mode: 'new' }) },
] as const;

export function ProjectsSection() {
  return (
    <section id="projects" className="border-t border-border py-14 sm:py-20">
      <div className={SHELL}>
        <div className="mb-8 flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <h2 className="text-2xl font-bold tracking-tight text-foreground sm:text-3xl" data-section-heading tabIndex={-1}>
              제품 비교
            </h2>
            <p className="mt-1.5 text-sm text-muted-foreground sm:text-base">
              화면은 UniKit UI로 통일하고, 앱의 언어·런타임 요구에 맞춰 코어를 선택합니다.
            </p>
          </div>
          <a
            href="/setup"
            className={cn(buttonVariants({ variant: 'outline', size: 'sm' }), 'site-focusable w-fit')}
          >
            전체 조합 플래너 <ArrowRight className="size-3.5" aria-hidden />
          </a>
        </div>

        <div className="overflow-x-auto rounded-lg border border-border bg-card">
          <Table className="min-w-[52rem]">
            <TableHeader>
              <TableRow className="bg-muted/40">
                <TableHead className="w-40 flex-none px-4 py-3 font-semibold">제품</TableHead>
                <TableHead className="min-w-0 flex-[1.5] px-4 py-3 font-semibold">역할과 설명</TableHead>
                <TableHead className="min-w-0 flex-1 px-4 py-3 font-semibold">실행 환경</TableHead>
                <TableHead className="w-56 flex-none px-4 py-3 font-semibold">설치 상태</TableHead>
                <TableHead className="w-48 flex-none px-4 py-3 text-right font-semibold">바로가기</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {PROJECTS.map(project => (
                <TableRow key={project.id} className="items-start">
                  <TableCell className="w-40 flex-none justify-start px-4 py-4">
                    <div className="flex flex-col gap-1 whitespace-normal">
                      <span className="site-display text-base font-extrabold text-foreground">
                        {project.name}
                      </span>
                      <span className="text-xs text-muted-foreground">{project.role}</span>
                    </div>
                  </TableCell>
                  <TableCell className="min-w-0 flex-[1.5] justify-start px-4 py-4">
                    <span className="block whitespace-normal break-keep text-sm leading-relaxed text-foreground">
                      {project.tagline}
                    </span>
                  </TableCell>
                  <TableCell className="min-w-0 flex-1 justify-start px-4 py-4">
                    <span className="block whitespace-normal break-keep text-xs leading-relaxed text-muted-foreground">
                      {project.runtime}
                    </span>
                  </TableCell>
                  <TableCell className="w-56 flex-none justify-start px-4 py-4">
                    <Badge variant={project.id === 'ui' ? 'default' : 'secondary'}>
                      {project.availability}
                    </Badge>
                  </TableCell>
                  <TableCell className="w-48 flex-none justify-start px-4 py-4">
                    <div className="flex flex-col items-end gap-2 whitespace-normal">
                      <a
                        href={guideHref('setup', { product: project.id, ...project.start })}
                        className="site-focusable inline-flex items-center gap-1 text-sm font-semibold text-primary hover:underline"
                      >
                        설치 가이드 <ArrowRight className="size-3.5" aria-hidden />
                      </a>
                      <div className="flex flex-wrap justify-end gap-x-3 gap-y-1 text-xs text-muted-foreground">
                        <a href={project.site} className="site-focusable inline-flex items-center gap-0.5 hover:text-foreground hover:underline">
                          사이트 <ArrowUpRight className="size-3" aria-hidden />
                        </a>
                        <a href={project.docs} className="site-focusable hover:text-foreground hover:underline">
                          문서
                        </a>
                        <a href={repoUrl(project.repo)} className="site-focusable hover:text-foreground hover:underline">
                          GitHub
                        </a>
                        {project.packages
                          .filter(pkg => pkg.url)
                          .map(pkg => (
                            <a
                              key={pkg.name}
                              href={pkg.url}
                              className="site-focusable hover:text-foreground hover:underline"
                            >
                              {pkg.registry}
                            </a>
                          ))}
                      </div>
                    </div>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>

        {/* 코어 선택 기준 — 카드 중첩 없이 헤어라인 분할 */}
        <div id="architecture" className="mt-12 pt-10 border-t border-border" tabIndex={-1} data-section-heading>
          <div className="grid gap-8 lg:grid-cols-[minmax(0,0.85fr)_minmax(0,1fr)_minmax(0,1fr)]">
            <div>
              <h3 className="text-lg font-bold tracking-tight text-foreground">
                코어 선택: rustra vs scriptca
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
                UI 아래에서 실행할 비즈니스 로직의 언어와 브라우저 지원 여부로 고릅니다.
              </p>
            </div>

            <div className="flex flex-col gap-2 border-l-0 border-border lg:border-l lg:pl-7">
              <div className="flex items-center gap-2">
                <span className="site-display text-base font-extrabold text-foreground">rustra</span>
                <Badge variant="outline">Rust 코어</Badge>
              </div>
              <p className="text-sm leading-relaxed text-muted-foreground">
                연산 성능·메모리 제어·기존 Rust 크레이트 재사용이 중요할 때 선택합니다. Node.js · Bun · React Native · Tauri용 타입 안전 클라이언트를 생성합니다.
              </p>
              <a
                href={guideHref('setup', { product: 'rustra', platform: 'expo-tauri', mode: 'new' })}
                className="site-focusable mt-1 inline-flex w-fit items-center gap-1 text-sm font-semibold text-primary hover:underline"
              >
                Expo + Tauri Rust 연결 보기 <ArrowRight className="size-3.5" aria-hidden />
              </a>
            </div>

            <div className="flex flex-col gap-2 border-l-0 border-border lg:border-l lg:pl-7">
              <div className="flex items-center gap-2">
                <span className="site-display text-base font-extrabold text-foreground">scriptca</span>
                <Badge variant="outline">TypeScript 코어</Badge>
              </div>
              <p className="text-sm leading-relaxed text-muted-foreground">
                Rust를 별도로 도입하지 않고 기존 TypeScript 코드로 브라우저용 WebAssembly와 네이티브 라이브러리를 함께 빌드할 때 적합합니다.
              </p>
              <a
                href="https://scriptca.ll3.kr/#demo"
                className="site-focusable mt-1 inline-flex w-fit items-center gap-1 text-sm font-semibold text-primary hover:underline"
              >
                WASM 라이브 데모 <ArrowUpRight className="size-3.5" aria-hidden />
              </a>
            </div>
          </div>

          <Separator className="my-8" />

          <div className="flex flex-wrap items-center gap-2">
            <span className="mr-2 text-xs font-semibold text-muted-foreground">실행 환경별 바로 시작:</span>
            {PLATFORM_SHORTCUTS.map(item => (
              <a
                key={item.label}
                href={item.href}
                className={cn(buttonVariants({ variant: 'outline', size: 'sm' }), 'site-focusable')}
              >
                {item.label}
              </a>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
