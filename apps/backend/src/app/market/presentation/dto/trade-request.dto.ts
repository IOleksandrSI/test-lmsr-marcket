import { ApiProperty } from "@nestjs/swagger";
import { IsEnum, IsInt, IsNumber, Max, Min } from "class-validator";

export class TradeRequestDto {
  @ApiProperty({ type: String, enum: ["YES", "NO"], example: "YES" })
  @IsEnum(["YES", "NO"])
  outcome!: "YES" | "NO";

  @ApiProperty({ type: Number, example: 10, minimum: 1, maximum: 1000 })
  @IsNumber({ allowInfinity: false, allowNaN: false })
  @IsInt()
  @Min(1)
  @Max(1000)
  shares!: number;

  @ApiProperty({ type: Number, example: 0, minimum: 0 })
  @IsNumber({ allowInfinity: false, allowNaN: false })
  @IsInt()
  @Min(0)
  marketVersion!: number;
}
