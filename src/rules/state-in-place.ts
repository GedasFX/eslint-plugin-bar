import type { Rule } from "eslint";
import svelte from "eslint-plugin-svelte";
import type { TSESTree } from "@typescript-eslint/utils";

const upstream = svelte.rules["prefer-svelte-reactivity"] as unknown as Rule.RuleModule;

const MESSAGES: Record<string, string> = {
  Date: "mutableDateUsed",
  Map: "mutableMapUsed",
  Set: "mutableSetUsed",
  URL: "mutableURLUsed",
  URLSearchParams: "mutableURLSearchParamsUsed",
};

const builtinOf = (node: TSESTree.CallExpression) => {
  const [argument] = node.arguments;

  if (node.callee.type !== "Identifier" || node.callee.name !== "$state" || argument?.type !== "NewExpression") {
    return undefined;
  }

  return argument.callee.type === "Identifier" && argument.callee.name in MESSAGES ? argument : undefined;
};

// Upstream's rule reports only a built-in that the file changes; one held in `$state` is wrong changed or not.
export const stateInPlace: Rule.RuleModule = {
  meta: upstream.meta,
  create: (context) => {
    const reported = new Set<unknown>();

    const tracking = Object.create(context, {
      report: {
        value: (descriptor: Rule.ReportDescriptor) => {
          if ("node" in descriptor) {
            reported.add(descriptor.node);
          }

          context.report(descriptor);
        },
      },
    }) as Rule.RuleContext;

    const listeners = upstream.create(tracking);
    const inState: TSESTree.NewExpression[] = [];

    return {
      ...listeners,
      CallExpression: (node) => {
        const built = builtinOf(node as unknown as TSESTree.CallExpression);

        if (built) {
          inState.push(built);
        }
      },
      "Program:exit": (node) => {
        (listeners["Program:exit"] as ((node: unknown) => void) | undefined)?.(node);

        for (const built of inState) {
          if (!reported.has(built)) {
            context.report({
              node: built as never,
              messageId: MESSAGES[(built.callee as TSESTree.Identifier).name],
            });
          }
        }
      },
    };
  },
};
