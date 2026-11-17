import { defineConfig } from "eslint/config";
import { fixupConfigRules } from "@eslint/compat";
import nextCoreWebVitals from "eslint-config-next/core-web-vitals";
import tseslint from "typescript-eslint";

// Flat config (`next lint` and .eslintrc.json were removed in Next 16).
// Same rule set as before: next/core-web-vitals.
export default defineConfig([
  {
    // eslint-plugin-react / -import / -jsx-a11y (bundled by eslint-config-next) still call rule-context
    // methods that ESLint 10 removed (e.g. context.getFilename); fixupConfigRules restores them
    // (same approach as payload-backend's eslint.config.mjs).
    extends: [...fixupConfigRules(nextCoreWebVitals)],
  },
  {
    // eslint-config-next parses .js/.jsx/.mjs with its bundled Babel parser, whose scope manager lacks
    // the addGlobals() method ESLint 10 requires ("scopeManager.addGlobals is not a function").
    // Parse them with typescript-eslint's parser instead, as payload-backend already does for every
    // file (its config includes eslint-config-next/typescript). .ts/.tsx already use this parser.
    files: ["**/*.{js,jsx,mjs}"],
    languageOptions: { parser: tseslint.parser },
  },
]);
