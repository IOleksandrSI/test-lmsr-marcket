import type { ApiErrorResponseDto } from "@lmsr-market/api-client";
import type { AxiosError } from "axios";

export const getApiErrorMessage = (
  error: AxiosError<ApiErrorResponseDto> | null | undefined,
  fallback: string
): string => error?.response?.data.message ?? fallback;

export const getApiErrorCode = (
  error: AxiosError<ApiErrorResponseDto> | null | undefined
): string | undefined => error?.response?.data.code;
