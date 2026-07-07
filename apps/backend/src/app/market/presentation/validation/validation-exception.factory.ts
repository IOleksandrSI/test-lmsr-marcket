import { BadRequestException } from "@nestjs/common";
import type { ValidationError } from "class-validator";

export type ApiValidationErrorResponse = {
  code: "VALIDATION_ERROR";
  message: "Request validation failed.";
  details: Array<{
    field: string;
    message: string;
  }>;
};

export function validationExceptionFactory(errors: ValidationError[]): BadRequestException {
  const details = flattenValidationErrors(errors);

  return new BadRequestException({
    code: "VALIDATION_ERROR",
    message: "Request validation failed.",
    details
  } satisfies ApiValidationErrorResponse);
}

function flattenValidationErrors(errors: ValidationError[], parentPath = ""): ApiValidationErrorResponse["details"] {
  return errors.flatMap((error) => {
    const field = parentPath.length > 0 ? `${parentPath}.${error.property}` : error.property;
    const ownDetails = Object.values(error.constraints ?? {}).map((message) => ({
      field,
      message
    }));
    const childDetails = flattenValidationErrors(error.children ?? [], field);

    return [...ownDetails, ...childDetails];
  });
}
