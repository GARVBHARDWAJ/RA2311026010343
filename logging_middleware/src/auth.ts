/**
 * logging_middleware/src/auth.ts
 *
 * Handles obtaining a Bearer token from the evaluation service.
 * Call getAuthToken() once at app startup, then pass the token to initLogger().
 */

export interface AuthCredentials {
  email: string;
  name: string;
  rollNo: string;
  accessCode: string;
  clientID: string;
  clientSecret: string;
}

export interface AuthResponse {
  token_type: string;
  access_token: string;
  expires_in: number;
}

const AUTH_URL = "http://20.207.122.201/evaluation-service/auth";

/**
 * Fetches a Bearer token from the evaluation service.
 * Must be called before initLogger().
 */
export async function getAuthToken(
  credentials: AuthCredentials
): Promise<string> {
  const response = await fetch(AUTH_URL, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(credentials),
  });

  if (!response.ok) {
    throw new Error(
      `[LoggingMiddleware] Auth failed with status ${response.status}`
    );
  }

  const data: AuthResponse = await response.json();
  return data.access_token;
}
