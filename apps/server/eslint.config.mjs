import { defineConfig, globalIgnores } from "eslint/config";
import baseConfig from "@hono/eslint-config";

const eslintConfig = defineConfig([
  ...baseConfig,
  {
    languageOptions: {
      parserOptions: {
        projectService: true,
        tsconfigRootDir: import.meta.dirname,
      },
    },
  },
  globalIgnores(["dist/**", "eslint.config.mjs"]),
]);

export default eslintConfig;
