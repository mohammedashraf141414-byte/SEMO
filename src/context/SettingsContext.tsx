/**
 * @deprecated This file is kept for backward compatibility.
 * The actual state management has moved to Zustand stores in src/stores/.
 */
export { useSettings } from '../stores/settingsStore';
export type { StoreSettings } from '../stores/settingsStore';

import type { ReactNode } from 'react';
export function SettingsProvider({ children }: { children: ReactNode }) {
  return children;
}
