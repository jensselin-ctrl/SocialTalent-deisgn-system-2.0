import js from "@eslint/js";
import globals from "globals";
import tsPlugin from "@typescript-eslint/eslint-plugin";
import tsParser from "@typescript-eslint/parser";
import reactPlugin from "eslint-plugin-react";
import reactHooks from "eslint-plugin-react-hooks";
import storybook from "eslint-plugin-storybook";

export default [
  // "dist" alone only matches the root build output — the prototype
  // workspaces have their own dist/ folders that must be ignored too.
  { ignores: ["**/dist", "node_modules", "storybook-static"] },
  js.configs.recommended,
  {
    files: ["**/*.{ts,tsx}"],
    languageOptions: {
      parser: tsParser,
      parserOptions: { ecmaVersion: "latest", sourceType: "module", ecmaFeatures: { jsx: true } },
      globals: { ...globals.browser },
    },
    plugins: {
      "@typescript-eslint": tsPlugin,
      react: reactPlugin,
      "react-hooks": reactHooks,
    },
    settings: { react: { version: "detect" } },
    rules: {
      ...tsPlugin.configs.recommended.rules,
      ...reactPlugin.configs.recommended.rules,
      ...reactHooks.configs.recommended.rules,
      "react/react-in-jsx-scope": "off",
      "react/prop-types": "off",
      "@typescript-eslint/no-unused-vars": ["warn", { argsIgnorePattern: "^_" }],
      // The TypeScript compiler already errors on unresolved identifiers;
      // the base rule can't see ambient DOM/React types and misfires on them.
      "no-undef": "off",
    },
  },
  {
    files: ["scripts/**", "*.config.{js,mjs,cjs}", "eslint.config.js"],
    languageOptions: { globals: { ...globals.node } },
  },
  {
    // Story copy is prose — apostrophes and quotes in JSX text are fine here.
    files: ["**/*.stories.tsx"],
    rules: { "react/no-unescaped-entities": "off" },
  },
  ...storybook.configs["flat/recommended"],
];
