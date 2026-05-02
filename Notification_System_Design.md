# Notification_System_Design.md

## Stage 1 — Priority Inbox

### Problem Statement

The campus notification platform receives a continuous stream of notifications across three categories: **Placement**, **Result**, and **Event**. Users were losing track of high-importance items due to the volume of incoming notifications. The product requirement was to display the top-N most important *unread* notifications first, where N is configurable by the user (10, 15, 20, etc.).

---

### Priority Scoring Model

Priority is determined by a **composite score**:

```
priorityScore = (typeWeight × 1,000,000,000,000) + unixTimestampMs
```

**Type weights:**
| Type      | Weight |
|-----------|--------|
| Placement | 3      |
| Result    | 2      |
| Event     | 1      |

**Why this formula?**
- Multiplying the weight by a very large constant (`1e12`) ensures that **type weight is always the dominant factor** — a Result notification from 10 years ago will still outrank the freshest Event notification.
- Within the same type, the Unix millisecond timestamp serves as the tiebreaker so that newer notifications always rank above older ones of the same type.
- No external libraries or DB queries needed — pure in-memory computation.

---

### Efficient Handling of Incoming Notifications

New notifications arrive continuously. Re-sorting the entire dataset on every poll is wasteful. The approach used here:

1. **Initial load**: Score and sort all N notifications → O(N log N).
2. **Polling (every 30s)**: Fetch the latest full list, find truly new items (by ID diff), merge only those new items with the existing top-K list, and re-sort the combined slice — **O(k log k)** where k = topN + newItems.length, not O(N log N).
3. **Read status** is tracked client-side in React state. The API does not support read/unread — this is a UI concern managed in the `hook` layer.

This means the priority inbox remains responsive regardless of total notification volume.

---

### Data Flow

```
main.tsx
  └── getToken() → initLogger()
        └── NotificationsPage (page)
              └── useNotifications (hook)
                    ├── fetchNotifications() (api)
                    │     └── GET /evaluation-service/notifications
                    └── getTopPriorityNotifications() (utils)
                          └── computePriorityScore() per notification
                                └── PriorityInbox (component)
                                      └── NotificationCard × topN
```

---

### Logging Integration

Every significant event is logged through the `logging_middleware` package using the `Log(stack, level, package, message)` function:

| Layer      | Package     | Events Logged |
|------------|-------------|---------------|
| `main.tsx` | `config`    | App bootstrap, logger init |
| `auth`     | `auth`      | Token fetch success/failure |
| `api`      | `api`       | Fetch initiation, success, HTTP errors, network errors |
| `hook`     | `hook`      | Mount, unmount, polling cycles, topN changes |
| `utils`    | `utils`     | Score computation, merge-rerank details |
| `component`| `component` | User interactions (card click, mark-all-read, filter change) |
| `page`     | `page`      | Page mount/unmount |

---

### Folder Structure

```
logging_middleware/          ← Reusable TS package
  src/
    types.ts                 ← Stack, Level, Package types
    auth.ts                  ← getAuthToken()
    logger.ts                ← initLogger(), Log()
    index.ts                 ← public exports

notification_app_fe/         ← React + TypeScript SPA
  src/
    auth/
      config.ts              ← credentials + token cache
    api/
      notifications.ts       ← fetchNotifications()
    hooks/
      useNotifications.ts    ← state machine + polling
    utils/
      priority.ts            ← scoring & merge-rerank algorithm
    state/
      notificationStore.ts   ← context types
    components/
      Header.tsx             ← app header with refresh
      NotificationCard.tsx   ← individual card
      PriorityInbox.tsx      ← Stage 1 ranked view
      AllNotifications.tsx   ← full list with filters
    pages/
      NotificationsPage.tsx  ← main page layout
    style/
      global.css             ← CSS variables, reset
      components.css         ← all component styles
    App.tsx
    main.tsx                 ← bootstrap + logger init
```

---

### Design Decisions

- **No database**: Notifications are fetched live from the API; state lives in React memory. No persistence layer needed per spec.
- **No hard-coding**: Notifications come exclusively from the `/evaluation-service/notifications` API.
- **TypeScript throughout**: Strict types on all layers catch mismatches at compile time.
- **Vanilla CSS**: Used Material UI / Vanilla CSS per spec (Vanilla CSS chosen for zero-dependency styling).
- **Pre-authorised users**: No login UI — the app authenticates automatically using stored credentials on startup, per the evaluation spec ("assume users are pre-authorised").
- **Polling vs WebSocket**: A 30-second polling interval is used. When WebSocket infrastructure is available, the `mergeAndRerank()` utility can be called directly on each push event without any algorithm changes.
