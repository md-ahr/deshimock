import { defineConfig, globalIgnores } from "eslint/config";
import nextVitals from "eslint-config-next/core-web-vitals";
import nextTs from "eslint-config-next/typescript";
import eslintConfigPrettier from "eslint-config-prettier";

import noExecuteSql from "./eslint-rules/no-execute-sql.mjs";

const eslintConfig = defineConfig([
  ...nextVitals,
  ...nextTs,
  eslintConfigPrettier,
  {
    settings: {
      react: {
        // eslint-plugin-react 7's "detect" calls context.getFilename, removed in ESLint 10.
        version: "19.2.8",
      },
    },
    rules: {
      "no-console": "error",
      "no-debugger": "error",
      eqeqeq: ["error", "always"],
    },
  },
  {
    plugins: {
      deshimock: {
        rules: {
          "no-execute-sql": noExecuteSql,
        },
      },
    },
    rules: {
      "deshimock/no-execute-sql": "error",
    },
  },
  globalIgnores([
    ".next/**",
    ".open-next/**",
    ".wrangler/**",
    "out/**",
    "build/**",
    "coverage/**",
    "next-env.d.ts",
    "pnpm-lock.yaml",
  ]),
]);

export default eslintConfig;
