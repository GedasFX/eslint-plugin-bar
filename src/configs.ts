import type { Linter } from "eslint";
import svelte from "eslint-plugin-svelte";
import tseslint from "typescript-eslint";
import { plugin } from "./plugin.ts";

const MULTILINE = [
  "multiline-block-like",
  "multiline-expression",
  "multiline-const",
  "multiline-let",
  "multiline-export",
  "multiline-type",
];

const handler = (selector: string) => ({
  selector,
  message: "A handler longer than one expression is a named function in the script",
});

const TS_FILES = ["**/*.ts"];
const SVELTE_FILES = ["**/*.svelte", "**/*.svelte.ts"];
const UI_FILES = ["**/src/lib/ui/**"];

// The upstream rule behind each bar id: off, so a violation reports once, under bar's id.
const UPSTREAM_CORE = [
  "no-nested-ternary",
  "curly",
  "@stylistic/padding-line-between-statements",
  "sonarjs/cognitive-complexity",
  "@typescript-eslint/no-explicit-any",
  "@typescript-eslint/consistent-type-imports",
];

const UPSTREAM_SVELTE = ["svelte/block-lang", "svelte/prefer-svelte-reactivity", "svelte/no-inline-styles"];

// TypeScript reports an unknown name; typescript-eslint turns this off for .ts files only.
const COVERED_BY_TYPES = ["no-undef"];

const off = (ids: string[]): Linter.RulesRecord => Object.fromEntries(ids.map((id) => [id, "off"]));

const coreRules: Linter.RulesRecord = {
  "bar/no-nested-ternary": "error",
  "bar/braces-always": ["error", "all"],
  "bar/blank-before-return": ["error", { blankLine: "always", prev: "*", next: "return" }],
  "bar/blank-around-multiline": [
    "error",
    { blankLine: "always", prev: "*", next: MULTILINE },
    { blankLine: "always", prev: MULTILINE, next: "*" },
  ],
  "bar/complexity": ["error", 25],
  "bar/complexity-warn": ["warn", 15],
  "bar/types-pass": "error",
  "bar/server-types": "error",
  "bar/helper-arrow": "error",
  "bar/block-comment": "error",
  "bar/result-from-names": "error",
};

const svelteRules: Linter.RulesRecord = {
  "bar/typescript-only": ["error", { script: "ts" }],
  "bar/state-in-place": "error",
  "bar/no-inline-style": "error",
  "bar/ui-text-short": "error",
  "bar/handlers-in-body": [
    "error",
    handler("SvelteAttribute > SvelteMustacheTag > ArrowFunctionExpression[body.type='BlockStatement']"),
    handler("SvelteAttribute > SvelteMustacheTag > FunctionExpression"),
    handler("SvelteDirective[kind='EventHandler'] > ArrowFunctionExpression[body.type='BlockStatement']"),
    handler("SvelteDirective[kind='EventHandler'] > FunctionExpression"),
  ],
};

export const core: Linter.Config[] = [
  {
    name: "bar/core",
    files: TS_FILES,
    plugins: { bar: plugin },
    languageOptions: { parser: tseslint.parser },
    rules: { ...off([...UPSTREAM_CORE, ...COVERED_BY_TYPES]), ...coreRules },
  },
];

export const svelteConfig: Linter.Config[] = [
  ...core,
  ...(svelte.configs.base as Linter.Config[]),
  {
    name: "bar/svelte",
    files: SVELTE_FILES,
    plugins: { bar: plugin },
    languageOptions: { parserOptions: { parser: tseslint.parser } },
    rules: { ...off([...UPSTREAM_CORE, ...UPSTREAM_SVELTE, ...COVERED_BY_TYPES]), ...coreRules, ...svelteRules },
  },
  {
    name: "bar/svelte-outside-ui",
    files: ["**/*.svelte"],
    ignores: UI_FILES,
    plugins: { bar: plugin },
    rules: { "bar/ui-elements": "error" },
  },
];
