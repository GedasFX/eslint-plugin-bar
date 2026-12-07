import { RuleTester } from "@typescript-eslint/rule-tester";
import * as svelteParser from "svelte-eslint-parser";
import { afterAll, describe, it } from "vitest";
import { uiTextShort } from "./ui-text-short.ts";

RuleTester.afterAll = afterAll;
RuleTester.describe = describe;
RuleTester.it = it;

const tester = new RuleTester({ languageOptions: { parser: svelteParser } });

const long = "Drop a recording of your Collection Book here to start the scan";

const valid = (code: string) => ({ code, filename: "Test.svelte" });

const invalid = (code: string) => ({ code, filename: "Test.svelte", errors: [{ messageId: "long" as const }] });

tester.run("ui-text-short", uiTextShort, {
  valid: [
    valid("<h1>Fortnite STW Collection Exporter</h1>"),
    valid('<button aria-label="Download CSV"><Icon /></button>'),
    valid("<p>{count} cards found</p>"),
    valid("<p>{'Ten words: one two three four five six seven eight'}</p>"),
    valid('<script lang="ts">const note = "a string outside markup can be as long as it needs to be, here";</script>'),
    valid(`<style>/* ${long} */ .a { color: red; }</style>`),
    valid(`<input placeholder={hint} title={\`${long}\`} />`),
    valid(`<p class="${long}">Short</p>`),
  ],
  invalid: [
    invalid(`<p>${long}</p>`),
    invalid("<p>Pick a file. Then press start.</p>"),
    invalid(`<p>{"${long}"}</p>`),
    invalid(`<input placeholder="${long}" />`),
    invalid(`<button aria-label={"${long}"} />`),
    invalid(`<img alt="${long}" />`),
    invalid(`<a title="${long}">Home</a>`),
    invalid(`{#if shown}<p>${long}</p>{/if}`),
  ],
});
