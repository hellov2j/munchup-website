import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from 'react';
import { buildOrderUrl, type OrderChannel, type PublicConfig, WHATSAPP_MESSAGE } from '@munchup/content';
import { fetchPublicConfig, readInitialConfig } from '../lib/api.ts';

type ConfigValue = {
  config: PublicConfig;
  orderUrl: (channel: OrderChannel, placement: string, opts?: { item?: string; message?: string }) => string;
};

const ConfigContext = createContext<ConfigValue | null>(null);

export function ConfigProvider({ children, initial }: { children: ReactNode; initial?: PublicConfig }) {
  const [config, setConfig] = useState<PublicConfig>(() => initial ?? readInitialConfig());

  useEffect(() => {
    if (document.getElementById('public-config')) return; // server already injected it
    const ac = new AbortController();
    void fetchPublicConfig(ac.signal).then((c) => c && setConfig(c));
    return () => ac.abort();
  }, []);

  const orderUrl = useCallback<ConfigValue['orderUrl']>(
    (channel, placement, opts = {}) =>
      buildOrderUrl(config.orderLinks[channel], channel, { content: opts.item ? `${placement}-${opts.item}` : placement }, opts.message ?? WHATSAPP_MESSAGE),
    [config],
  );

  const value = useMemo(() => ({ config, orderUrl }), [config, orderUrl]);
  return <ConfigContext.Provider value={value}>{children}</ConfigContext.Provider>;
}

export function useConfig() {
  const ctx = useContext(ConfigContext);
  if (!ctx) throw new Error('useConfig outside ConfigProvider');
  return ctx;
}

type SheetValue = { open: (placement: string) => void; close: () => void; isOpen: boolean; placement: string };
const SheetContext = createContext<SheetValue | null>(null);

export function OrderSheetProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState<{ isOpen: boolean; placement: string }>({ isOpen: false, placement: 'header' });
  const open = useCallback((placement: string) => setState({ isOpen: true, placement }), []);
  const close = useCallback(() => setState((s) => ({ ...s, isOpen: false })), []);
  const value = useMemo(() => ({ ...state, open, close }), [state, open, close]);
  return <SheetContext.Provider value={value}>{children}</SheetContext.Provider>;
}

export function useOrderSheet() {
  const ctx = useContext(SheetContext);
  if (!ctx) throw new Error('useOrderSheet outside OrderSheetProvider');
  return ctx;
}
