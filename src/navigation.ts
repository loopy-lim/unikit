import type { MouseEvent } from 'react';

export function navigateToSection(id: string) {
  if (!document.getElementById(id)) return;
  if (location.hash !== `#${id}`) history.pushState(null, '', `#${id}`);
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
  event.preventDefault();
  onNavigate?.();
  navigateToSection(event.currentTarget.hash.slice(1));
}
