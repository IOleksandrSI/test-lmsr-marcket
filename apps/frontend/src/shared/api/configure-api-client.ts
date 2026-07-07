import { configureApiClient } from "@lmsr-market/api-client";

const DEFAULT_API_BASE_URL = "http://localhost:3000";

export const configureFrontendApiClient = (): void => {
  const env = import.meta.env as Record<string, string | undefined>;
  configureApiClient(env["VITE_API_BASE_URL"] ?? DEFAULT_API_BASE_URL);
};
