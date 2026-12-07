import { ESLintUtils, type TSESTree } from "@typescript-eslint/utils";

const MIN_STATEMENTS = 4;
const MAX_WORDS = 10;

export const blockComment = ESLintUtils.RuleCreator.withoutDocs({
  meta: {
    type: "suggestion",
    messages: {
      missing: "A group of 4 or more statements opens with a comment that names its step",
      long: "A group's comment is an action of at most 10 words",
    },
    schema: [],
  },
  defaultOptions: [],
  create: (context) => {
    const { sourceCode } = context;

    // The comments right above a statement, with no blank line between them or below them.
    const attached = (statement: TSESTree.Statement) => {
      const comments = sourceCode.getCommentsBefore(statement);
      let line = statement.loc.start.line;
      let first = comments.length;

      while (first > 0 && comments[first - 1].loc.end.line === line - 1) {
        first--;
        line = comments[first].loc.start.line;
      }

      return comments.slice(first);
    };

    const startOf = (statement: TSESTree.Statement) => {
      const [comment] = attached(statement);
      const first = comment ?? statement;

      return first.loc.start.line;
    };

    const check = (group: TSESTree.Statement[]) => {
      const comments = attached(group[0]);
      const words = comments.flatMap((comment) => comment.value.split(/\s+/).filter(Boolean));

      if (comments.length === 0) {
        context.report({ node: group[0], messageId: "missing" });
      } else if (words.length > MAX_WORDS) {
        context.report({ node: comments[0], messageId: "long" });
      }
    };

    return {
      BlockStatement: (block) => {
        const groups: TSESTree.Statement[][] = [];

        for (const [i, statement] of block.body.entries()) {
          const previous = block.body[i - 1];
          const apart = !previous || startOf(statement) - previous.loc.end.line > 1;

          if (apart) {
            groups.push([statement]);
          } else {
            groups.at(-1)!.push(statement);
          }
        }

        for (const group of groups) {
          if (group.length >= MIN_STATEMENTS) {
            check(group);
          }
        }
      },
    };
  },
});
