/**
 * logging_middleware/src/index.ts
 * Public API of the logging middleware package.
 */

export { Log, initLogger } from "./logger";
export { getAuthToken } from "./auth";
export type {
  Stack,
  Level,
  Package,
  FrontendPackage,
  BackendPackage,
  SharedPackage,
  LogPayload,
  LogResponse,
  LoggerConfig,
} from "./types";
