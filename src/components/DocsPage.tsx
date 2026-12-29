import { useEffect, useMemo, useState, type ComponentProps } from 'react';
import Markdown, { RuleType } from 'markdown-to-jsx';
import { ArrowLeft, ArrowRight, ArrowUpRight, Search } from 'lucide-react';
import { GITHUB_URL, SHELL } from '../site';
import { followSection } from '../navigation';
import { CodeBlock } from './CopyButton';
import { chapterIndex, componentIndex, groups, searchKey, sectionId, topics } from '../docs';
import notesFlow from '../../starter/docs/notes-flow.svg?no-inline';
import './docs-page.css';

const sources = import.meta.glob<string>('../../starter/docs/*.md', {
  query: '?raw',
  import: 'default',
  eager: true,
});
const chapters = topics.map(topic => {
  const source = sources[`../../starter/docs/${topic.id}.md`];
  return { ...topic, source, sections: chapterIndex(topic.id, source) };
});

function DocsSearch() {
  const [query, setQuery] = useState('');
  const term = searchKey(query);
  const results = term ? chapters.flatMap(chapter => chapter.sections
    .filter(section => section.search.includes(term) || (!section.suffix && searchKey(chapter.title).includes(term)))
    .map(section => ({ title: section.title, chapter: chapter.title, href: chapter.href + section.suffix }))) : [];
  return (
    <div className="docs-search" onKeyDown={event => { if (event.key === 'Escape') setQuery(''); }}>
      <label>
        <Search size={16} aria-hidden />
        <input type="search" className="site-focusable" aria-label="문서 본문 검색" placeholder="문서 본문 검색" value={query} onChange={event => setQuery(event.target.value)} />
      </label>
      {term && <div className="docs-results">
        <p role="status">{results.length ? `검색 결과 ${results.length}개` : '검색 결과가 없습니다.'}</p>
        {results.map(result => <a className="site-focusable" key={result.href} href={result.href} onClick={event => followSection(event, () => setQuery(''))}>
          <small>{result.chapter}</small>{result.title}
        </a>)}
      </div>}
    </div>
  );
}

function ArticleLink({ href, ...props }: ComponentProps<'a'>) {
  const chapter = chapters.find((item) => `${item.id}.md` === href);
  return <a className="site-focusable" href={chapter?.href ?? href} {...props} />;
}

function ArticleImage({ src, alt }: ComponentProps<'img'>) {
  const url = src === 'notes-flow.svg' ? notesFlow : src;
  return (
    <a href={url} className="site-focusable">
      <img src={url} alt={alt} className="mx-auto w-full max-w-[39rem]" />
    </a>
  );
}

function Article({ source }: { source: string }) {
  return (
    <Markdown
      options={{
        disableParsingRawHTML: true,
        slugify: sectionId,
        overrides: {
          h2: { props: { tabIndex: -1 } },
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
    if (requested === selected.id) document.querySelector<HTMLElement>('#component-detail h2')?.focus();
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
      <section id="component-detail" aria-label={selected.name}>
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
    if (location.hash) {
      try { document.getElementById(decodeURIComponent(location.hash.slice(1)))?.scrollIntoView(); }
      catch { return; }
    }
  }, [current]);

  const links = groups.map(group => (
    <div key={group.title}>
      <strong>{group.title}</strong>
      {chapters.filter(item => item.group === group.title).map(item => (
        <a key={item.id} className="site-focusable" href={item.href} aria-current={item === current ? 'page' : undefined}>{item.title}</a>
      ))}
    </div>
  ));
  const outline = (
    <>
      {current.id !== 'api' && current.sections.slice(1).map(section => (
        <a key={section.suffix} className="site-focusable" href={section.suffix} onClick={event => {
          const menu = event.currentTarget.closest('details');
          followSection(event, () => { if (menu) menu.open = false; });
        }}>{section.title}</a>
      ))}
      <a className="site-focusable docs-source" href={`${GITHUB_URL}/blob/main/starter/docs/${current.id}.md`}>원문 보기 <ArrowUpRight size={14} aria-hidden /></a>
    </>
  );

  return (
    <div className={`${SHELL} docs-layout`}>
      <nav className="docs-index" aria-label="문서 목차">
        <DocsSearch />
        <details className="docs-picker">
          <summary className="site-focusable">문서 목차 · {current.title}</summary>
          <div className="docs-links">{links}</div>
        </details>
        <div className="docs-links">{links}</div>
      </nav>
      <div className="docs-main">
      <div className="docs-trail"><a className="site-focusable" href="/docs">개발 문서</a><span>/</span>{current.group}</div>
      <details className="docs-local">
        <summary className="site-focusable">{current.id === 'api' ? '문서 원문' : '이 페이지에서'}</summary>
        <nav aria-label="현재 문서의 소제목" className="docs-outline">{outline}</nav>
      </details>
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
      </div>
      <nav className="docs-outline" aria-label="현재 문서의 소제목">
        {current.id !== 'api' && <strong>이 페이지에서</strong>}
        {outline}
      </nav>
    </div>
  );
}
