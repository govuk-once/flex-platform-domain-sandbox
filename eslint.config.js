// The platform's base rules, as its `@repo/eslint-config` has them.

import path from "node:path";

import eslint from "@eslint/js";
import { defineConfig, includeIgnoreFile } from "eslint/config";
import prettier from "eslint-plugin-prettier/recommended";
import simpleImportSort from "eslint-plugin-simple-import-sort";
import tseslint from "typescript-eslint";

const rootDir = import.meta.dirname;

export default defineConfig(
  includeIgnoreFile(path.join(rootDir, ".gitignore")),
  eslint.configs.recommended,
  ...tseslint.configs.recommendedTypeChecked,
  prettier,
  {
    plugins: {
      "simple-import-sort": simpleImportSort,
    },
    languageOptions: {
      parserOptions: {
        projectService: true,
        tsconfigRootDir: rootDir,
      },
    },
    rules: {
      "@typescript-eslint/no-unused-vars": [
        "error",
        { argsIgnorePattern: "^_" },
      ],
      "@typescript-eslint/consistent-type-imports": "error",
      "@typescript-eslint/no-floating-promises": "error",
      "@typescript-eslint/no-deprecated": "error",
      "@typescript-eslint/no-non-null-assertion": "error",
      "simple-import-sort/imports": "error",
      "simple-import-sort/exports": "error",
    },
  },
  // An `.api.test.ts` file also runs against the deployed domain, which a mock of the test's own
  // never reaches: there the test would fail, or pass without testing what it says.
  {
    files: ["**/*.api.test.ts"],
    rules: {
      "no-restricted-properties": [
        "error",
        ...[
          "mock",
          "doMock",
          "spyOn",
          "stubEnv",
          "stubGlobal",
          "useFakeTimers",
        ].map((property) => ({
          object: "vi",
          property,
          message:
            "An .api.test.ts file also runs against the deployed domain, which this never reaches.",
        })),
      ],
    },
  },
);
