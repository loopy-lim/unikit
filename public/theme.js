try {
  const root = document.documentElement;
  const scheme = localStorage.getItem('unikit-theme');
  root.classList.toggle('dark', scheme ? scheme === 'dark' : matchMedia('(prefers-color-scheme: dark)').matches);
  const radius = localStorage.getItem('unikit-theme-radius');
  if (['0rem', '0.3rem', '0.5rem', '0.75rem', '1rem'].includes(radius)) root.style.setProperty('--radius', radius);
} catch {
  document.documentElement.classList.toggle('dark', matchMedia('(prefers-color-scheme: dark)').matches);
}
