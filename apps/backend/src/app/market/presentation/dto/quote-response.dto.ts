import { ApiProperty } from "@nestjs/swagger";

export class QuoteResponseDto {
  @ApiProperty({ type: Number, example: 5.124947951362557 })
  cost!: number;

  @ApiProperty({ type: Number, example: 0.5124947951362557 })
  avgPrice!: number;

  @ApiProperty({ type: Number, example: 2.4989590272511464 })
  priceImpact!: number;

  @ApiProperty({ type: Number, example: 0.52497918747894 })
  newPriceYes!: number;

  @ApiProperty({ type: Number, example: 0 })
  marketVersion!: number;
}
