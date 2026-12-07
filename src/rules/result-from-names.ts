import { AST_NODE_TYPES as T, ESLintUtils, type TSESTree } from "@typescript-eslint/utils";

type Node = TSESTree.Node;

// A name, a plain value, or an object or array of those; an object's values may be functions, each a whole result.
const isPlain = (node: Node): boolean => {
  switch (node.type) {
    case T.Identifier:
    case T.Literal:
    case T.ThisExpression:
      return true;
    case T.MemberExpression:
      return isPlain(node.object) && (!node.computed || isPlain(node.property) || isCondition(node.property));
    case T.TemplateLiteral:
      return node.expressions.every(isPlain);
    case T.ObjectExpression:
      return node.properties.every(isPlainPart);
    case T.ArrayExpression:
      return node.elements.every(isPlainElement);
    case T.UnaryExpression:
    case T.SpreadElement:
      return isPlain(node.argument);
    case T.ChainExpression:
    case T.TSAsExpression:
    case T.TSSatisfiesExpression:
    case T.TSNonNullExpression:
      return isPlain(node.expression);
    default:
      return false;
  }
};

const isPlainElement = (part: Node | null) => !part || isPlain(part);

const isPlainPart = (part: TSESTree.ObjectLiteralElement) => {
  const value = part.type === T.Property ? part.value : part.argument;

  return isOperand(value) || isFunction(value);
};

const isFunction = (node: Node) => node.type === T.ArrowFunctionExpression || node.type === T.FunctionExpression;

const isCall = (node: Node): node is TSESTree.CallExpression | TSESTree.NewExpression =>
  node.type === T.CallExpression || node.type === T.NewExpression;

// A one-expression callback whose body would pass as a result itself: `(p) => p.name`.
const isShortCallback = (node: Node) =>
  node.type === T.ArrowFunctionExpression && node.body.type !== T.BlockStatement && isResult(node.body);

const isSimpleArgument = (node: Node) => isPlain(node) || isCondition(node) || isShortCallback(node);

// One call of a name, its arguments plain, arithmetic or short callbacks: `isPlain(a)`, `cards.map(readCard)`.
const isFlatCall = (node: Node): boolean =>
  isCall(node) && isPlain(node.callee) && node.arguments.every(isSimpleArgument);

// A call of a name whose arguments may each be one flat call: `Promise.all(cards.map(readCard))`.
const isResultCall = (node: Node): boolean =>
  isCall(node) &&
  isPlain(node.callee) &&
  node.arguments.every((argument) => isSimpleArgument(argument) || isFlatCall(argument));

const isOperand = (node: Node): boolean => isPlain(node) || isCondition(node) || isFlatCall(node);

// Arithmetic or a condition whose operands are plain, one call each, or such conditions themselves.
const isCondition = (node: Node): boolean =>
  (node.type === T.BinaryExpression || node.type === T.LogicalExpression) &&
  isOperand(node.left) &&
  isOperand(node.right);

const isOneStep = (node: Node): boolean => {
  switch (node.type) {
    case T.CallExpression:
    case T.NewExpression:
      return isResultCall(node);
    case T.ConditionalExpression:
      return isOperand(node.test) && isOperand(node.consequent) && isOperand(node.alternate);
    case T.AwaitExpression:
      return isPlain(node.argument) || isOneStep(node.argument);
    default:
      return isCondition(node);
  }
};

const isWhole = (node: Node) => node.type === T.JSXElement || node.type === T.JSXFragment || isFunction(node);

// What a result may be: plain, one step over names, or a whole JSX tree or function.
const isResult = (node: Node): boolean => isPlain(node) || isOneStep(node) || isWhole(node);

const FUNCTIONS = new Set<string>([T.ArrowFunctionExpression, T.FunctionExpression, T.FunctionDeclaration]);

export const resultFromNames = ESLintUtils.RuleCreator.withoutDocs({
  meta: {
    type: "suggestion",
    messages: {
      named: "A result is built from names: give a nested call or an inline callback a name first",
    },
    schema: [],
  },
  defaultOptions: [],
  create: (context) => ({
    ReturnStatement: (node) => {
      const result = node.argument;
      const fn = context.sourceCode.getAncestors(node).findLast((ancestor) => FUNCTIONS.has(ancestor.type));
      const oneLine = fn?.loc.start.line === fn?.loc.end.line;

      if (!result || oneLine || isResult(result)) {
        return;
      }

      context.report({ node: result, messageId: "named" });
    },
  }),
});
