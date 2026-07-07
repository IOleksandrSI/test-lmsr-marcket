import { Controller, Get } from "@nestjs/common";
import { ApiOkResponse, ApiOperation, ApiTags } from "@nestjs/swagger";

import { GetPortfolioUseCase } from "../../application/use-cases/get-portfolio.use-case.js";
import { PortfolioResponseDto } from "../dto/portfolio-response.dto.js";

@ApiTags("Portfolio")
@Controller("portfolio")
export class PortfolioController {
  constructor(private readonly getPortfolioUseCase: GetPortfolioUseCase) {}

  @Get()
  @ApiOperation({ summary: "Get demo portfolio" })
  @ApiOkResponse({ type: PortfolioResponseDto })
  async getPortfolio(): Promise<PortfolioResponseDto> {
    return this.getPortfolioUseCase.execute();
  }
}
