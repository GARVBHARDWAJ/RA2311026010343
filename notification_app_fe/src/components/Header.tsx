/**
 * src/components/Header.tsx
 */

import React from "react";
import { Log } from "logging-middleware";

interface Props {
  unreadCount: number;
  lastFetched: Date | null;
  onRefresh: () => void;
  isLoading: boolean;
}

export const Header: React.FC<Props> = ({
  unreadCount,
  lastFetched,
  onRefresh,
  isLoading,
}) => {
  const handleRefresh = async () => {
    await Log(
      "frontend",
      "info",
      "component",
      "Header: user triggered manual refresh via refresh button"
    );
    onRefresh();
  };

  return (
    <header className="app-header">
      <div className="app-header__brand">
        <div className="app-header__logo" aria-hidden="true">
          <svg width="32" height="32" viewBox="0 0 32 32" fill="none">
            <rect width="32" height="32" rx="8" fill="var(--clr-accent)" opacity="0.15" />
            <path
              d="M8 12 L16 8 L24 12 L24 22 L16 26 L8 22 Z"
              stroke="var(--clr-accent)"
              strokeWidth="1.5"
              fill="none"
            />
            <circle cx="16" cy="17" r="3" fill="var(--clr-accent)" />
          </svg>
        </div>
        <div>
          <h1 className="app-header__title">CampusHub</h1>
          <p className="app-header__subtitle">Notification Centre</p>
        </div>
      </div>

      <div className="app-header__actions">
        {lastFetched && (
          <span className="app-header__sync">
            synced {lastFetched.toLocaleTimeString("en-IN", { hour: "2-digit", minute: "2-digit" })}
          </span>
        )}

        {unreadCount > 0 && (
          <span className="app-header__badge">{unreadCount} unread</span>
        )}

        <button
          className={`btn-refresh ${isLoading ? "btn-refresh--spinning" : ""}`}
          onClick={handleRefresh}
          disabled={isLoading}
          aria-label="Refresh notifications"
        >
          <svg width="16" height="16" viewBox="0 0 16 16" fill="none" aria-hidden="true">
            <path
              d="M13.5 8a5.5 5.5 0 1 1-1.34-3.58"
              stroke="currentColor"
              strokeWidth="1.5"
              strokeLinecap="round"
            />
            <path
              d="M13.5 3v2.5H11"
              stroke="currentColor"
              strokeWidth="1.5"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
        </button>
      </div>
    </header>
  );
};
