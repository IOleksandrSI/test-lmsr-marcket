/* eslint-disable @typescript-eslint/no-unsafe-argument, @typescript-eslint/no-unsafe-member-access */
import type { INestApplication } from "@nestjs/common";
import { Test } from "@nestjs/testing";
import request from "supertest";
import type { App } from "supertest/types";
import type { Response } from "superagent";

import { configureApp } from "../../../configure-app.js";
import { AppModule } from "../../../app.module.js";
import { GetMarketUseCase } from "../../application/use-cases/get-market.use-case.js";

describe("Market HTTP API", () => {
  let app: INestApplication;

  afterEach(async () => {
    await app.close();
  });

  async function createApp(): Promise<INestApplication> {
    const moduleRef = await Test.createTestingModule({
      imports: [AppModule]
    }).compile();
    const testApp = moduleRef.createNestApplication();
    configureApp(testApp);
    await testApp.init();

    return testApp;
  }

  function http() {
    return request(app.getHttpServer() as App);
  }

  it("GET /api/market returns the approved market shape", async () => {
    app = await createApp();

    await http()
      .get("/api/market")
      .expect(200)
      .expect((response: Response) => {
        const body = response.body as unknown;
        expect(body).toEqual({
          question: "Will BTC close above $100,000 on 31 Dec 2026?",
          b: 100,
          qYes: 0,
          qNo: 0,
          pYes: 0.5,
          pNo: 0.5,
          status: "OPEN",
          marketVersion: 0
        });
      });
  });

  it("GET /api/portfolio returns the approved portfolio shape", async () => {
    app = await createApp();

    await http()
      .get("/api/portfolio")
      .expect(200)
      .expect((response: Response) => {
        const body = response.body as unknown;
        expect(body).toEqual({
          collateral: 1000,
          yesShares: 0,
          noShares: 0,
          payoutIfYes: 0,
          payoutIfNo: 0
        });
      });
  });

  it("POST /api/quote returns the approved quote shape", async () => {
    app = await createApp();

    await http()
      .post("/api/quote")
      .send({ outcome: "YES", shares: 10 })
      .expect(200)
      .expect((response: Response) => {
        const body = response.body as unknown as {
          cost: number;
          avgPrice: number;
          priceImpact: number;
          newPriceYes: number;
          marketVersion: number;
        };
        expect(body.cost).toBeCloseTo(5.124947951362557, 10);
        expect(body.avgPrice).toBeCloseTo(0.5124947951362557, 10);
        expect(body.priceImpact).toBeCloseTo(2.4989590272511464, 10);
        expect(body.newPriceYes).toBeCloseTo(0.52497918747894, 10);
        expect(body.marketVersion).toBe(0);
      });
  });

  it("normalizes validation errors", async () => {
    app = await createApp();

    await http()
      .post("/api/quote")
      .send({ outcome: "YES", shares: 0, extra: true })
      .expect(400)
      .expect((response: Response) => {
        const body = response.body as unknown as {
          code: string;
          message: string;
          details: unknown;
        };
        expect(body.code).toBe("VALIDATION_ERROR");
        expect(body.message).toBe("Request validation failed.");
        expect(body.details).toEqual(
          expect.arrayContaining([
            expect.objectContaining({ field: "shares" }),
            expect.objectContaining({ field: "extra" })
          ])
        );
      });
  });

  it("returns QUOTE_STALE for stale trades", async () => {
    app = await createApp();

    await http().post("/api/trade").send({ outcome: "YES", shares: 10, marketVersion: 0 });

    await http()
      .post("/api/trade")
      .send({ outcome: "NO", shares: 10, marketVersion: 0 })
      .expect(409)
      .expect((response: Response) => {
        const body = response.body as unknown;
        expect(body).toEqual({
          code: "QUOTE_STALE",
          message: "Market price changed. Review the updated quote and confirm again."
        });
      });
  });

  it("returns INSUFFICIENT_COLLATERAL when collateral cannot cover a trade", async () => {
    app = await createApp();

    await http().post("/api/trade").send({ outcome: "YES", shares: 1000, marketVersion: 0 });

    await http()
      .post("/api/trade")
      .send({ outcome: "YES", shares: 1000, marketVersion: 1 })
      .expect(422)
      .expect((response: Response) => {
        const body = response.body as unknown;
        expect(body).toEqual({
          code: "INSUFFICIENT_COLLATERAL",
          message: "You do not have enough USDC for this trade."
        });
      });
  });

  it("returns a safe INTERNAL_ERROR response for unexpected errors", async () => {
    const moduleRef = await Test.createTestingModule({
      imports: [AppModule]
    })
      .overrideProvider(GetMarketUseCase)
      .useValue({
        execute: () => Promise.reject(new Error("private failure"))
      })
      .compile();
    app = moduleRef.createNestApplication();
    configureApp(app);
    await app.init();

    await http()
      .get("/api/market")
      .expect(500)
      .expect((response: Response) => {
        const body = response.body as unknown;
        expect(body).toEqual({
          code: "INTERNAL_ERROR",
          message: "Something went wrong. Please try again."
        });
      });
  });
});
