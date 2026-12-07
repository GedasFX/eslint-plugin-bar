import { RuleTester } from "@typescript-eslint/rule-tester";
import { afterAll, describe, it } from "vitest";
import { resultFromNames } from "./result-from-names.ts";

RuleTester.afterAll = afterAll;
RuleTester.describe = describe;
RuleTester.it = it;

const tester = new RuleTester({ languageOptions: { parserOptions: { ecmaFeatures: { jsx: true } } } });

const fn = (result: string) => `const f = () => {\n  const near = 1;\n\n  return ${result};\n};`;

tester.run("result-from-names", resultFromNames, {
  valid: [
    fn("near"),
    fn("{ message: 'No book by that name', near }"),
    fn("[near, card.top]"),
    fn("statements.some(signature)"),
    fn("a === b && c === d"),
    fn("sum / a.length"),
    fn("<main>{near}</main>"),
    fn("(thumb) => {\n    near(thumb);\n  }"),
    fn("ready ? message : 'video.file.unreadable'"),
    fn("isCode(message) ? message : 'video.file.unreadable'"),
    fn("isPlain(node.object) && isPlain(node.property)"),
    fn("words.length > MAX_WORDS || PATTERN.test(text)"),
    fn("Math.abs(data[i + 1] - g) <= tolerance"),
    fn("{ Program: (node) => {\n    report(node);\n  } }"),
    fn("words.map(({ text, bbox }) => ({ text, left: bbox.x0, right: bbox.x1 }))"),
    fn("sum.map((channel) => channel / count)"),
    fn("{ ...card, name, slots: readSlots(frame, card) }"),
    fn("Promise.all(cards.map(readCard))"),
    fn("{ watch: { x: LIST.left, width: LIST.right - LIST.left }, read }"),
    fn("entries.map(([name, items]) => ({ name, slots: slotted(items) }))"),
    "const pages = (list) => list.map((p) => pageOf(p));",
    "const one = () => { return list.map((p) => pageOf(p)); };",
  ],
  invalid: [
    { code: fn("nearPeople(list).map((p) => p.name)"), errors: [{ messageId: "named" }] },
    { code: fn("{ near: nearPeople(list).map((p) => p.name) }"), errors: [{ messageId: "named" }] },
    { code: fn("grey(context.getImageData(0, 0, 1, 1).data)"), errors: [{ messageId: "named" }] },
    { code: fn("edges[Math.floor(edges.length / 2)]"), errors: [{ messageId: "named" }] },
    { code: fn("format(trim(read(text)))"), errors: [{ messageId: "named" }] },
    { code: fn("list.map((p) => {\n    return pageOf(p);\n  })"), errors: [{ messageId: "named" }] },
  ],
});
