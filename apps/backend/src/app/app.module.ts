import { Module } from "@nestjs/common";

import { MarketModule } from "./market/market.module.js";

@Module({
  imports: [MarketModule]
})
export class AppModule {}
