/**
 * src/state/notificationStore.ts
 * Simple in-memory state store using React context pattern.
 * Manages all notifications, read status, and priority inbox state.
 */

import { createContext, useContext } from "react";
import { Notification } from "../types";

export interface NotificationStore {
  allNotifications: Notification[];
  priorityInbox: Notification[];
  topN: number;
  isLoading: boolean;
  error: string | null;
  lastFetched: Date | null;
  // actions
  setTopN: (n: number) => void;
  markAsRead: (id: string) => void;
  markAllRead: () => void;
  refresh: () => void;
}

export const NotificationContext = createContext<NotificationStore | null>(
  null
);

export function useNotificationStore(): NotificationStore {
  const ctx = useContext(NotificationContext);
  if (!ctx) {
    throw new Error(
      "useNotificationStore must be used within NotificationProvider"
    );
  }
  return ctx;
}
