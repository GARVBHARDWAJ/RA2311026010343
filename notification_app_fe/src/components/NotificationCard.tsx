/**
 * src/components/NotificationCard.tsx
 * Individual notification card with type-colour coding,
 * read/unread state, and priority badge.
 */

import React from "react";
import { Notification } from "../types";
import { Log } from "logging-middleware";

interface Props {
  notification: Notification;
  rank?: number;
  onMarkRead: (id: string) => void;
}

const TYPE_LABELS: Record<string, string> = {
  Placement: "Placement",
  Result: "Result",
  Event: "Event",
};

function formatTimestamp(raw: string): string {
  try {
    const d = new Date(raw);
    return d.toLocaleString("en-IN", {
      day: "2-digit",
      month: "short",
      hour: "2-digit",
      minute: "2-digit",
    });
  } catch {
    return raw;
  }
}

export const NotificationCard: React.FC<Props> = ({
  notification,
  rank,
  onMarkRead,
}) => {
  const { ID, Type, Message, Timestamp, isRead, priorityScore } = notification;

  const handleClick = async () => {
    if (!isRead) {
      onMarkRead(ID);
      await Log(
        "frontend",
        "info",
        "component",
        `NotificationCard clicked — marking notification ${ID} (${Type}: ${Message}) as read`
      );
    }
  };

  return (
    <article
      className={`notif-card notif-card--${Type.toLowerCase()} ${isRead ? "notif-card--read" : ""}`}
      onClick={handleClick}
      role="button"
      tabIndex={0}
      onKeyDown={(e) => e.key === "Enter" && handleClick()}
      aria-label={`${Type} notification: ${Message}. ${isRead ? "Read" : "Unread"}.`}
    >
      {/* Left accent bar */}
      <div className="notif-card__bar" aria-hidden="true" />

      <div className="notif-card__body">
        <div className="notif-card__header">
          <span className={`notif-badge notif-badge--${Type.toLowerCase()}`}>
            {TYPE_LABELS[Type]}
          </span>

          {rank !== undefined && rank <= 3 && (
            <span className="notif-rank" title="Priority rank">
              #{rank}
            </span>
          )}

          {!isRead && <span className="notif-dot" aria-label="Unread" />}
        </div>

        <p className="notif-card__message">{Message}</p>

        <footer className="notif-card__footer">
          <time className="notif-card__time" dateTime={Timestamp}>
            {formatTimestamp(Timestamp)}
          </time>
          {priorityScore !== undefined && (
            <span className="notif-card__score" title="Priority score">
              score {priorityScore.toLocaleString()}
            </span>
          )}
        </footer>
      </div>
    </article>
  );
};
