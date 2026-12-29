import { useSyncExternalStore, type MouseEvent } from 'react';
import { guideHref, readSelection, type SetupSelection } from './guide-links';

function subscribeSearch(notify: () => void) {
  window.addEventListener('popstate', notify);
  window.addEventListener('guide-selection', notify);
  return () => {
    window.removeEventListener('popstate', notify);
    window.removeEventListener('guide-selection', notify);
  };
}

export function usePageSearch() {
  return useSyncExternalStore(subscribeSearch, () => location.search);
}

export function chooseSetup(selection: SetupSelection) {
  history.replaceState(null, '', guideHref('setup', selection));
  window.dispatchEvent(new Event('guide-selection'));
}

export function useNavigationHref() {
  const search = usePageSearch();
  const path = location.pathname.replace(/(?:\.html|\/)$/, '');
  return (href: string) => {
    if ((path !== '/setup' && path !== '/mcp') || (href !== '/setup' && href !== '/mcp')) return href;
    if (path === href) return href + search;
    return guideHref(href === '/setup' ? 'setup' : 'mcp', readSelection(search));
  };
}

export function navigateToSection(id: string) {
  if (!document.getElementById(id)) return;
  const hash = `#${encodeURIComponent(id)}`;
  if (location.hash !== hash) history.pushState(null, '', hash);
  requestAnimationFrame(() => {
    const section = document.getElementById(id);
    if (!section) return;
    const heading = section.matches('main') ? section : section.querySelector<HTMLElement>('[data-section-heading]');
    (heading ?? section).focus({ preventScroll: true });
    section.scrollIntoView();
  });
}

export function followSection(event: MouseEvent<HTMLAnchorElement>, onNavigate?: () => void) {
  if (event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
  const target = event.currentTarget;
  onNavigate?.();
  if (!target.hash || target.pathname !== location.pathname || target.search !== location.search) return;
  const id = decodeURIComponent(target.hash.slice(1));
  if (!document.getElementById(id)) return;
  event.preventDefault();
  navigateToSection(id);
}
