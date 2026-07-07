import { Controller, Get } from "@nestjs/common";
import { ApiOkResponse, ApiOperation, ApiTags } from "@nestjs/swagger";

import { GetMarketUseCase } from "../../application/use-cases/get-market.use-case.js";
import { MarketResponseDto } from "../dto/market-response.dto.js";

@ApiTags("Market")
@Controller("market")
export class MarketController {
  constructor(private readonly getMarketUseCase: GetMarketUseCase) {}

  @Get()
  @ApiOperation({ summary: "Get current market" })
  @ApiOkResponse({ type: MarketResponseDto })
  async getMarket(): Promise<MarketResponseDto> {
    return this.getMarketUseCase.execute();
  }
}
