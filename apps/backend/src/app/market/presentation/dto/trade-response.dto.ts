import { ApiProperty } from "@nestjs/swagger";

import { MarketResponseDto } from "./market-response.dto.js";
import { PortfolioResponseDto } from "./portfolio-response.dto.js";
import { QuoteResponseDto } from "./quote-response.dto.js";

export class TradeResponseDto {
  @ApiProperty({ type: QuoteResponseDto })
  quote!: QuoteResponseDto;

  @ApiProperty({ type: MarketResponseDto })
  market!: MarketResponseDto;

  @ApiProperty({ type: PortfolioResponseDto })
  portfolio!: PortfolioResponseDto;
}
