/**
 * src/components/PriorityInbox.tsx
 * Stage 1 — renders the ranked priority inbox with topN selector.
 */

import React from "react";
import { Log } from "logging-middleware";
import { Notification } from "../types";
import { NotificationCard } from "./NotificationCard";

interface Props {
  priorityInbox: Notification[];
  topN: number;
  onSetTopN: (n: number) => void;
  onMarkRead: (id: string) => void;
  onMarkAllRead: () => void;
}

const TOP_N_OPTIONS = [5, 10, 15, 20];

export const PriorityInbox: React.FC<Props> = ({
  priorityInbox,
  topN,
  onSetTopN,
  onMarkRead,
  onMarkAllRead,
}) => {
  const unreadCount = priorityInbox.filter((n) => !n.isRead).length;

  const handleTopNChange = async (n: number) => {
    await Log(
      "frontend",
      "info",
      "component",
      `PriorityInbox: user selected top-${n} view — updating priority cutoff`
    );
    onSetTopN(n);
  };

  const handleMarkAll = async () => {
    await Log(
      "frontend",
      "info",
      "component",
      `PriorityInbox: user clicked 'Mark all read' — clearing ${unreadCount} unread item(s)`
    );
    onMarkAllRead();
  };

  return (
    <section className="priority-inbox">
      {/* Section header */}
      <div className="priority-inbox__header">
        <div className="priority-inbox__title-group">
          <h2 className="priority-inbox__title">
            Priority Inbox
          </h2>
          <p className="priority-inbox__desc">
            Ranked by type weight (Placement &gt; Result &gt; Event) then recency
          </p>
        </div>

        <div className="priority-inbox__controls">
          <div className="topn-selector">
            <label className="topn-selector__label" htmlFor="topn-select">
              Show top
            </label>
            <div className="topn-selector__options">
              {TOP_N_OPTIONS.map((n) => (
                <button
                  key={n}
                  className={`topn-btn ${topN === n ? "topn-btn--active" : ""}`}
                  onClick={() => handleTopNChange(n)}
                  aria-pressed={topN === n}
                >
                  {n}
                </button>
              ))}
            </div>
          </div>

          {unreadCount > 0 && (
            <button className="btn-mark-all" onClick={handleMarkAll}>
              Mark all read
            </button>
          )}
        </div>
      </div>

      {/* Stats bar */}
      <div className="inbox-stats">
        <span className="inbox-stat inbox-stat--placement">
          <span className="inbox-stat__dot" />
          Placement: {priorityInbox.filter((n) => n.Type === "Placement").length}
        </span>
        <span className="inbox-stat inbox-stat--result">
          <span className="inbox-stat__dot" />
          Result: {priorityInbox.filter((n) => n.Type === "Result").length}
        </span>
        <span className="inbox-stat inbox-stat--event">
          <span className="inbox-stat__dot" />
          Event: {priorityInbox.filter((n) => n.Type === "Event").length}
        </span>
        <span className="inbox-stat inbox-stat--unread">
          {unreadCount} unread
        </span>
      </div>

      {/* Card list */}
      {priorityInbox.length === 0 ? (
        <div className="empty-state">
          <p className="empty-state__icon" aria-hidden="true">📭</p>
          <p className="empty-state__text">No notifications yet</p>
          <p className="empty-state__sub">Pull-to-refresh or wait for the next poll</p>
        </div>
      ) : (
        <div className="notif-list" role="list">
          {priorityInbox.map((n, idx) => (
            <div key={n.ID} role="listitem" className="notif-list__item">
              <NotificationCard
                notification={n}
                rank={idx + 1}
                onMarkRead={onMarkRead}
              />
            </div>
          ))}
        </div>
      )}
    </section>
  );
};
