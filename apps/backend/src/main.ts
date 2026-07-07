import "reflect-metadata";

import { NestFactory } from "@nestjs/core";

import { AppModule } from "./app/app.module.js";
import { configureApp } from "./app/configure-app.js";
import { getAppConfig } from "./config/app.config.js";
import { validateEnvironment } from "./config/env.validation.js";
import { setupSwagger } from "./openapi.js";

async function bootstrap(): Promise<void> {
  validateEnvironment();
  const app = await NestFactory.create(AppModule);
  configureApp(app);
  setupSwagger(app);

  await app.listen(getAppConfig().port);
}

void bootstrap();
