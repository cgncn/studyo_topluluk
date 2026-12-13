import { createContext, useContext } from 'react';
import type { Startup } from './access';

/**
 * The startup a panel screen works on. A startup user gets their own startup; an admin who opens
 * a startup's panel from Site yönetimi gets it read-only (task 6.8): every write is disabled and
 * a banner says so.
 */
export interface PanelContextValue {
  startup: Startup;
  readOnly: boolean;
  /** Base path of the panel screens: "" for a startup user, "/site/girisimler/<id>" for an admin. */
  base: string;
}

export const PanelContext = createContext<PanelContextValue | null>(null);

export function usePanel(): PanelContextValue {
  const value = useContext(PanelContext);
  if (!value) throw new Error('usePanel outside a startup panel');
  return value;
}
