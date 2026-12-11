import { defineConfig, globalIgnores } from "eslint/config";
import nextVitals from "eslint-config-next/core-web-vitals";
import nextTs from "eslint-config-next/typescript";

const eslintConfig = defineConfig([
  ...nextVitals,
  ...nextTs,

  // Override default ignores of eslint-config-next.
  globalIgnores([
    ".next/**",
    "out/**",
    "build/**",
    "next-env.d.ts",
  ]),

  /**
   * `scripts/` is operator and analysis tooling, not shipped code: one-off
   * probes and eval harnesses that read ad-hoc SQL projections and
   * third-party JSON whose shape is the thing being investigated. Naming a
   * type for every throwaway projection buys nothing there.
   *
   * `src/` stays strict, with no exceptions — it lints clean.
   */
  {
    files: ["scripts/**/*.mts", "scripts/**/*.ts"],
    rules: { "@typescript-eslint/no-explicit-any": "off" },
  },
]);

export default eslintConfig;
