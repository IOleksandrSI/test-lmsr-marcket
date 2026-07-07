import { getAppConfig } from "./app.config.js";

export function validateEnvironment(env: NodeJS.ProcessEnv = process.env): void {
  getAppConfig(env);
}
