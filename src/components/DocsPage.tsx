import { useEffect, useMemo, useState, type ComponentProps } from 'react';
import Markdown, { RuleType } from 'markdown-to-jsx';
import { ArrowLeft, ArrowRight } from 'lucide-react';
import { GuidePage } from './GuidePage';
import { CodeBlock } from './CopyButton';
import { componentIndex, searchKey, topics } from '../docs';
import notesFlow from '../../starter/docs/notes-flow.svg?no-inline';
import './docs-page.css';

const sources = import.meta.glob<string>('../../starter/docs/*.md', {
  query: '?raw',
  import: 'default',
  eager: true,
});
const chapters = topics.map((topic) => ({ ...topic, source: sources[`../../starter/docs/${topic.id}.md`] }));

function ArticleLink({ href, ...props }: ComponentProps<'a'>) {
  const chapter = chapters.find((item) => `${item.id}.md` === href);
  return <a className="site-focusable" href={chapter?.href ?? href} {...props} />;
}

function ArticleImage({ src, alt }: ComponentProps<'img'>) {
  const url = src === 'notes-flow.svg' ? notesFlow : src;
  return (
    <a href={url} className="site-focusable">
      <img src={url} alt={alt} className="w-full" />
    </a>
  );
}

function Article({ source }: { source: string }) {
  return (
    <Markdown
      options={{
        disableParsingRawHTML: true,
        overrides: {
          h1: { component: 'h2' },
          h2: { component: 'h3' },
          h3: { component: 'h4' },
          a: ArticleLink,
          img: ArticleImage,
        },
        renderRule(nextRule, node, _render, state) {
          if (node.type !== RuleType.codeBlock) return nextRule();
          if (node.lang === 'text')
            return (
              <pre key={state.key} className="docs-flow site-mono site-focusable" tabIndex={0}>
                {node.text}
              </pre>
            );
          return (
            <CodeBlock
              key={state.key}
              code={node.text}
              lang={node.lang}
              title={node.lang === 'sh' ? '터미널' : node.lang}
              defaultWrap
            />
          );
        },
      }}
    >
      {source}
    </Markdown>
  );
}

function ComponentApi({ source }: { source: string }) {
  const [query, setQuery] = useState('');
  const { intro, entries } = useMemo(() => componentIndex(source), [source]);
  const requested = new URLSearchParams(location.search).get('component');
  const selected = entries.find((entry) => entry.id === requested) ?? entries[0];
  useEffect(() => {
    if (requested === selected.id) document.getElementById('component-detail')?.focus();
  }, [requested, selected.id]);
  const term = searchKey(query);
  const results = entries.filter((entry) => entry.search.includes(term));
  return (
    <>
      <Article source={intro} />
      <div className="api-browser">
        <label>
          컴포넌트·속성 검색
          <input
            type="search"
            className="site-focusable"
            value={query}
            placeholder="예: Input, onCheckedChange"
            onChange={(event) => setQuery(event.target.value)}
          />
        </label>
        <nav aria-label="컴포넌트 목록">
          {results.map((entry) => (
            <a
              className="site-focusable"
              key={entry.id}
              aria-current={entry === selected ? 'page' : undefined}
              href={`/docs?topic=api&component=${encodeURIComponent(entry.id)}`}
            >
              {entry.name}
            </a>
          ))}
          {!results.length && <p role="status">일치하는 항목이 없습니다. 다른 이름이나 속성을 입력하세요.</p>}
        </nav>
      </div>
      <section id="component-detail" tabIndex={-1} aria-label={selected.name}>
        <Article source={selected.section} />
      </section>
    </>
  );
}

export default function DocsPage() {
  const topic = new URLSearchParams(location.search).get('topic');
  const index = Math.max(
    0,
    chapters.findIndex((chapter) => chapter.id === topic),
  );
  const current = chapters[index];
  const previous = chapters[index - 1];
  const next = chapters[index + 1];
  useEffect(() => {
    document.title = `${current.title} — UniKit 개발 문서`;
  }, [current]);

  const sidebar = (
    <nav className="docs-index" aria-label="문서 목차">
      <label className="docs-picker">
        문서 목차
        <select
          className="site-focusable"
          value={current.href}
          onChange={(event) => location.assign(event.currentTarget.value)}
        >
          {chapters.map((item) => (
            <option value={item.href} key={item.id}>
              {item.title}
            </option>
          ))}
        </select>
      </label>
      <div className="docs-links">
        {chapters.map((item) => (
          <a
            key={item.id}
            className="site-focusable"
            href={item.href}
            aria-current={item === current ? 'page' : undefined}
          >
            {item.title}
          </a>
        ))}
      </div>
    </nav>
  );

  return (
    <GuidePage
      title="개발 문서"
      description="웹에서 첫 앱을 만들고, 필요한 플랫폼과 코어를 추가하세요."
      sidebar={sidebar}
    >
      <article className="docs-article" lang="ko">
        {current.id === 'api' ? <ComponentApi source={current.source} /> : <Article source={current.source} />}
      </article>
      <nav className="docs-pager" aria-label="문서 이동">
        {previous && (
          <a className="site-focusable" href={previous.href} rel="prev">
            <ArrowLeft aria-hidden size={16} />
            {previous.title}
          </a>
        )}
        {next && (
          <a className="site-focusable" href={next.href} rel="next">
            {next.title}
            <ArrowRight aria-hidden size={16} />
          </a>
        )}
      </nav>
    </GuidePage>
  );
}
