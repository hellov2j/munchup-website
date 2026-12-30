import { StrictMode } from 'react';
import { createRoot, hydrateRoot } from 'react-dom/client';
import { App, preload } from './app/App.tsx';
import { matchRoute } from '@munchup/content';
import './styles/tokens.css';
import './styles/globals.css';
import './styles/components.css';
import './styles/sections.css';
import './styles/pages.css';
import 'lenis/dist/lenis.css';

const root = document.getElementById('root')!;
// Load the current route's chunk before the first render so the footer never flashes above an empty page.
// The server renders HTML for every route; hydrate it. Static hosting without SSR falls back to a client render.
void preload(matchRoute(window.location.pathname)).finally(() => {
  const app = (
    <StrictMode>
      <App />
    </StrictMode>
  );
  if (root.firstElementChild) hydrateRoot(root, app);
  else createRoot(root).render(app);
});
