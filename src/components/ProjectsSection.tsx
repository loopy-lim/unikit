import { ArrowDownRight, ArrowRight, ArrowUpRight } from 'lucide-react';
import { Tabs, TabsContent, TabsList, TabsTrigger, buttonVariants, cn } from '@unikit-bridge/ui';
import uiArt from '../assets/ui.webp';
import rustraArt from '../assets/rustra.webp';
import scriptcaArt from '../assets/scriptca.webp';
import { guideHref } from '../guide-links';
import { PROJECTS, SHELL, repoUrl, type Project } from '../site';
import { LiveWorkbench } from './LiveWorkbench';

const presentation = {
  ui: { art: uiArt, caption: '웹 · 네이티브 UI', title: '같은 컴포넌트, 같은 테마' },
  rustra: { art: rustraArt, caption: 'Rust 브리지', title: 'TypeScript에서 Rust 호출' },
  scriptca: { art: scriptcaArt, caption: 'TypeScript 컴파일러', title: '하나의 코어, 두 가지 빌드' },
};

const platforms = [
  ['Web', 'web'], ['Expo · RN', 'native'], ['Tauri', 'tauri'], ['Node.js · Bun', 'server'], ['Expo + Tauri', 'expo-tauri'], ['NSH', 'nsh'],
] as const;

function ProjectDetail({ project }: { project: Project }) {
  return (
    <div className="product-detail">
      <div className="product-guide">
        <a className="site-focusable product-source site-mono" href={project.site}>
          {project.name} <ArrowUpRight size={16} aria-hidden />
        </a>
        <h3>{presentation[project.id].title}</h3>
        <p>{project.tagline}</p>
        <dl>
          <div><dt>실행 환경</dt><dd>{project.runtime}</dd></div>
          <div><dt>설치 방식</dt><dd>{project.availability}</dd></div>
        </dl>
        <div className="flex flex-wrap items-center gap-4">
          <a
            href={guideHref('setup', { product: project.id, platform: project.defaultPlatform, mode: 'existing' })}
            className={cn(buttonVariants(), 'site-focusable min-h-11')}
          >
            {project.name} 설치 가이드 <ArrowRight size={16} aria-hidden />
          </a>
          <a className="detail-link site-focusable" href={project.docs}>문서 <ArrowUpRight size={15} aria-hidden /></a>
        </div>
        <div className="product-packages">
          <a href={repoUrl(project.repo)} className="site-focusable">GitHub</a>
          {project.packages.map(pkg => pkg.url && (
            <a key={pkg.name} href={pkg.url} className="site-focusable" aria-label={`${pkg.registry} ${pkg.name}`}>{pkg.registry}</a>
          ))}
        </div>
      </div>
      <LiveWorkbench product={project.id} />
    </div>
  );
}

export function ProjectsSection() {
  return (
    <section id="projects" className="product-section">
      <h2 className="sr-only" tabIndex={-1} data-section-heading>제품별 데모와 설치 가이드</h2>
      <Tabs defaultValue="ui" className="gap-0">
        <div className="product-shelf">
          <div className={SHELL}>
            <TabsList className="product-choices" accessibilityLabel="제품 선택">
              {PROJECTS.map(({ id, name }) => (
                <TabsTrigger
                  key={id}
                  value={id}
                  className={`product-choice product-${id}`}
                  onPress={() => document.getElementById('projects')?.scrollIntoView()}
                >
                  <img src={presentation[id].art} alt="" width={300} height={300} />
                  <span className="product-name site-display">{name}</span>
                  <span className="product-caption">{presentation[id].caption}</span>
                  <ArrowDownRight className="product-arrow" size={19} aria-hidden />
                </TabsTrigger>
              ))}
            </TabsList>
          </div>
        </div>
        {PROJECTS.map(project => (
          <TabsContent key={project.id} value={project.id} accessibilityLabel={project.name} className={SHELL}>
            <ProjectDetail project={project} />
          </TabsContent>
        ))}
      </Tabs>
      <div className={SHELL}>
        <div id="architecture" className="core-choice" tabIndex={-1} data-section-heading>
          <h3>어떤 코어를 쓸까요?</h3>
          <div>
            <p>기존 Rust 크레이트를 활용하거나 메모리를 직접 관리하려면 rustra를 쓰세요.</p>
            <a className="detail-link site-focusable" href={guideHref('setup', { product: 'rustra', platform: 'expo-tauri', mode: 'new' })}>
              Expo와 Tauri에 Rust 연결 <ArrowRight size={16} aria-hidden />
            </a>
          </div>
          <div>
            <p>브라우저와 서버에서 같은 TypeScript 계산 로직을 쓰려면 scriptca로 빌드하세요.</p>
            <a className="detail-link site-focusable" href="https://scriptca.ll3.kr/#demo">
              WASM 픽셀 비교 데모 <ArrowUpRight size={16} aria-hidden />
            </a>
          </div>
        </div>
        <nav aria-label="실행 환경별 설치 가이드" className="platform-links">
          <a href="/setup" className="site-focusable">전체 설치 가이드 <ArrowRight size={15} aria-hidden /></a>
          {platforms.map(([label, platform]) => (
            <a key={platform} className="site-focusable" href={guideHref('setup', {
              product: platform === 'server' ? 'rustra' : 'ui', platform,
              mode: platform === 'server' || platform === 'expo-tauri' ? 'new' : 'existing',
            })}>{label}</a>
          ))}
        </nav>
      </div>
    </section>
  );
}
