import { ApiProperty } from "@nestjs/swagger";

export class PortfolioResponseDto {
  @ApiProperty({ type: Number, example: 1000 })
  collateral!: number;

  @ApiProperty({ type: Number, example: 0 })
  yesShares!: number;

  @ApiProperty({ type: Number, example: 0 })
  noShares!: number;

  @ApiProperty({ type: Number, example: 0 })
  payoutIfYes!: number;

  @ApiProperty({ type: Number, example: 0 })
  payoutIfNo!: number;
}
