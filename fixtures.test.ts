import { execFileSync } from "node:child_process";
import { mkdtempSync, readdirSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import js from "@eslint/js";
import { ESLint } from "eslint";
import svelteRecommended from "eslint-plugin-svelte";
import tseslint from "typescript-eslint";
import stylelint from "stylelint";
import { describe, expect, it } from "vitest";
import plugin from "./src/index.ts";
import stylelintConfig from "./src/stylelint.ts";

const ROOT = import.meta.dirname;

const idOf = (path: string) => path.split("/").at(-1)!.split(".")[0];

const summarize = (result: ESLint.LintResult) => ({
  file: result.filePath.slice(ROOT.length + 1),
  id: idOf(result.filePath),
  rules: new Set(result.messages.map((message) => message.ruleId)),
  fatal: result.messages.filter((message) => message.fatal).map((message) => message.message),
});

const lintScripts = async (dir: string) => {
  const eslint = new ESLint({ cwd: ROOT, overrideConfigFile: true, overrideConfig: plugin.configs!.svelte as never });
  const results = await eslint.lintFiles([`fixtures/${dir}/**/*.{ts,svelte}`]);

  return results.map(summarize);
};

const lintStyles = async (dir: string) => {
  const { results } = await stylelint.lint({
    cwd: ROOT,
    files: [`fixtures/${dir}/**/*.{css,svelte}`],
    config: {
      ...stylelintConfig,
      rules: {
        ...stylelintConfig.rules,
        "csstools/value-no-unknown-custom-properties": [true, { importFrom: ["fixtures/app.css"] }],
      },
    },
    configBasedir: ROOT,
  });

  return results.map((result) => ({
    file: result.source!.slice(ROOT.length + 1),
    id: idOf(result.source!),
    messages: result.warnings.map((warning) => `${warning.rule} ${warning.text}`),
  }));
};

const STYLE_IDS = new Set(["style-scale", "style-scoped", "style-unknown-var"]);

const MARKERS: Record<string, string> = {
  "style-scale": "bar/style-scale",
  "style-scoped": "bar/style-scoped",
  "style-unknown-var": "csstools/value-no-unknown-custom-properties",
};

describe("violations", async () => {
  const scripts = (await lintScripts("violations")).filter((entry) => !STYLE_IDS.has(entry.id));
  const styles = (await lintStyles("violations")).filter((entry) => STYLE_IDS.has(entry.id));

  it.each(scripts.map((entry) => [entry.file, entry] as const))("%s reports its id", (_file, entry) => {
    expect(entry.fatal).toEqual([]);
    expect(entry.rules).toContain(`bar/${entry.id}`);
  });

  it.each(styles.map((entry) => [entry.file, entry] as const))("%s reports its id", (_file, entry) => {
    expect(entry.messages.some((message) => message.includes(MARKERS[entry.id]))).toBe(true);
  });

  it("proves complexity at both limits", () => {
    const entry = scripts.find((candidate) => candidate.file.endsWith("complexity.ts"))!;

    expect(entry.rules).toContain("bar/complexity-warn");
  });

  it("covers every id on .svelte where it applies", () => {
    const svelte = new Set(scripts.filter((entry) => entry.file.endsWith(".svelte")).map((entry) => entry.id));
    const ts = scripts.filter((entry) => entry.file.endsWith(".ts")).map((entry) => entry.id);

    expect(ts.filter((id) => !svelte.has(id))).toEqual([]);
  });
});

describe("clean", async () => {
  const scripts = await lintScripts("clean");
  const styles = await lintStyles("clean");

  it.each(scripts.map((entry) => [entry.file, entry] as const))("%s reports nothing", (_file, entry) => {
    expect(entry.fatal).toEqual([]);
    expect([...entry.rules]).toEqual([]);
  });

  it.each(styles.map((entry) => [entry.file, entry] as const))("%s reports nothing", (_file, entry) => {
    expect(entry.messages).toEqual([]);
  });
});

describe("a script's top level (open)", async () => {
  const scripts = await lintScripts("open");

  it.each(scripts.map((entry) => [entry.file, entry] as const))("%s", (_file, entry) => {
    expect(entry.fatal).toEqual([]);
    console.log(entry.file, "reports", [...entry.rules]);
  });
});

describe("typescript-only", () => {
  const write = (dir: string, files: Record<string, string>) => {
    for (const [file, content] of Object.entries(files)) {
      writeFileSync(join(dir, file), content);
    }
  };

  const run = (tracked: Record<string, string>, untracked: Record<string, string> = {}) => {
    const dir = mkdtempSync(join(tmpdir(), "bar-ts-only-"));
    execFileSync("git", ["init", "-q"], { cwd: dir });

    write(dir, tracked);
    execFileSync("git", ["add", "."], { cwd: dir });
    write(dir, untracked);

    return () => execFileSync("bun", [join(ROOT, "src/typescript-only.ts")], { cwd: dir, stdio: "pipe" });
  };

  it("fails a tracked .js file", () => {
    expect(run({ "a.js": "", "b.ts": "" })).toThrow(/bar\/typescript-only[\s\S]*a\.js/);
  });

  it("passes a TypeScript-only tree", () => {
    expect(run({ "b.ts": "" })).not.toThrow();
  });

  it("fails an untracked .js file", () => {
    expect(run({ "b.ts": "" }, { "c.js": "" })).toThrow(/bar\/typescript-only[\s\S]*c\.js/);
  });

  it("passes an ignored .js file", () => {
    expect(run({ "b.ts": "", ".gitignore": "d.js\n" }, { "d.js": "" })).not.toThrow();
  });
});

describe("with the recommended sets", () => {
  const PLANTED = ["export const read = (value: any) => value;", "export const seen = $state(new Set<string>());"].join(
    "\n",
  );

  const lintPlanted = async (overrideConfig: unknown[]) => {
    const eslint = new ESLint({ cwd: ROOT, overrideConfigFile: true, overrideConfig: overrideConfig as never });
    const [result] = await eslint.lintText(PLANTED, { filePath: join(ROOT, "planted.svelte.ts") });

    expect(result.messages.filter((message) => message.fatal)).toEqual([]);

    return result.messages.map((message) => message.ruleId);
  };

  it("reports each violation once, under bar's id", async () => {
    const rules = await lintPlanted([
      js.configs.recommended,
      ...tseslint.configs.recommended,
      ...svelteRecommended.configs.recommended,
      ...plugin.configs!.svelte!,
    ]);

    expect(rules.toSorted()).toEqual(["bar/state-in-place", "bar/types-pass"]);
  });

  it("leaves unknown names in a component to TypeScript", async () => {
    const eslint = new ESLint({
      cwd: ROOT,
      overrideConfigFile: true,
      overrideConfig: [js.configs.recommended, ...plugin.configs!.svelte!] as never,
    });

    const [result] = await eslint.lintText('<script lang="ts">\n  document.title = "Gallery";\n</script>\n', {
      filePath: join(ROOT, "Planted.svelte"),
    });

    expect(result.messages).toEqual([]);
  });

  it("loads and reports with bar's configs alone", async () => {
    const rules = await lintPlanted(plugin.configs!.svelte!);

    expect(rules.toSorted()).toEqual(["bar/state-in-place", "bar/types-pass"]);
  });

  it("loads the core config alone", async () => {
    const rules = await lintPlanted(plugin.configs!.core!);

    expect(rules).toEqual(["bar/types-pass"]);
  });
});

describe("fixtures", () => {
  it("has the shared app.css and a directory per kind", () => {
    expect(readdirSync(join(ROOT, "fixtures")).sort()).toEqual(["app.css", "clean", "open", "violations"]);
  });
});
