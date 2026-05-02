/**
 * src/components/AllNotifications.tsx
 * Shows the full unfiltered list of notifications with filter tabs.
 */

import React, { useState } from "react";
import { Log } from "logging-middleware";
import { Notification, NotificationType } from "../types";
import { NotificationCard } from "./NotificationCard";

interface Props {
  notifications: Notification[];
  onMarkRead: (id: string) => void;
}

type FilterType = "All" | NotificationType;
const FILTERS: FilterType[] = ["All", "Placement", "Result", "Event"];

export const AllNotifications: React.FC<Props> = ({
  notifications,
  onMarkRead,
}) => {
  const [activeFilter, setActiveFilter] = useState<FilterType>("All");

  const handleFilterChange = async (f: FilterType) => {
    setActiveFilter(f);
    await Log(
      "frontend",
      "info",
      "component",
      `AllNotifications: filter changed to '${f}' — re-rendering notification list`
    );
  };

  const filtered =
    activeFilter === "All"
      ? notifications
      : notifications.filter((n) => n.Type === activeFilter);

  return (
    <section className="all-notifications">
      <div className="all-notifications__header">
        <h2 className="all-notifications__title">All Notifications</h2>
        <span className="all-notifications__count">{filtered.length}</span>
      </div>

      {/* Filter tabs */}
      <div className="filter-tabs" role="tablist">
        {FILTERS.map((f) => {
          const count =
            f === "All"
              ? notifications.length
              : notifications.filter((n) => n.Type === f).length;
          return (
            <button
              key={f}
              role="tab"
              aria-selected={activeFilter === f}
              className={`filter-tab filter-tab--${f.toLowerCase()} ${
                activeFilter === f ? "filter-tab--active" : ""
              }`}
              onClick={() => handleFilterChange(f)}
            >
              {f}
              <span className="filter-tab__count">{count}</span>
            </button>
          );
        })}
      </div>

      {/* List */}
      {filtered.length === 0 ? (
        <div className="empty-state">
          <p className="empty-state__text">No {activeFilter} notifications</p>
        </div>
      ) : (
        <div className="notif-list" role="list">
          {filtered.map((n) => (
            <div key={n.ID} role="listitem" className="notif-list__item">
              <NotificationCard notification={n} onMarkRead={onMarkRead} />
            </div>
          ))}
        </div>
      )}
    </section>
  );
};
