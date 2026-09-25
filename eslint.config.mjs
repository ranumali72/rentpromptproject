import { defineConfig } from "eslint/config";
import nextCoreWebVitals from "eslint-config-next/core-web-vitals";

// Flat config for ESLint 9 (`next lint` and .eslintrc.json were removed in Next 16).
// Same rule set as before: next/core-web-vitals.
export default defineConfig([
  {
    extends: [...nextCoreWebVitals],
  },
]);
