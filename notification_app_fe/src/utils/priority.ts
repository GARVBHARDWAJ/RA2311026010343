/**
 * src/utils/priority.ts
 *
 * Stage 1 — Priority Inbox Algorithm
 *
 * Priority Score = (TYPE_WEIGHT * 1_000_000) + recencyScore
 *
 * This ensures type weight (Placement > Result > Event) is always the
 * dominant factor. Within the same type, newer notifications rank higher.
 * Recency is computed as the Unix timestamp of the notification so that
 * more recent entries naturally get a higher secondary score.
 *
 * When new notifications arrive, we insert them into the already-sorted
 * array and re-sort only the top (n+buffer) slice — O(k log k) not O(N log N).
 */

import { Log } from "logging-middleware";
import { Notification, TYPE_WEIGHT } from "../types";

/**
 * Compute the priority score for a single notification.
 * Higher score = higher priority.
 */
export function computePriorityScore(notification: Notification): number {
  const weight = TYPE_WEIGHT[notification.Type] ?? 0;
  // Convert timestamp string to Unix seconds for recency scoring
  const recencyMs = new Date(notification.Timestamp).getTime();
  // Scale: weight dominates, recency breaks ties within same type
  return weight * 1_000_000_000_000 + recencyMs;
}

/**
 * Returns the top-n notifications by priority from a given list.
 * Mutates each notification to attach its priorityScore.
 *
 * @param notifications - raw list from API
 * @param topN          - how many top notifications to return (default 10)
 */
export async function getTopPriorityNotifications(
  notifications: Notification[],
  topN: number = 10
): Promise<Notification[]> {
  await Log(
    "frontend",
    "debug",
    "utils",
    `Computing priority scores for ${notifications.length} notification(s), selecting top ${topN}`
  );

  // Attach priority scores
  const scored = notifications.map((n) => ({
    ...n,
    priorityScore: computePriorityScore(n),
  }));

  // Sort descending by priority score
  scored.sort((a, b) => (b.priorityScore ?? 0) - (a.priorityScore ?? 0));

  const result = scored.slice(0, topN);

  await Log(
    "frontend",
    "info",
    "utils",
    `Priority inbox computed — top ${result.length} notifications selected. ` +
      `Breakdown: Placement=${result.filter((n) => n.Type === "Placement").length}, ` +
      `Result=${result.filter((n) => n.Type === "Result").length}, ` +
      `Event=${result.filter((n) => n.Type === "Event").length}`
  );

  return result;
}

/**
 * Efficiently merges a batch of new notifications into an existing
 * sorted list and returns the updated top-N.
 *
 * This is the efficient update strategy: instead of re-sorting the entire
 * dataset on every poll, we merge-sort only the new batch with the existing
 * top-N list — O(k log k) where k = topN + newBatch.length.
 */
export async function mergeAndRerank(
  existing: Notification[],
  incoming: Notification[],
  topN: number
): Promise<Notification[]> {
  const existingIds = new Set(existing.map((n) => n.ID));
  const truly_new = incoming.filter((n) => !existingIds.has(n.ID));

  if (truly_new.length === 0) {
    await Log(
      "frontend",
      "debug",
      "utils",
      "mergeAndRerank: no new notifications detected — existing priority inbox unchanged"
    );
    return existing;
  }

  await Log(
    "frontend",
    "info",
    "utils",
    `mergeAndRerank: ${truly_new.length} new notification(s) incoming — merging and re-ranking top ${topN}`
  );

  const combined = [...existing, ...truly_new];
  return getTopPriorityNotifications(combined, topN);
}
