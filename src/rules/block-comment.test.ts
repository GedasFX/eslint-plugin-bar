import { RuleTester } from "@typescript-eslint/rule-tester";
import { afterAll, describe, it } from "vitest";
import { blockComment } from "./block-comment.ts";

RuleTester.afterAll = afterAll;
RuleTester.describe = describe;
RuleTester.it = it;

const tester = new RuleTester();

const fn = (body: string) => `const f = () => {\n${body}\n};`;

tester.run("block-comment", blockComment, {
  valid: [
    fn("  const a = 1;\n  const b = 2;\n  const c = 3;"),
    fn("  // Pick the sample times.\n  const a = 1;\n  const b = 2;\n  const c = 3;\n  const d = 4;"),
    fn("  const a = 1;\n  const b = 2;\n\n  const c = 3;\n  const d = 4;"),
    "const a = 1;\nconst b = 2;\nconst c = 3;\nconst d = 4;",
  ],
  invalid: [
    { code: fn("  const a = 1;\n  const b = 2;\n  const c = 3;\n  const d = 4;"), errors: [{ messageId: "missing" }] },
    {
      code: fn("  // Pick the sample times.\n\n  const a = 1;\n  const b = 2;\n  const c = 3;\n  const d = 4;"),
      errors: [{ messageId: "missing" }],
    },
    {
      code: fn(
        "  // Pick the times at which the video is sampled, ten each second.\n  const a = 1;\n  const b = 2;\n  const c = 3;\n  const d = 4;",
      ),
      errors: [{ messageId: "long" }],
    },
  ],
});
