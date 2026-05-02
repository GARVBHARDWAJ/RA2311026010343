/**
 * Supported stack environments for logging
 */
export type Stack = "frontend" | "backend";

/**
 * Log severity levels
 */
export type Level = "debug" | "info" | "warn" | "error" | "fatal";

/**
 * Frontend-only packages
 */
export type FrontendPackage =
  | "api"
  | "component"
  | "hook"
  | "page"
  | "state"
  | "style";

/**
 * Backend-only packages
 */
export type BackendPackage =
  | "cache"
  | "controller"
  | "cron_job"
  | "db"
  | "domain"
  | "handler"
  | "repository"
  | "route"
  | "service";

/**
 * Shared packages usable in both stacks
 */
export type SharedPackage = "auth" | "config" | "middleware" | "utils";

export type Package = FrontendPackage | BackendPackage | SharedPackage;

/**
 * Payload sent to the log API
 */
export interface LogPayload {
  stack: Stack;
  level: Level;
  package: Package;
  message: string;
}

/**
 * Response from the log API
 */
export interface LogResponse {
  logID: string;
  message: string;
}

/**
 * Configuration for the logger
 */
export interface LoggerConfig {
  authToken: string;
  baseUrl?: string;
  silent?: boolean; // suppress console output in tests
}
