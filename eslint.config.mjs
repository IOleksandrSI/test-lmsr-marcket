import js from "@eslint/js";
import tseslint from "typescript-eslint";

export default tseslint.config(
  {
    ignores: [
      "dist/**",
      "coverage/**",
      "node_modules/**",
      "**/*.cjs",
      "packages/api-client/src/generated/**"
    ]
  },
  js.configs.recommended,
  ...tseslint.configs.recommendedTypeChecked,
  {
    languageOptions: {
      parserOptions: {
        project: [
          "./apps/backend/tsconfig.app.json",
          "./apps/backend/tsconfig.spec.json",
          "./apps/frontend/tsconfig.app.json",
          "./apps/frontend/tsconfig.spec.json",
          "./packages/api-client/tsconfig.lib.json"
        ],
        tsconfigRootDir: import.meta.dirname
      }
    },
    rules: {
      "@typescript-eslint/consistent-type-imports": "error"
    }
  }
);
