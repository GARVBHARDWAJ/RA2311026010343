/**
 * src/hooks/useNotifications.ts
 * Custom hook that drives the notification fetch cycle,
 * priority ranking, and read-state tracking.
 */

import { useCallback, useEffect, useReducer, useRef } from "react";
import { Log } from "logging-middleware";
import { fetchNotifications } from "../api/notifications";
import { mergeAndRerank } from "../utils/priority";
import { Notification } from "../types";

interface State {
  allNotifications: Notification[];
  priorityInbox: Notification[];
  topN: number;
  isLoading: boolean;
  error: string | null;
  lastFetched: Date | null;
}

type Action =
  | { type: "FETCH_START" }
  | { type: "FETCH_SUCCESS"; payload: { all: Notification[]; priority: Notification[] } }
  | { type: "FETCH_ERROR"; payload: string }
  | { type: "SET_TOP_N"; payload: number }
  | { type: "MARK_READ"; payload: string }
  | { type: "MARK_ALL_READ" };

function reducer(state: State, action: Action): State {
  switch (action.type) {
    case "FETCH_START":
      return { ...state, isLoading: true, error: null };

    case "FETCH_SUCCESS":
      return {
        ...state,
        isLoading: false,
        allNotifications: action.payload.all,
        priorityInbox: action.payload.priority,
        lastFetched: new Date(),
        error: null,
      };

    case "FETCH_ERROR":
      return { ...state, isLoading: false, error: action.payload };

    case "SET_TOP_N":
      return { ...state, topN: action.payload };

    case "MARK_READ":
      return {
        ...state,
        allNotifications: state.allNotifications.map((n) =>
          n.ID === action.payload ? { ...n, isRead: true } : n
        ),
        priorityInbox: state.priorityInbox.map((n) =>
          n.ID === action.payload ? { ...n, isRead: true } : n
        ),
      };

    case "MARK_ALL_READ":
      return {
        ...state,
        allNotifications: state.allNotifications.map((n) => ({
          ...n,
          isRead: true,
        })),
        priorityInbox: state.priorityInbox.map((n) => ({
          ...n,
          isRead: true,
        })),
      };

    default:
      return state;
  }
}

const POLL_INTERVAL_MS = 30_000; // re-fetch every 30 seconds

export function useNotifications() {
  const [state, dispatch] = useReducer(reducer, {
    allNotifications: [],
    priorityInbox: [],
    topN: 10,
    isLoading: false,
    error: null,
    lastFetched: null,
  });

  const topNRef = useRef(state.topN);
  topNRef.current = state.topN;

  const currentPriorityRef = useRef<Notification[]>([]);
  currentPriorityRef.current = state.priorityInbox;

  const loadNotifications = useCallback(async (isPolling = false) => {
    if (!isPolling) {
      dispatch({ type: "FETCH_START" });
      await Log(
        "frontend",
        "info",
        "hook",
        "useNotifications: initial fetch triggered — loading state set"
      );
    } else {
      await Log(
        "frontend",
        "debug",
        "hook",
        "useNotifications: polling cycle triggered — checking for new notifications"
      );
    }

    try {
      const raw = await fetchNotifications();

      // Attach initial read status
      const withReadStatus: Notification[] = raw.map((n) => ({
        ...n,
        isRead: false,
      }));

      const priority = await mergeAndRerank(
        isPolling ? currentPriorityRef.current : [],
        withReadStatus,
        topNRef.current
      );

      dispatch({
        type: "FETCH_SUCCESS",
        payload: { all: withReadStatus, priority },
      });

      await Log(
        "frontend",
        "info",
        "hook",
        `useNotifications: state updated — ${withReadStatus.length} total, ${priority.length} in priority inbox`
      );
    } catch (err) {
      const msg = err instanceof Error ? err.message : String(err);
      dispatch({ type: "FETCH_ERROR", payload: msg });
      await Log(
        "frontend",
        "error",
        "hook",
        `useNotifications: fetch failed — ${msg}`
      );
    }
  }, []);

  // Initial fetch
  useEffect(() => {
    Log(
      "frontend",
      "info",
      "hook",
      "useNotifications mounted — initiating first data fetch"
    );
    loadNotifications(false);
  }, [loadNotifications]);

  // Polling
  useEffect(() => {
    const interval = setInterval(() => {
      loadNotifications(true);
    }, POLL_INTERVAL_MS);

    return () => {
      clearInterval(interval);
      Log(
        "frontend",
        "debug",
        "hook",
        "useNotifications unmounted — polling interval cleared"
      );
    };
  }, [loadNotifications]);

  // Re-rank when topN changes
  useEffect(() => {
    if (state.allNotifications.length === 0) return;

    (async () => {
      await Log(
        "frontend",
        "info",
        "hook",
        `useNotifications: topN changed to ${state.topN} — re-ranking priority inbox`
      );
      const priority = await mergeAndRerank(
        [],
        state.allNotifications,
        state.topN
      );
      dispatch({
        type: "FETCH_SUCCESS",
        payload: { all: state.allNotifications, priority },
      });
    })();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [state.topN]);

  const setTopN = useCallback((n: number) => {
    Log(
      "frontend",
      "info",
      "state",
      `User changed Priority Inbox size to top-${n}`
    );
    dispatch({ type: "SET_TOP_N", payload: n });
  }, []);

  const markAsRead = useCallback(async (id: string) => {
    dispatch({ type: "MARK_READ", payload: id });
    await Log(
      "frontend",
      "info",
      "state",
      `Notification ${id} marked as read by user interaction`
    );
  }, []);

  const markAllRead = useCallback(async () => {
    dispatch({ type: "MARK_ALL_READ" });
    await Log(
      "frontend",
      "info",
      "state",
      "User marked all notifications as read via bulk action"
    );
  }, []);

  const refresh = useCallback(() => {
    Log(
      "frontend",
      "info",
      "hook",
      "Manual refresh triggered by user — re-fetching notifications"
    );
    loadNotifications(false);
  }, [loadNotifications]);

  return { ...state, setTopN, markAsRead, markAllRead, refresh };
}
