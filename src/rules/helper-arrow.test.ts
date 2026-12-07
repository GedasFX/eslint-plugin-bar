import { RuleTester } from "@typescript-eslint/rule-tester";
import { afterAll, describe, it } from "vitest";
import { helperArrow } from "./helper-arrow.ts";

RuleTester.afterAll = afterAll;
RuleTester.describe = describe;
RuleTester.it = it;

const tester = new RuleTester();

tester.run("helper-arrow", helperArrow, {
  valid: [
    "export default function () { return null; }",
    "const open = (event: Event) => { event.preventDefault(); };",
    "const useShelf = () => 1;",
    "function* pages() { yield 1; }",
    "function assertBook(x: unknown): asserts x is string {}",
    "function pick(x: string): string; function pick(x: number): number; function pick(x: unknown) { return x; }",
    "export function pick(x: string): string; export function pick(x: unknown) { return x; }",
  ],
  invalid: [
    { code: "export function BookTabs() { return null; }", errors: [{ messageId: "helper" }] },
    { code: "function pathOf() { return 1; }", errors: [{ messageId: "helper" }] },
    { code: "export function pathOf() { return 1; }", errors: [{ messageId: "helper" }] },
  ],
});
