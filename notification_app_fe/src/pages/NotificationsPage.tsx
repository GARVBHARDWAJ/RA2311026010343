/**
 * src/pages/NotificationsPage.tsx
 * Main page — two-column layout on desktop, stacked on mobile.
 * Left: Priority Inbox | Right: All Notifications
 */

import React, { useEffect } from "react";
import { Log } from "logging-middleware";
import { useNotifications } from "../hooks/useNotifications";
import { Header } from "../components/Header";
import { PriorityInbox } from "../components/PriorityInbox";
import { AllNotifications } from "../components/AllNotifications";

export const NotificationsPage: React.FC = () => {
  const {
    allNotifications,
    priorityInbox,
    topN,
    isLoading,
    error,
    lastFetched,
    setTopN,
    markAsRead,
    markAllRead,
    refresh,
  } = useNotifications();

  useEffect(() => {
    Log(
      "frontend",
      "info",
      "page",
      "NotificationsPage mounted — Priority Inbox and All Notifications views rendered"
    );

    return () => {
      Log(
        "frontend",
        "debug",
        "page",
        "NotificationsPage unmounted — cleanup complete"
      );
    };
  }, []);

  const unreadCount = allNotifications.filter((n) => !n.isRead).length;

  return (
    <div className="app-layout">
      <Header
        unreadCount={unreadCount}
        lastFetched={lastFetched}
        onRefresh={refresh}
        isLoading={isLoading}
      />

      <main className="app-main">
        {/* Loading skeleton */}
        {isLoading && allNotifications.length === 0 && (
          <div className="loading-overlay" role="status" aria-live="polite">
            <div className="loading-spinner" aria-hidden="true" />
            <p className="loading-text">Fetching notifications…</p>
          </div>
        )}

        {/* Error banner */}
        {error && (
          <div className="error-banner" role="alert">
            <span className="error-banner__icon" aria-hidden="true">⚠</span>
            <span>
              Could not load notifications — <strong>{error}</strong>
            </span>
            <button className="error-banner__retry" onClick={refresh}>
              Retry
            </button>
          </div>
        )}

        {/* Main grid */}
        {!isLoading || allNotifications.length > 0 ? (
          <div className="content-grid">
            <PriorityInbox
              priorityInbox={priorityInbox}
              topN={topN}
              onSetTopN={setTopN}
              onMarkRead={markAsRead}
              onMarkAllRead={markAllRead}
            />
            <AllNotifications
              notifications={allNotifications}
              onMarkRead={markAsRead}
            />
          </div>
        ) : null}
      </main>

      <footer className="app-footer">
        <p>CampusHub — Stage 1 Priority Inbox · Garv Bhardwaj · RA2311026010343</p>
      </footer>
    </div>
  );
};
