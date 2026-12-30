import { renderToString } from 'react-dom/server';
import { matchRoute, type PublicConfig } from '@munchup/content';
import { App, preload } from './app/App.tsx';

/** Server render for the Node server: returns the app HTML for one URL. */
export async function render(pathname: string, search: string, config: PublicConfig): Promise<string> {
  await preload(matchRoute(pathname));
  return renderToString(<App url={{ pathname, search, hash: '' }} config={config} />);
}
