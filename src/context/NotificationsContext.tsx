/**
 * @deprecated This file is kept for backward compatibility.
 * The actual state management has moved to Zustand stores in src/stores/.
 */
export { useNotifications } from '../stores/notificationsStore';
export type { Notification } from '../stores/notificationsStore';

import type { ReactNode } from 'react';
export function NotificationsProvider({ children }: { children: ReactNode }) {
  return children;
}
