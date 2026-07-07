export type AppConfig = {
  port: number;
  corsOrigin: string;
};

export function getAppConfig(env: NodeJS.ProcessEnv = process.env): AppConfig {
  return {
    port: parsePort(env["BACKEND_PORT"]),
    corsOrigin: env["CORS_ORIGIN"] ?? "http://localhost:5173"
  };
}

function parsePort(value: string | undefined): number {
  if (value === undefined || value.length === 0) {
    return 3000;
  }

  const port = Number(value);

  if (!Number.isInteger(port) || port <= 0 || port > 65_535) {
    throw new Error("BACKEND_PORT must be an integer between 1 and 65535.");
  }

  return port;
}
