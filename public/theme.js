try {
  const root = document.documentElement;
  root.classList.toggle('dark', localStorage.getItem('unikit-theme') !== 'light');
  const radius = localStorage.getItem('unikit-theme-radius');
  if (['0rem', '0.3rem', '0.5rem', '0.75rem', '1rem'].includes(radius)) root.style.setProperty('--radius', radius);
} catch {
  document.documentElement.classList.add('dark');
}
