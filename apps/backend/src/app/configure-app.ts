import { ValidationPipe, type INestApplication } from "@nestjs/common";

import { getAppConfig } from "../config/app.config.js";
import { DomainExceptionFilter } from "./market/presentation/filters/domain-exception.filter.js";
import { validationExceptionFactory } from "./market/presentation/validation/validation-exception.factory.js";

export function configureApp(app: INestApplication): void {
  const config = getAppConfig();

  app.setGlobalPrefix("api");
  app.enableCors({
    origin: config.corsOrigin
  });
  app.useGlobalPipes(
    new ValidationPipe({
      whitelist: true,
      forbidNonWhitelisted: true,
      transform: true,
      exceptionFactory: validationExceptionFactory
    })
  );
  app.useGlobalFilters(new DomainExceptionFilter());
}
