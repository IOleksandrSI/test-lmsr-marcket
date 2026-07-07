import { Body, Controller, HttpCode, Post } from "@nestjs/common";
import {
  ApiBadRequestResponse,
  ApiConflictResponse,
  ApiOkResponse,
  ApiOperation,
  ApiTags,
  ApiUnprocessableEntityResponse
} from "@nestjs/swagger";

import { ExecuteTradeUseCase } from "../../application/use-cases/execute-trade.use-case.js";
import { GetQuoteUseCase } from "../../application/use-cases/get-quote.use-case.js";
import { ApiErrorResponseDto } from "../dto/api-error-response.dto.js";
import { QuoteRequestDto } from "../dto/quote-request.dto.js";
import { QuoteResponseDto } from "../dto/quote-response.dto.js";
import { TradeRequestDto } from "../dto/trade-request.dto.js";
import { TradeResponseDto } from "../dto/trade-response.dto.js";

@ApiTags("Trading")
@Controller()
export class TradingController {
  constructor(
    private readonly getQuoteUseCase: GetQuoteUseCase,
    private readonly executeTradeUseCase: ExecuteTradeUseCase
  ) {}

  @Post("quote")
  @HttpCode(200)
  @ApiOperation({ summary: "Get live trade quote" })
  @ApiOkResponse({ type: QuoteResponseDto })
  @ApiBadRequestResponse({ type: ApiErrorResponseDto })
  @ApiConflictResponse({ type: ApiErrorResponseDto })
  async getQuote(@Body() body: QuoteRequestDto): Promise<QuoteResponseDto> {
    return this.getQuoteUseCase.execute(body);
  }

  @Post("trade")
  @HttpCode(200)
  @ApiOperation({ summary: "Execute trade" })
  @ApiOkResponse({ type: TradeResponseDto })
  @ApiBadRequestResponse({ type: ApiErrorResponseDto })
  @ApiConflictResponse({ type: ApiErrorResponseDto })
  @ApiUnprocessableEntityResponse({ type: ApiErrorResponseDto })
  async executeTrade(@Body() body: TradeRequestDto): Promise<TradeResponseDto> {
    return this.executeTradeUseCase.execute(body);
  }
}
