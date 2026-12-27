import { ArrowDownRight, ArrowRight, ArrowUpRight } from 'lucide-react';
import { Tabs, TabsContent, TabsList, TabsTrigger, buttonVariants, cn } from '@unikit-bridge/ui';
import { guideHref } from '../guide-links';
import { PROJECTS, SHELL, repoUrl, type Project } from '../site';
import { LiveWorkbench } from './LiveWorkbench';

const presentation = {
  ui: { caption: '웹과 모바일 UI 공유', title: '같은 컴포넌트, 같은 테마' },
  rustra: { caption: 'Rust 함수 연결', title: 'TypeScript에서 Rust 호출' },
  scriptca: { caption: 'TypeScript 코어 빌드', title: '하나의 코어, 두 가지 빌드' },
};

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
          {project.id === 'rustra' && <a className="site-focusable" href={guideHref('setup', { product: 'rustra', platform: 'expo-tauri', mode: 'new' })}>Expo + Tauri</a>}
          {project.id === 'scriptca' && <a className="site-focusable" href="https://scriptca.ll3.kr/#demo">WASM 데모</a>}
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
      <div className={`${SHELL} mb-6`} id="architecture">
        <h2 className="showcase-heading" tabIndex={-1} data-section-heading>기존 앱에도 필요한 도구만</h2>
        <p className="showcase-description mt-3">Starter 없이 각 도구를 따로 쓸 수 있습니다.</p>
      </div>
      <Tabs defaultValue="ui" className="gap-0">
        <div className="product-shelf">
          <div className={SHELL}>
            <TabsList className="product-choices" accessibilityLabel="제품 선택">
              {PROJECTS.map(({ id, name }) => (
                <TabsTrigger
                  key={id}
                  value={id}
                  className={`product-choice product-${id}`}
                >
                  <img src={`/brand/${id}.svg`} alt="" width={80} height={80} />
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
    </section>
  );
}
