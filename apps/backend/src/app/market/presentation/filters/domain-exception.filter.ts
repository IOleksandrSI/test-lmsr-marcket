import {
  ArgumentsHost,
  BadRequestException,
  Catch,
  ConflictException,
  ExceptionFilter,
  HttpException,
  InternalServerErrorException,
  UnprocessableEntityException
} from "@nestjs/common";
import type { Response } from "express";

import { InsufficientCollateralError } from "../../domain/errors/insufficient-collateral.error.js";
import { InvalidOutcomeError } from "../../domain/errors/invalid-outcome.error.js";
import { InvalidSharesError } from "../../domain/errors/invalid-shares.error.js";
import { MarketClosedError } from "../../domain/errors/market-closed.error.js";
import { StaleQuoteError } from "../../domain/errors/stale-quote.error.js";

type ApiErrorResponse = {
  code: string;
  message: string;
  details?: Array<{
    field: string;
    message: string;
  }>;
};

@Catch()
export class DomainExceptionFilter implements ExceptionFilter {
  catch(exception: unknown, host: ArgumentsHost): void {
    const response = host.switchToHttp().getResponse<Response>();
    const mapped = mapException(exception);

    response.status(mapped.statusCode).json(mapped.body);
  }
}

function mapException(exception: unknown): { statusCode: number; body: ApiErrorResponse } {
  if (exception instanceof InvalidSharesError) {
    return {
      statusCode: 400,
      body: { code: "INVALID_SHARES", message: "Shares must be an integer between 1 and 1000." }
    };
  }

  if (exception instanceof InvalidOutcomeError) {
    return {
      statusCode: 400,
      body: { code: "INVALID_OUTCOME", message: "Outcome must be YES or NO." }
    };
  }

  if (exception instanceof MarketClosedError) {
    return {
      statusCode: 409,
      body: { code: "MARKET_CLOSED", message: "This market is not open for trading." }
    };
  }

  if (exception instanceof StaleQuoteError) {
    return {
      statusCode: 409,
      body: { code: "QUOTE_STALE", message: "Market price changed. Review the updated quote and confirm again." }
    };
  }

  if (exception instanceof InsufficientCollateralError) {
    return {
      statusCode: 422,
      body: { code: "INSUFFICIENT_COLLATERAL", message: "You do not have enough USDC for this trade." }
    };
  }

  if (exception instanceof BadRequestException) {
    return {
      statusCode: 400,
      body: normalizeHttpException(exception)
    };
  }

  if (exception instanceof ConflictException || exception instanceof UnprocessableEntityException) {
    return {
      statusCode: exception.getStatus(),
      body: normalizeHttpException(exception)
    };
  }

  if (exception instanceof HttpException) {
    return {
      statusCode: exception.getStatus(),
      body: normalizeHttpException(exception)
    };
  }

  const internal = new InternalServerErrorException();

  return {
    statusCode: internal.getStatus(),
    body: { code: "INTERNAL_ERROR", message: "Something went wrong. Please try again." }
  };
}

function normalizeHttpException(exception: HttpException): ApiErrorResponse {
  const payload = exception.getResponse();

  if (typeof payload === "object" && payload !== null && "code" in payload && "message" in payload) {
    return payload as ApiErrorResponse;
  }

  return {
    code: "INTERNAL_ERROR",
    message: "Something went wrong. Please try again."
  };
}
