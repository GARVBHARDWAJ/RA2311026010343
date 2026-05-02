import { Log } from "logging-middleware";
import { getToken } from "../auth/config";
import { Notification, NotificationsResponse } from "../types";

export async function fetchNotifications(): Promise<Notification[]> {
  await Log("frontend", "info", "api", "fetchNotifications invoked");

  let token: string;
  try {
    token = await getToken();
    await Log("frontend", "debug", "auth", "Token obtained successfully");
  } catch (err) {
    await Log("frontend", "error", "auth", `Failed to get token: ${String(err)}`);
    throw err;
  }

  try {
    const response = await fetch("/evaluation-service/notifications", {
      method: "GET",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${token}`,
      },
    });

    if (!response.ok) {
      await Log("frontend", "error", "api", `API responded ${response.status}`);
      throw new Error(`API error ${response.status}`);
    }

    const data: NotificationsResponse = await response.json();
    const count = data.notifications?.length ?? 0;
    await Log("frontend", "info", "api", `Got ${count} notifications successfully`);
    return data.notifications ?? [];

  } catch (err) {
    await Log("frontend", "error", "api", `Fetch failed: ${String(err)}`);
    throw err;
  }
}