import { createContext, useCallback, useContext, useEffect, useLayoutEffect, useMemo, useRef, useState, type AnchorHTMLAttributes, type MouseEvent, type ReactNode } from 'react';
import { matchRoute, normalizePath, type RouteMatch } from '@munchup/content';

export type Location = { pathname: string; search: string; hash: string };

export type TransitionController = {
  cover: () => Promise<void>;
  reveal: () => Promise<void>;
};

type RouterValue = {
  location: Location;
  match: RouteMatch;
  navigate: (to: string, opts?: { replace?: boolean; transition?: boolean }) => void;
  setSearch: (params: URLSearchParams) => void;
  registerTransition: (c: TransitionController | null) => void;
  registerPreload: (fn: (match: RouteMatch) => Promise<unknown>) => void;
  /** Bumps after every committed navigation; pages use it to run route-level effects. */
  navId: number;
};

const RouterContext = createContext<RouterValue | null>(null);

const read = (): Location => ({ pathname: normalizePath(window.location.pathname), search: window.location.search, hash: window.location.hash });

export function RouterProvider({ children, onNavigated, initial }: { children: ReactNode; onNavigated?: (loc: Location) => void; initial?: Location }) {
  const [location, setLocation] = useState<Location>(() => initial ?? read());
  const [navId, setNavId] = useState(0);
  const transition = useRef<TransitionController | null>(null);
  const preload = useRef<(m: RouteMatch) => Promise<unknown>>(() => Promise.resolve());
  const busy = useRef(false);
  const pendingReveal = useRef(false);

  useEffect(() => {
    if ('scrollRestoration' in history) history.scrollRestoration = 'manual';
    const onPop = () => {
      const next = read();
      void preload.current(matchRoute(next.pathname)).then(() => {
        setLocation(next);
        setNavId((n) => n + 1);
      });
    };
    window.addEventListener('popstate', onPop);
    return () => window.removeEventListener('popstate', onPop);
  }, []);

  const navigate = useCallback<RouterValue['navigate']>((to, opts = {}) => {
    const url = new URL(to, window.location.href);
    if (url.origin !== window.location.origin) {
      window.location.href = to;
      return;
    }
    const next: Location = { pathname: normalizePath(url.pathname), search: url.search, hash: url.hash };
    const current = read();
    const samePage = next.pathname === current.pathname;
    if (samePage && next.search === current.search) {
      if (next.hash) document.querySelector(next.hash)?.scrollIntoView({ behavior: 'smooth' });
      else window.scrollTo({ top: 0, behavior: 'smooth' });
      return;
    }
    if (busy.current) return;
    const useCurtain = opts.transition !== false && !samePage && transition.current;
    const commit = () => {
      history[opts.replace ? 'replaceState' : 'pushState'](null, '', next.pathname + next.search + next.hash);
      setLocation(next);
      if (!samePage) {
        setNavId((n) => n + 1);
        pendingReveal.current = !!useCurtain;
      }
    };
    if (!useCurtain) {
      void preload.current(matchRoute(next.pathname)).then(commit);
      return;
    }
    busy.current = true;
    void Promise.all([transition.current!.cover(), preload.current(matchRoute(next.pathname))]).then(commit, commit);
  }, []);

  // After a route commits (children have mounted and created their ScrollTriggers), reveal.
  useLayoutEffect(() => {
    if (navId === 0) return;
    document.documentElement.classList.add('is-nav');
    onNavigated?.(location);
    if (pendingReveal.current && transition.current) {
      pendingReveal.current = false;
      void transition.current.reveal().finally(() => {
        busy.current = false;
      });
    } else {
      busy.current = false;
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [navId]);

  const setSearch = useCallback((params: URLSearchParams) => {
    const s = params.toString();
    const loc = read();
    const nextSearch = s ? `?${s}` : '';
    history.replaceState(null, '', loc.pathname + nextSearch + loc.hash);
    setLocation({ ...loc, search: nextSearch });
  }, []);

  const value = useMemo<RouterValue>(
    () => ({
      location,
      match: matchRoute(location.pathname),
      navigate,
      setSearch,
      navId,
      registerTransition: (c) => {
        transition.current = c;
      },
      registerPreload: (fn) => {
        preload.current = fn;
      },
    }),
    [location, navigate, setSearch, navId],
  );

  return <RouterContext.Provider value={value}>{children}</RouterContext.Provider>;
}

export function useRouter() {
  const ctx = useContext(RouterContext);
  if (!ctx) throw new Error('useRouter outside RouterProvider');
  return ctx;
}

type LinkProps = AnchorHTMLAttributes<HTMLAnchorElement> & { to: string; children: ReactNode };

export function Link({ to, onClick, children, ...rest }: LinkProps) {
  const { navigate, location } = useRouter();
  const handle = (e: MouseEvent<HTMLAnchorElement>) => {
    onClick?.(e);
    if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || rest.target === '_blank') return;
    e.preventDefault();
    navigate(to);
  };
  const path = normalizePath(new URL(to, 'http://x').pathname);
  const current = path === location.pathname ? 'page' : undefined;
  return (
    <a href={to} onClick={handle} aria-current={rest['aria-current'] ?? current} {...rest}>
      {children}
    </a>
  );
}

/** True when the current path is `path` or below it (for nav highlighting). */
export function useIsActive(path: string) {
  const { location } = useRouter();
  return path === '/' ? location.pathname === '/' : location.pathname === path || location.pathname.startsWith(path + '/');
}
