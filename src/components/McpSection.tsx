import { ArrowUpRight, ChevronDown, RadioTower } from 'lucide-react';
import { LINK_BTN, MCP_PACKAGE, MCP_TOOLS, SHELL } from '../site';
import { CodeBlock } from './CopyButton';

const CLIENTS = [
  { name: 'Cursor', instructions: '프로젝트에서 `.cursor/mcp.json`을 열고 기존 `mcpServers` 항목에 UniKit을 추가합니다. Cursor의 MCP 설정에서 서버와 도구가 표시되는지 확인하세요.' },
  { name: 'Windsurf', instructions: 'Windsurf MCP 설정에서 원본 설정 파일을 엽니다. 기본 경로는 `~/.codeium/windsurf/mcp_config.json`입니다. 기존 `mcpServers`에 병합하고 도구 목록을 새로고침하세요.' },
  { name: 'Claude Desktop', instructions: '설정의 Developer 메뉴에서 Edit Config를 눌러 `claude_desktop_config.json`을 엽니다. 기존 `mcpServers`에 병합하고 앱을 완전히 종료한 뒤 다시 엽니다.' },
];

function clientInstructions(instructions: string) {
  return instructions.split(/(`[^`]+`)/g).map((part, index) => part.startsWith('`') ? <code key={index} className="inline-code site-mono">{part.slice(1, -1)}</code> : part);
}

export function McpSection() {
  return (
    <section id="mcp" className="landing-section mcp-section">
      <div className={`${SHELL} mcp-layout`}>
        <div className="section-intro">
          <p className="section-kicker site-mono">04 / MCP</p>
          <h2 className="section-title" data-section-heading tabIndex={-1}>에이전트에게 설치 플랜을 요청하세요.</h2>
          <p>MCP는 UniKit 사용법과 프로젝트별 설치 플랜을 반환합니다. 서버가 앱에 파일을 쓰거나 설치를 실행하지는 않습니다.</p>
          <div className="mcp-links">
            <a className={LINK_BTN} href="/llms.txt">llms.txt</a>
            <a className={LINK_BTN} href={MCP_PACKAGE.url}>npm <ArrowUpRight className="size-4" aria-hidden /></a>
            <a className={LINK_BTN} href={MCP_PACKAGE.repoUrl}>GitHub <ArrowUpRight className="size-4" aria-hidden /></a>
          </div>
        </div>
        <div className="mcp-panel">
          <div className="mcp-panel-heading"><RadioTower className="size-5" aria-hidden /><h3>Claude Code 연결</h3></div>
          <p>Node.js와 npx를 준비한 뒤, Claude Code를 사용할 프로젝트 루트에서 등록합니다.</p>
          <CodeBlock code={MCP_PACKAGE.cliCommand} lang="sh" title="프로젝트 루트 · 서버 등록" />
          <p><code className="inline-code site-mono">claude mcp list</code>에 <code className="inline-code site-mono">unikit-bridge</code>가 나타나는지 확인하세요.</p>
          <CodeBlock title="첫 요청 예시" code="이 Vite 프로젝트에 UniKit UI를 추가하는 플랜을 보여줘. plan_setup이 projectMode를 지원하지 않으면 https://unikit.ll3.kr/llms.txt의 브라우저·기존 앱 절차를 읽어줘. 아직 파일은 변경하지 마." wrap />
          <div className="mcp-disclosures">
            <details>
              <summary className="site-focusable">다른 클라이언트 연결 <ChevronDown className="size-4" aria-hidden /></summary>
              <div className="mcp-details">
                <ul>
                  {CLIENTS.map(client => <li key={client.name}><strong>{client.name}</strong><p>{clientInstructions(client.instructions)}</p></li>)}
                </ul>
                <CodeBlock code={MCP_PACKAGE.stdioJson} lang="json" title="공통 stdio 설정 · 기존 설정에 병합" />
                <p>연결 후 클라이언트에서 UniKit 도구가 표시되는지 확인합니다.</p>
              </div>
            </details>
            <details>
              <summary className="site-focusable">사용 가능한 도구 {MCP_TOOLS.length}개 <ChevronDown className="size-4" aria-hidden /></summary>
              <p>설치된 서버에 <code className="inline-code site-mono">projectMode</code> 인자가 없으면 최신 설치 절차는 <a className="site-focusable underline" href="/llms.txt">llms.txt</a>를 기준으로 확인하세요.</p>
              <ul className="mcp-tools">
                {MCP_TOOLS.map(tool => <li key={tool.name}><code className="site-mono">{tool.name} {tool.params}</code><p>{tool.description}</p></li>)}
              </ul>
            </details>
          </div>
        </div>
      </div>
    </section>
  );
}
