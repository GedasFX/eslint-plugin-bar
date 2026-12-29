import { AST_NODE_TYPES, ESLintUtils, type TSESTree } from "@typescript-eslint/utils";
import type { AST } from "svelte-eslint-parser";

const DRAWN_ONCE = new Set(["button", "input", "select", "textarea", "dialog"]);

const typeOf = (attribute: AST.SvelteAttribute) => {
  const [part] = attribute.value;

  if (part?.type === "SvelteLiteral") {
    return part.value;
  }

  const expression = part?.expression as TSESTree.Node | undefined;

  return expression?.type === AST_NODE_TYPES.Literal ? expression.value : undefined;
};

const isHidden = (element: AST.SvelteElement) =>
  element.startTag.attributes.some(
    (attribute) =>
      attribute.type === "SvelteAttribute" && attribute.key.name === "type" && typeOf(attribute) === "hidden",
  );

export const uiElements = ESLintUtils.RuleCreator.withoutDocs({
  meta: {
    type: "suggestion",
    messages: {
      raw: "A raw <{{name}}> belongs in src/lib/ui/: use the component there, or make it there first",
    },
    schema: [],
  },
  defaultOptions: [],
  create: (context) => ({
    SvelteElement: (node: AST.SvelteElement) => {
      if (node.kind !== "html" || node.name.type !== "SvelteName" || !DRAWN_ONCE.has(node.name.name)) {
        return;
      }

      const { name } = node.name;

      if (name === "input" && isHidden(node)) {
        return;
      }

      context.report({ node: node.startTag as unknown as TSESTree.Node, messageId: "raw", data: { name } });
    },
  }),
});
