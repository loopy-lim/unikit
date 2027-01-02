import { ArrowRight, ArrowUpRight } from 'lucide-react';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@unikit-bridge/ui';
import { ENGINE_URL, SHELL } from '../site';
import { CodeBlock } from './CopyButton';
import { GuideLinks } from './GuidePage';
import './engine.css';

const hosts = [
  {
    id: 'macos', name: 'macOS', target: 'macOS 26 이상 · Apple Silicon',
    tools: 'Xcode, Rust, Bun, Homebrew로 로컬 패키지를 만듭니다. 이미 .tgz가 있다면 앱 폴더에서 설치만 하세요.',
    prerequisites: `${ENGINE_URL}/blob/main/docs/macos.md#런타임-패키지-만들기`,
    details: `${ENGINE_URL}/blob/main/docs/macos.md`,
    build: `brew install cmake folly glog fmt
bun run pack:macos`,
    run: `npm install -D /absolute/path/to/unikit-engine/.build/macos/unikit-bridge-engine-0.1.0-alpha.0.tgz
npx unikit-engine doctor && npx unikit-engine dev`,
    result: 'Hermes와 Rustra로 번들을 한 번 실행합니다. 소스를 바꿨다면 창을 닫고 dev를 다시 실행하세요.',
    output: 'build로 .app을 만들고 package로 DMG를 만듭니다. 로컬 서명이며 Apple 공증은 받지 않았습니다.',
  },
  {
    id: 'linux', name: 'Linux', target: 'Linux · x86_64',
    tools: 'Bun, rustup, Clang·LLD 23과 시스템 개발 라이브러리를 준비한 뒤 기본 Skia 호스트를 빌드하세요.',
    prerequisites: `${ENGINE_URL}/blob/main/docs/skia.md#빌드와-자동-부트스트랩`,
    details: `${ENGINE_URL}/blob/main/docs/skia.md`,
    build: `bun run skia:linux`,
    run: `ENGINE=/absolute/path/to/unikit-engine/bin/unikit-engine.mjs
"$ENGINE" doctor && "$ENGINE" dev`,
    result: 'Skia 호스트가 번들을 만들고 소스 변경을 감시해 앱 창을 자동으로 다시 불러옵니다. Ctrl+R로 수동 리로드할 수 있습니다.',
    output: 'build로 번들과 로컬 실행 산출물을 만들고 run으로 다시 엽니다. 다른 컴퓨터에 옮길 앱 폴더는 package로, Linux x64 설치 파일은 installer로 .run 파일을 만드세요.',
  },
];

export function EnginePage() {
  return (
    <div className={`${SHELL} engine-page`}>
      <header className="engine-intro">
        <img src="/brand/engine.svg" alt="" width={100} height={100} />
        <div>
          <h1 className="site-display">UniKit Engine</h1>
          <p>기존 React Native 앱을 웹뷰 없이 macOS와 Linux에서 실행하세요.</p>
        </div>
        <nav className="engine-links" aria-label="Engine 자료">
          <a href="/docs?topic=engine" className="site-focusable play-next">상세 문서 <ArrowRight size={16} aria-hidden /></a>
          <a href={ENGINE_URL} className="site-focusable detail-link">GitHub <ArrowUpRight size={16} aria-hidden /></a>
        </nav>
      </header>
      <GuideLinks />
      <Tabs defaultValue={new URLSearchParams(location.search).get('os') === 'linux' ? 'linux' : 'macos'}>
        <div className="engine-target">
          <h2 className="showcase-heading">내 컴퓨터에서 실행하기</h2>
          <TabsList className="quickstart-tabs" accessibilityLabel="Engine 호스트">
            {hosts.map(host => <TabsTrigger key={host.id} value={host.id}>{host.name}</TabsTrigger>)}
          </TabsList>
        </div>
        {hosts.map(host => (
          <TabsContent key={host.id} value={host.id} accessibilityLabel={host.name} className="engine-steps">
            <div>
              <h3>{host.target}</h3>
              <p>의존성을 설치한 bare React Native 앱이 필요합니다. Node.js 22.13 이상인 22.x, 24.3 이상인 24.x 또는 26 이상, React 19.3.0, React Native 0.89.1, Metro 0.88.2와 @react-native/metro-config 0.89.1을 확인하세요. 아직 npm에 공개되지 않아 로컬에서 Engine을 준비합니다.</p>
              <p>{host.tools}</p>
              <a className="site-focusable play-next" href={host.prerequisites}>빌드 준비물 확인 <ArrowUpRight size={16} aria-hidden /></a>
            </div>
            <div className="engine-commands">
              <CodeBlock title="1. 작업 폴더에서 Engine 빌드" lang="sh" code={`git clone ${ENGINE_URL}.git\ncd unikit-engine\n${host.build}`} defaultWrap />
              <p>새 터미널에서 앱 폴더를 열고 <code>/absolute/path/to</code>를 내 경로로 바꾸세요.</p>
              <CodeBlock title="2. 앱 폴더에서 검사 후 실행" lang="sh" code={host.run} defaultWrap />
              <p>{host.result}</p>
            </div>
            <div><h3>빌드와 패키징</h3></div>
            <div><p>{host.output}</p><a href={host.details} className="play-next site-focusable">{host.name} 상세 문서 <ArrowUpRight size={16} aria-hidden /></a></div>
          </TabsContent>
        ))}
      </Tabs>
      <nav className="engine-next" aria-label="Engine 관련 문서">
        <a className="site-focusable" href="/docs?topic=engine">버전 요구 사항과 문제 해결 <ArrowRight size={17} aria-hidden /></a>
        <a className="site-focusable" href="/docs?topic=platforms">Vite 앱이라면 Tauri로 실행하기 <ArrowRight size={17} aria-hidden /></a>
      </nav>
    </div>
  );
}
