import { defineConfig } from "orval";

export default defineConfig({
  lmsrMarket: {
    input: "openapi/openapi.json",
    output: {
      mode: "tags-split",
      target: "packages/api-client/src/generated/index.ts",
      schemas: "packages/api-client/src/generated/model",
      client: "react-query",
      httpClient: "axios",
      indexFiles: true,
      override: {
        mutator: {
          path: "packages/api-client/src/mutator/axios-instance.ts",
          name: "customInstance"
        }
      }
    }
  },
  lmsrMarketSchemas: {
    input: "openapi/openapi.json",
    output: {
      mode: "single",
      target: "packages/api-client/src/generated/zod/index.ts",
      client: "zod"
    }
  }
});
