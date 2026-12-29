import stylistic from "@stylistic/eslint-plugin";
import tseslint from "typescript-eslint";
import type { ESLint, Rule } from "eslint";
import { builtinRules } from "eslint/use-at-your-own-risk";
import { rules as sonarjs } from "eslint-plugin-sonarjs";
import svelte from "eslint-plugin-svelte";
import { blockComment } from "./rules/block-comment.ts";
import { helperArrow } from "./rules/helper-arrow.ts";
import { stateInPlace } from "./rules/state-in-place.ts";
import { resultFromNames } from "./rules/result-from-names.ts";
import { uiElements } from "./rules/ui-elements.ts";
import { uiTextShort } from "./rules/ui-text-short.ts";

const GUIDE = "https://github.com/GedasFX/quest/blob/main/skills/style-guide";

const GUIDE_FILES: Record<string, string> = {
  "typescript-only": "svelte.md",
  "state-in-place": "svelte.md",
  "handlers-in-body": "svelte.md",
  "no-inline-style": "svelte.md",
  "server-types": "svelte.md",
  "ui-elements": "components.md",
};

const asRule = (rule: unknown) => rule as Rule.RuleModule;

const tsRules = (tseslint.plugin as unknown as ESLint.Plugin).rules!;

// Registered under the guide's ids, so a lint message names its reasoning.
const rules: Record<string, Rule.RuleModule> = {
  "no-nested-ternary": builtinRules.get("no-nested-ternary")!,
  "braces-always": builtinRules.get("curly")!,
  "blank-before-return": asRule(stylistic.rules["padding-line-between-statements"]),
  "blank-around-multiline": asRule(stylistic.rules["padding-line-between-statements"]),
  complexity: asRule(sonarjs["cognitive-complexity"]),
  "complexity-warn": asRule(sonarjs["cognitive-complexity"]),
  "types-pass": asRule(tsRules["no-explicit-any"]),
  "server-types": asRule(tsRules["consistent-type-imports"]),
  "typescript-only": asRule(svelte.rules["block-lang"]),
  "state-in-place": stateInPlace,
  "no-inline-style": asRule(svelte.rules["no-inline-styles"]),
  "handlers-in-body": builtinRules.get("no-restricted-syntax")!,
  "helper-arrow": asRule(helperArrow),
  "block-comment": asRule(blockComment),
  "result-from-names": asRule(resultFromNames),
  "ui-elements": asRule(uiElements),
  "ui-text-short": asRule(uiTextShort),
};

const withGuide = (id: string, rule: Rule.RuleModule): Rule.RuleModule => ({
  ...rule,
  meta: {
    ...rule.meta,
    docs: { ...rule.meta?.docs, url: `${GUIDE}/${GUIDE_FILES[id] ?? "SKILL.md"}` },
  },
});

export const plugin = {
  meta: { name: "eslint-plugin-bar" },
  rules: Object.fromEntries(Object.entries(rules).map(([id, rule]) => [id, withGuide(id, rule)])),
} satisfies ESLint.Plugin;
