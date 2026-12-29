import { useEffect, useRef, useState } from 'react';
import { ArrowDownRight, ArrowUpRight, Search, X } from 'lucide-react';
import { Kbd } from '@unikit-bridge/ui';
import { followSection, useNavigationHref } from '../navigation';
import { PROJECTS, SECTIONS } from '../site';
import { topics } from '../docs';
import { useSiteTheme } from './site-theme';

export function CommandPaletteTrigger() {
  const { setCommandOpen } = useSiteTheme();
  const [shortcut, setShortcut] = useState('Ctrl K');
  useEffect(() => {
    if (/Mac|iPhone|iPad/.test(navigator.platform)) setShortcut('⌘ K');
  }, []);

  return (
    <button type="button" onClick={() => setCommandOpen(true)} aria-label="빠른 탐색 열기" aria-keyshortcuts="Control+K Meta+K" className="site-focusable command-trigger">
      <Search className="size-4" aria-hidden />
      <span className="hidden sm:inline">검색</span>
      <Kbd className="hidden xl:inline-flex">{shortcut}</Kbd>
    </button>
  );
}

export function CommandPalette({ open, onOpenChange }: { open: boolean; onOpenChange: (open: boolean) => void }) {
  const href = useNavigationHref();
  const dialog = useRef<HTMLDialogElement>(null);
  const input = useRef<HTMLInputElement>(null);
  const results = useRef<HTMLUListElement>(null);
  const [query, setQuery] = useState('');

  useEffect(() => {
    const element = dialog.current;
    if (!element) return;
    if (open && !element.open) {
      setQuery('');
      element.showModal();
      input.current?.focus();
    } else if (!open && element.open) {
      element.close();
    }
  }, [open]);

  const terms = query.trim().toLocaleLowerCase().split(/\s+/);
  const matches = (label: string, keywords: readonly string[]) => terms.every(term => `${label} ${keywords.join(' ')}`.toLocaleLowerCase().includes(term));
  const sections = SECTIONS.filter(item => matches(item.label, item.keywords));
  const projects = PROJECTS.filter(project => matches(project.name, [project.role, project.runtime, '문서', 'docs']));
  const documents = query.trim() ? topics.filter(topic => matches(topic.title, [topic.group, topic.id, '개발 문서 docs'])) : [];
  const llms = matches('llms.txt', ['설치 문서', 'agent', '레시피']);

  return (
    <dialog ref={dialog} className="command-dialog" aria-labelledby="command-title" onCancel={event => { event.preventDefault(); onOpenChange(false); }} onClick={event => { if (event.target === event.currentTarget) onOpenChange(false); }}>
      <div className="command-dialog-inner">
        <header>
          <h2 id="command-title">UniKit 빠른 탐색</h2>
          <button type="button" className="site-focusable" onClick={() => onOpenChange(false)} aria-label="빠른 탐색 닫기"><X className="size-5" aria-hidden /></button>
        </header>
        <label className="command-input"><Search className="size-4" aria-hidden /><span className="sr-only">섹션 또는 제품 검색</span><input ref={input} type="search" value={query} onChange={event => setQuery(event.currentTarget.value)} placeholder="섹션 또는 제품 검색" className="site-focusable" onKeyDown={event => {
          if (event.nativeEvent.isComposing || event.keyCode === 229) return;
          const first = results.current?.querySelector<HTMLAnchorElement>('a');
          if (!first || (event.key !== 'ArrowDown' && event.key !== 'Enter')) return;
          event.preventDefault();
          if (event.key === 'ArrowDown') first.focus();
          else first.click();
        }} /></label>
        <ul ref={results} className="command-results">
          {sections.map(section => (
            <li key={section.id}><a className="site-focusable" href={href(section.href)} onClick={event => followSection(event, () => {
              dialog.current?.close();
              onOpenChange(false);
            })}>{section.label}<ArrowDownRight className="size-4" aria-hidden /></a></li>
          ))}
          {documents.map(topic => (
            <li key={topic.id}><a className="site-focusable" href={topic.href}>문서 · {topic.title}<ArrowDownRight className="size-4" aria-hidden /></a></li>
          ))}
          {projects.map(project => (
            <li key={project.id}><a className="site-focusable" href={project.docs}>{project.name} 제품 문서 <ArrowUpRight className="size-4" aria-hidden /></a></li>
          ))}
          {llms && <li><a className="site-focusable" href="/llms.txt">llms.txt <ArrowUpRight className="size-4" aria-hidden /></a></li>}
          {!sections.length && !projects.length && !documents.length && !llms && <li className="command-empty" role="status">일치하는 항목이 없습니다.</li>}
        </ul>
      </div>
    </dialog>
  );
}
