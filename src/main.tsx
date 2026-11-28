import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';

import App from './App';
import { SiteThemeProvider } from './components/site-theme';
import './styles.css';

const root = document.getElementById('root');
if (!root) throw new Error('#root not found — check index.html');

createRoot(root).render(
  <StrictMode>
    <SiteThemeProvider>
      <App />
    </SiteThemeProvider>
  </StrictMode>,
);
