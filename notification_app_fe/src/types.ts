/**
 * src/types.ts — shared type definitions for the notification app
 */

export type NotificationType = "Placement" | "Result" | "Event";

export interface Notification {
  ID: string;
  Type: NotificationType;
  Message: string;
  Timestamp: string;
  // computed fields (not from API)
  isRead?: boolean;
  priorityScore?: number;
}

export interface NotificationsResponse {
  notifications: Notification[];
}

/**
 * Priority weight mapping — Placement > Result > Event
 */
export const TYPE_WEIGHT: Record<NotificationType, number> = {
  Placement: 3,
  Result: 2,
  Event: 1,
};
