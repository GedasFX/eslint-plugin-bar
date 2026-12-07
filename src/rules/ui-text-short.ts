import { AST_NODE_TYPES, ESLintUtils, type TSESTree } from "@typescript-eslint/utils";
import type { AST } from "svelte-eslint-parser";

const MAX_WORDS = 10;

const LABELS = new Set(["aria-label", "title", "placeholder", "alt"]);

const NOT_MARKUP = new Set<string>(["SvelteScriptElement", "SvelteStyleElement"]);

const isLong = (text: string) => {
  const words = text.split(/\s+/).filter(Boolean);

  return words.length > MAX_WORDS || /[.!?]\s+\S/.test(text);
};

const stringOf = (expression: TSESTree.Node) =>
  expression.type === AST_NODE_TYPES.Literal && typeof expression.value === "string" ? expression.value : undefined;

const textOf = (part: AST.SvelteLiteral | AST.SvelteMustacheTagText) =>
  part.type === "SvelteLiteral" ? part.value : stringOf(part.expression as TSESTree.Node);

export const uiTextShort = ESLintUtils.RuleCreator.withoutDocs({
  meta: {
    type: "suggestion",
    messages: {
      long: "Visible text is one sentence of at most 10 words: rethink the UI (an icon, a label, the layout)",
    },
    schema: [],
  },
  defaultOptions: [],
  create: (context) => {
    const check = (node: TSESTree.Node | AST.SvelteNode, text: string | undefined) => {
      if (text && isLong(text)) {
        context.report({ node: node as TSESTree.Node, messageId: "long" });
      }
    };

    return {
      SvelteText: (node: AST.SvelteText) => {
        if (!NOT_MARKUP.has(node.parent.type)) {
          check(node, node.value);
        }
      },
      SvelteMustacheTag: (node: AST.SvelteMustacheTag) => {
        if (node.kind === "text" && node.parent.type !== "SvelteAttribute") {
          check(node, stringOf(node.expression as TSESTree.Node));
        }
      },
      SvelteAttribute: (node: AST.SvelteAttribute) => {
        if (LABELS.has(node.key.name) && node.value.length === 1) {
          check(node, textOf(node.value[0]));
        }
      },
    };
  },
});
