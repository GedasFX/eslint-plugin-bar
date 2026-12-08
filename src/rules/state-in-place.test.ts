import { RuleTester } from "@typescript-eslint/rule-tester";
import { afterAll, describe, it } from "vitest";
import { stateInPlace } from "./state-in-place.ts";

RuleTester.afterAll = afterAll;
RuleTester.describe = describe;
RuleTester.it = it;

const tester = new RuleTester({ languageOptions: { parserOptions: { sourceType: "module" } } });

const file = { filename: "state.svelte.ts" };

tester.run("state-in-place", stateInPlace as never, {
  valid: [
    { ...file, code: "const seen = new Set<string>(); const read = seen.has('a');" },
    { ...file, code: "const date = new Date();" },
    { ...file, code: "let items = $state.raw(new Map());" },
    { ...file, code: "let count = $state(0);" },
  ],
  invalid: [
    { ...file, code: "const seen = new Set<string>(); seen.add('a');", errors: [{ messageId: "mutableSetUsed" }] },
    { ...file, code: "let seen = $state(new Set<string>());", errors: [{ messageId: "mutableSetUsed" }] },
    { ...file, code: "let by = $state(new Map());", errors: [{ messageId: "mutableMapUsed" }] },
    { ...file, code: "let when = $state(new Date());", errors: [{ messageId: "mutableDateUsed" }] },
    { ...file, code: "let at = $state(new URL('https://a.b'));", errors: [{ messageId: "mutableURLUsed" }] },
    { ...file, code: "let q = $state(new URLSearchParams());", errors: [{ messageId: "mutableURLSearchParamsUsed" }] },
    {
      ...file,
      code: "let seen = $state(new Set<string>()); seen.add('a');",
      errors: [{ messageId: "mutableSetUsed" }],
    },
  ],
});
