import { RuleTester } from "@typescript-eslint/rule-tester";
import * as svelteParser from "svelte-eslint-parser";
import { afterAll, describe, it } from "vitest";
import { uiElements } from "./ui-elements.ts";

RuleTester.afterAll = afterAll;
RuleTester.describe = describe;
RuleTester.it = it;

const tester = new RuleTester({ languageOptions: { parser: svelteParser } });

const valid = (code: string) => ({ code, filename: "Test.svelte" });

const invalid = (code: string, name: string) => ({
  code,
  filename: "Test.svelte",
  errors: [{ messageId: "raw" as const, data: { name } }],
});

tester.run("ui-elements", uiElements, {
  valid: [
    valid("<Button>Save</Button>"),
    valid('<form method="POST"><a href="/">Home</a></form>'),
    valid('<input type="hidden" name="id" value={id} />'),
    valid('<input type={"hidden"} name="id" />'),
    valid("<ui.button />"),
  ],
  invalid: [
    invalid("<button>Save</button>", "button"),
    invalid("<input />", "input"),
    invalid('<input type="checkbox" />', "input"),
    invalid("<input {type} />", "input"),
    invalid("<input type={kind} />", "input"),
    invalid("<select></select>", "select"),
    invalid("<textarea></textarea>", "textarea"),
    invalid("{#if open}<dialog></dialog>{/if}", "dialog"),
  ],
});
