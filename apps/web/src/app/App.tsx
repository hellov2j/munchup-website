import { Component, Suspense, lazy, useEffect, type ComponentType, type ReactNode } from 'react';
import { metaFor, findMenuItem, type RouteMatch, type PublicConfig } from '@munchup/content';
import { RouterProvider, useRouter, type Location } from './router.tsx';
import { ConfigProvider, OrderSheetProvider } from './providers.tsx';
import { Header, type HeaderTone } from '../components/navigation/Header.tsx';
import { Footer } from '../components/navigation/Footer.tsx';
import { OrderSheet } from '../components/navigation/OrderSheet.tsx';
import { StickyOrderBar } from '../components/navigation/StickyOrderBar.tsx';
import { Curtain } from '../components/navigation/Curtain.tsx';
import { initSmoothScroll, ScrollTrigger } from '../lib/motion.ts';
import Home from '../pages/Home.tsx';
import NotFound from '../pages/NotFound.tsx';

type Mod = { default: ComponentType };

/** Lazy page that renders synchronously once its chunk has been preloaded (so the curtain never reveals a spinner). */
function page(loader: () => Promise<Mod>) {
  let mod: Mod | null = null;
  const load = () => loader().then((m) => (mod = m));
  const Lazy = lazy(load);
  const C = () => {
    const M = mod?.default;
    return M ? <M /> : <Lazy />;
  };
  return { load, C };
}

const pages = {
  menu: page(() => import('../pages/Menu.tsx')),
  item: page(() => import('../pages/MenuItem.tsx')),
  how: page(() => import('../pages/HowItWorks.tsx')),
  about: page(() => import('../pages/About.tsx')),
  locations: page(() => import('../pages/Locations.tsx')),
  contact: page(() => import('../pages/Contact.tsx')),
  terms: page(() => import('../pages/Legal.tsx').then((m) => ({ default: m.Terms }))),
  privacy: page(() => import('../pages/Legal.tsx').then((m) => ({ default: m.Privacy }))),
};

const headerTone: Record<RouteMatch['name'], HeaderTone> = {
  home: 'light',
  menu: 'dark',
  item: 'dark',
  how: 'light',
  about: 'light',
  locations: 'dark',
  contact: 'light',
  terms: 'dark',
  privacy: 'dark',
  notFound: 'light',
};

export function preload(match: RouteMatch) {
  if (match.name === 'home' || match.name === 'notFound') return Promise.resolve();
  return pages[match.name].load().catch(() => undefined);
}

class ErrorBoundary extends Component<{ children: ReactNode }, { error: boolean }> {
  override state = { error: false };
  static getDerivedStateFromError() {
    return { error: true };
  }
  override componentDidCatch(err: unknown) {
    console.error(err);
  }
  override render() {
    if (this.state.error) {
      return (
        <section className="nf" role="alert">
          <div className="wrap">
            <h1 className="nf__title">Something spilled.</h1>
            <p className="nf__lede">This page hit an error. Reload, or order straight from Swiggy or Zomato while we mop up.</p>
            <p>
              <a className="inline-link inline-link--light" href="/">
                Reload munchUP
              </a>
            </p>
          </div>
        </section>
      );
    }
    return this.props.children;
  }
}

function itemTone(match: RouteMatch): HeaderTone {
  if (match.name !== 'item') return headerTone[match.name];
  const tone = findMenuItem(match.params.slug)?.tone;
  return tone === 'red' || tone === 'blue' ? 'light' : 'dark';
}

function Routes() {
  const { match, location, registerPreload, navId } = useRouter();
  registerPreload(preload);

  useEffect(() => {
    const m = metaFor(location.pathname);
    document.title = m.title;
    document.querySelector('meta[name="description"]')?.setAttribute('content', m.description);
  }, [location.pathname]);

  // Refresh trigger positions once images and fonts settle on each route.
  useEffect(() => {
    const refresh = () => ScrollTrigger.refresh();
    const t = window.setTimeout(refresh, 400);
    void document.fonts?.ready.then(refresh);
    window.addEventListener('load', refresh, { once: true });
    return () => {
      window.clearTimeout(t);
      window.removeEventListener('load', refresh);
    };
  }, [navId]);

  let view: ReactNode;
  switch (match.name) {
    case 'home':
      view = <Home />;
      break;
    case 'notFound':
      view = <NotFound />;
      break;
    default: {
      const P = pages[match.name].C;
      view = <P />;
    }
  }

  return (
    <>
      <Header tone={itemTone(match)} />
      <main id="main" tabIndex={-1} key={location.pathname} className={`route route--${match.name}`}>
        <ErrorBoundary>
          <Suspense fallback={<div className="route-loading" aria-busy="true" />}>{view}</Suspense>
        </ErrorBoundary>
      </main>
      <Footer />
      <StickyOrderBar />
      <OrderSheet />
      <Curtain />
    </>
  );
}

/** `url` and `config` are passed when rendering on the server; the browser reads them from the page. */
export function App({ url, config }: { url?: Location; config?: PublicConfig }) {
  useEffect(() => initSmoothScroll(), []);
  return (
    <ConfigProvider initial={config}>
      <OrderSheetProvider>
        <RouterProvider initial={url}>
          <Routes />
        </RouterProvider>
      </OrderSheetProvider>
    </ConfigProvider>
  );
}
