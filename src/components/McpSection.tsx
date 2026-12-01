import { ArrowLeft, ArrowRight, ArrowUpRight, Check, ChevronDown } from 'lucide-react';
import { PRODUCT_LABELS } from '../../packages/mcp/src/scenarios';
import { guideHref, readSelection, setupPrompt } from '../guide-links';
import { followSection } from '../navigation';
import { MCP_PACKAGE, MCP_TOOLS } from '../site';
import { CodeBlock } from './CopyButton';
import { GuidePage } from './GuidePage';

const CLIENTS = [
  { id: 'claude-code', name: 'Claude Code', setup: '프로젝트 루트에서 다음 명령으로 서버를 등록하세요.', verify: '프로젝트 루트에서 claude mcp list를 실행해 unikit-bridge가 연결되어 있는지 확인하세요.' },
  { id: 'cursor', name: 'Cursor', setup: '프로젝트의 .cursor/mcp.json을 여세요. 다른 서버가 있다면 그대로 두고 mcpServers에 unikit-bridge만 추가하세요.', verify: 'Cursor의 MCP 설정을 열어 unikit-bridge와 사용 가능한 도구가 표시되는지 확인하세요.' },
  { id: 'windsurf', name: 'Windsurf', setup: 'MCP 설정에서 원본 설정 파일을 여세요. 기본 경로는 ~/.codeium/windsurf/mcp_config.json입니다. 기존 mcpServers에 unikit-bridge를 추가하세요.', verify: '도구 목록을 새로고침한 뒤 unikit-bridge가 표시되는지 확인하세요.' },
  { id: 'claude-desktop', name: 'Claude Desktop', setup: '설정 → Developer → Edit Config에서 claude_desktop_config.json을 여세요. 기존 mcpServers에 unikit-bridge를 추가하세요.', verify: 'Claude Desktop을 완전히 종료한 뒤 다시 열어 UniKit 도구가 표시되는지 확인하세요.' },
];

export function McpSection() {
  const params = new URLSearchParams(location.search);
  const client = CLIENTS.find(value => value.id === params.get('client')) ?? CLIENTS[0];
  const cli = client.id === 'claude-code';
  const selection = readSelection(location.search);
  const fromGuide = params.has('product');
  const url = fromGuide ? guideHref('mcp', selection) : '/mcp';
  return (
    <GuidePage title="MCP 연결" description="에이전트에서 UniKit 문서와 설치 절차를 조회하세요. MCP 서버 자체는 파일을 바꾸거나 명령을 실행하지 않습니다." sidebar={
      <nav aria-label="클라이언트 선택" className="client-picker"><h2>사용 중인 클라이언트</h2><ul>
        {CLIENTS.map(item => <li key={item.id}><a href={`${url}${fromGuide ? '&' : '?'}client=${item.id}`} className="site-focusable" aria-current={client === item ? 'page' : undefined}>{item.name}{client === item && <Check size={16} aria-hidden />}</a></li>)}
      </ul></nav>
    }>
      <div className="planner-result-title"><div><h2>{client.name}에서 연결하기</h2><p>시작하기 전에 Node.js와 npx를 준비하세요.</p></div></div>
      <a href="#first-request" onClick={followSection} className="detail-link site-focusable">이미 연결했다면 첫 요청으로 <ArrowRight size={16} aria-hidden /></a>
      <ol className="mcp-steps">
        <li><h3>서버 등록</h3><p>{client.setup}</p><CodeBlock title={cli ? '프로젝트 루트' : '기존 설정에 병합'} lang={cli ? 'sh' : 'json'} code={cli ? MCP_PACKAGE.cliCommand : MCP_PACKAGE.stdioJson} defaultWrap /></li>
        <li><h3>연결 확인</h3><p>{client.verify}</p></li>
        <li id="first-request"><h3 data-section-heading tabIndex={-1}>첫 요청</h3><p>{fromGuide ? `${PRODUCT_LABELS[selection.product]} 설치 가이드에서 고른 환경을 반영한 요청입니다.` : '아래 요청을 에이전트에 붙여넣어 설치 전에 필요한 작업을 확인하세요.'} MCP 없이도 <a className="site-focusable underline" href="/llms.txt">공개 설치 문서</a>를 사용할 수 있습니다.</p>
          <CodeBlock title="에이전트에게 보낼 요청" code={setupPrompt(selection)} wrap />
          {fromGuide && <a className="detail-link site-focusable" href={guideHref('setup', selection)}><ArrowLeft size={16} aria-hidden />선택한 설치 가이드로</a>}
        </li>
      </ol>
      <div className="mcp-disclosures"><details>
        <summary className="site-focusable">사용 가능한 도구 {MCP_TOOLS.length}개 <ChevronDown size={16} aria-hidden /></summary>
        <p>설치된 서버에 projectMode 인자가 없으면 최신 절차는 <a className="site-focusable underline" href="/llms.txt">llms.txt</a>에서 확인하세요.</p>
        <ul className="mcp-tools">{MCP_TOOLS.map(tool => <li key={tool.name}><code className="site-mono">{tool.name} {tool.params}</code><p>{tool.description}</p></li>)}</ul>
      </details></div>
      <div className="mcp-links"><a className="detail-link site-focusable" href={MCP_PACKAGE.url}>npm 패키지 <ArrowUpRight size={16} aria-hidden /></a><a className="detail-link site-focusable" href={MCP_PACKAGE.repoUrl}>GitHub <ArrowUpRight size={16} aria-hidden /></a></div>
    </GuidePage>
  );
}
