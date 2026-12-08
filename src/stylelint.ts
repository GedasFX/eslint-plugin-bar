import type { Config } from "stylelint";

const GUIDE = "https://github.com/GedasFX/quest/blob/main/skills/style-guide/svelte.md";

const SCALE_PROPERTIES = [
  "color",
  "background",
  "background-color",
  "border-color",
  "outline-color",
  "fill",
  "stroke",
  "font-family",
  "font-size",
  "font-weight",
  "line-height",
  "/^margin(-(top|right|bottom|left)|-(inline|block)(-start|-end)?)?$/",
  "/^padding(-(top|right|bottom|left)|-(inline|block)(-start|-end)?)?$/",
  "gap",
  "row-gap",
  "column-gap",
  "border-radius",
  "box-shadow",
  "text-shadow",
];

const ALLOWED_VALUES = [
  "/^var\\(--/",
  "0",
  "auto",
  "none",
  "inherit",
  "initial",
  "unset",
  "currentColor",
  "transparent",
];

const APP_CSS = "src/app.css";

export default {
  plugins: ["stylelint-declaration-strict-value", "stylelint-value-no-unknown-custom-properties"],
  overrides: [{ files: ["**/*.svelte"], customSyntax: "postcss-html" }],
  rules: {
    "scale-unlimited/declaration-strict-value": [
      SCALE_PROPERTIES,
      {
        ignoreFunctions: false,
        ignoreValues: ALLOWED_VALUES,
        message: `bar/style-scale: a value on a scale comes from a theme variable, not "\${value}" (${GUIDE})`,
      },
    ],
    "csstools/value-no-unknown-custom-properties": [true, { importFrom: [APP_CSS] }],
    "at-rule-disallowed-list": [
      ["apply"],
      { message: `bar/style-scoped: no @apply, a component styles itself in plain CSS (${GUIDE})` },
    ],
    "selector-pseudo-class-disallowed-list": [
      ["global"],
      { message: `bar/style-scoped: no :global, a component styles itself (${GUIDE})` },
    ],
  },
} satisfies Config;
