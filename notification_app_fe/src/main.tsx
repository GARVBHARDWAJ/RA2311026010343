import React from "react";
import ReactDOM from "react-dom/client";
import { initLogger, Log } from "logging-middleware";
import { getToken } from "./auth/config";
import App from "./App";

async function bootstrap() {
  let token = "";
  try {
    token = await getToken();
    console.log("[Bootstrap] Auth token obtained");
  } catch (err) {
    console.error("[Bootstrap] Auth failed:", err);
  }

  initLogger({ authToken: token, baseUrl: "", silent: false });

  await Log("frontend", "info", "config", "CampusHub bootstrapped — logger ready");

  const root = document.getElementById("root")!;
  ReactDOM.createRoot(root).render(
    <React.StrictMode>
      <App />
    </React.StrictMode>
  );
}

bootstrap().catch(console.error);