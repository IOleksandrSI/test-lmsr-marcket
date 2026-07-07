import { ApiProperty, ApiPropertyOptional } from "@nestjs/swagger";

export class ApiErrorDetailDto {
  @ApiProperty({ type: String, example: "shares" })
  field!: string;

  @ApiProperty({ type: String, example: "shares must be an integer between 1 and 1000" })
  message!: string;
}

export class ApiErrorResponseDto {
  @ApiProperty({ type: String, example: "VALIDATION_ERROR" })
  code!: string;

  @ApiProperty({ type: String, example: "Request validation failed." })
  message!: string;

  @ApiPropertyOptional({ type: [ApiErrorDetailDto] })
  details?: ApiErrorDetailDto[];
}
