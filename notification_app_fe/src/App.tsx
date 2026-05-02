/**
 * src/App.tsx
 * Root component — wraps the app in the notification context.
 */

import React from "react";
import { NotificationsPage } from "./pages/NotificationsPage";
import "./style/global.css";
import "./style/components.css";

function App() {
  return <NotificationsPage />;
}

export default App;
