import { AST_NODE_TYPES, ESLintUtils, type TSESTree } from "@typescript-eslint/utils";

const isAssertion = (node: TSESTree.FunctionDeclaration) =>
  node.returnType?.typeAnnotation.type === AST_NODE_TYPES.TSTypePredicate && node.returnType.typeAnnotation.asserts;

const statementOf = (node: TSESTree.Node) =>
  node.parent?.type === AST_NODE_TYPES.ExportNamedDeclaration ? node.parent : node;

// An overload's implementation follows its signatures, which only a declaration can have.
const isOverloaded = (node: TSESTree.FunctionDeclaration) => {
  const container = statementOf(node).parent;
  const statements = container && "body" in container && Array.isArray(container.body) ? container.body : [];

  const signature = (statement: TSESTree.Node) => {
    const inner = statement.type === AST_NODE_TYPES.ExportNamedDeclaration ? statement.declaration : statement;

    return inner?.type === AST_NODE_TYPES.TSDeclareFunction && inner.id?.name === node.id?.name;
  };

  return statements.some(signature);
};

export const helperArrow = ESLintUtils.RuleCreator.withoutDocs({
  meta: {
    type: "suggestion",
    messages: {
      helper: "A named function is a const arrow",
    },
    schema: [],
  },
  defaultOptions: [],
  create: (context) => ({
    FunctionDeclaration: (node) => {
      if (!node.id || node.generator || isAssertion(node) || isOverloaded(node)) {
        return;
      }

      context.report({ node: node.id, messageId: "helper" });
    },
  }),
});
