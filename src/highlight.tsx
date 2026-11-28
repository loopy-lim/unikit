import { Fragment, type ReactNode } from 'react';

type TokenKind = 'comment' | 'string' | 'keyword' | 'function' | 'type' | 'number';

const TOKEN_COLOR: Record<TokenKind, string> = {
  comment: 'var(--syn-comment)',
  string: 'var(--syn-string)',
  keyword: 'var(--syn-keyword)',
  function: 'var(--syn-function)',
  type: 'var(--syn-type)',
  number: 'var(--syn-number)',
};

const SH_COMMANDS = new Set([
  'bun',
  'bunx',
  'git',
  'cd',
  'claude',
  'npx',
  'unikit',
  'scriptca',
  'test',
  'echo',
  'rustc',
  'clang',
  'curl',
  'sudo',
  'apt',
]);

const JS_KEYWORDS = new Set([
  'const',
  'let',
  'var',
  'return',
  'function',
  'export',
  'import',
  'from',
  'if',
  'else',
]);

const JS_BUILTINS = new Set(['require', 'module', 'exports', '__dirname']);

function span(key: number, kind: TokenKind | null, text: string): ReactNode {
  if (!kind) return <Fragment key={key}>{text}</Fragment>;
  return (
    <span key={key} style={{ color: TOKEN_COLOR[kind], fontStyle: kind === 'comment' ? 'italic' : undefined }}>
      {text}
    </span>
  );
}

function tokenizeLine(line: string, pattern: RegExp, classify: (match: RegExpExecArray) => TokenKind | null): ReactNode {
  const out: ReactNode[] = [];
  let lastIndex = 0;
  let key = 0;
  pattern.lastIndex = 0;

  let match: RegExpExecArray | null;
  while ((match = pattern.exec(line)) !== null) {
    if (match.index > lastIndex) {
      out.push(<Fragment key={key++}>{line.slice(lastIndex, match.index)}</Fragment>);
    }
    out.push(span(key++, classify(match), match[0]));
    lastIndex = match.index + match[0].length;
  }

  if (lastIndex < line.length) {
    out.push(<Fragment key={key++}>{line.slice(lastIndex)}</Fragment>);
  }
  return out;
}

function highlightShellLine(line: string): ReactNode {
  const pattern = /(#.*$)|('(?:\\.|[^'])*'|"(?:\\.|[^"])*")|(\s--?[a-zA-Z0-9-]+)|(\b[a-zA-Z0-9_-]+\b)|(&&|\|\|)/g;
  return tokenizeLine(line, pattern, (m) => {
    if (m[1]) return 'comment';
    if (m[2]) return 'string';
    if (m[3]) return 'type';
    if (m[4]) return SH_COMMANDS.has(m[4]) ? 'function' : null;
    if (m[5]) return 'keyword';
    return null;
  });
}

function highlightCssLine(line: string): ReactNode {
  const pattern = /(\/\*.*?\*\/)|('(?:\\.|[^'])*'|"(?:\\.|[^"])*")|(@[a-z-]+)|(:root|\.dark\b)|(\b[a-z-]+(?=\s*\())/g;
  return tokenizeLine(line, pattern, (m) => {
    if (m[1]) return 'comment';
    if (m[2]) return 'string';
    if (m[3]) return 'keyword';
    if (m[4]) return 'type';
    if (m[5]) return 'function';
    return null;
  });
}

function highlightJsLine(line: string): ReactNode {
  const pattern = /(\/\/.*$)|('(?:\\.|[^'])*'|"(?:\\.|[^"])*"|`(?:\\.|[^`])*`)|(\b\d+(?:\.\d+)?\b)|(\b[a-zA-Z_$][a-zA-Z0-9_$]*\b)/g;
  return tokenizeLine(line, pattern, (m) => {
    if (m[1]) return 'comment';
    if (m[2]) return 'string';
    if (m[3]) return 'number';
    if (m[4]) {
      if (JS_KEYWORDS.has(m[4])) return 'keyword';
      if (JS_BUILTINS.has(m[4])) return 'type';
    }
    return null;
  });
}

function highlightJsonLine(line: string): ReactNode {
  const pattern = /("(?:\\.|[^"])*")(\s*:)|("(?:\\.|[^"])*")|(\b(?:true|false|null)\b)|(-?\b\d+(?:\.\d+)?\b)/g;
  return tokenizeLine(line, pattern, (m) => {
    if (m[1]) return 'type';
    if (m[3]) return 'string';
    if (m[4]) return 'keyword';
    if (m[5]) return 'number';
    return null;
  });
}

/** 정적 코드 스니펫 구문 강조 — dangerouslySetInnerHTML 없이 React 노드로 변환한다. */
export function highlightCode(code: string, lang?: string): ReactNode {
  const normalized = (lang ?? '').toLowerCase();
  let renderLine: ((line: string) => ReactNode) | null = null;
  if (normalized === 'sh' || normalized === 'bash' || normalized === 'shell') {
    renderLine = highlightShellLine;
  } else if (normalized === 'css') {
    renderLine = highlightCssLine;
  } else if (normalized === 'js' || normalized === 'ts' || normalized === 'tsx') {
    renderLine = highlightJsLine;
  } else if (normalized === 'json') {
    renderLine = highlightJsonLine;
  }

  if (!renderLine) return code;
  const lines = code.split('\n');
  return lines.map((line, index) => (
    <Fragment key={index}>
      {renderLine(line)}
      {index < lines.length - 1 ? '\n' : null}
    </Fragment>
  ));
}
