import { ApiProperty } from "@nestjs/swagger";

export class MarketResponseDto {
  @ApiProperty({ type: String, example: "Will BTC close above $100,000 on 31 Dec 2026?" })
  question!: string;

  @ApiProperty({ type: Number, example: 100 })
  b!: number;

  @ApiProperty({ type: Number, example: 0 })
  qYes!: number;

  @ApiProperty({ type: Number, example: 0 })
  qNo!: number;

  @ApiProperty({ type: Number, example: 0.5 })
  pYes!: number;

  @ApiProperty({ type: Number, example: 0.5 })
  pNo!: number;

  @ApiProperty({ type: String, enum: ["OPEN"], example: "OPEN" })
  status!: "OPEN" | "CLOSED";

  @ApiProperty({ type: Number, example: 0 })
  marketVersion!: number;
}
