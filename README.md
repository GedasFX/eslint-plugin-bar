# eslint-plugin-bar

The house style guide's checks as one package: an ESLint plugin, two flat configs and a
Stylelint config. Every rule's id is its style-guide id (`bar/block-comment`,
`bar/style-scale`), so a lint message leads to the rule's why in
[`skills/style-guide`](https://github.com/GedasFX/quest/tree/main/skills/style-guide).

The package ships TypeScript source, with no build step. Run the tools on bun, which
loads it; node refuses TypeScript inside `node_modules`.

## Install

Pin a tag:

```sh
bun add -d github:GedasFX/eslint-plugin-bar#v0.1.2 eslint stylelint svelte typescript@^6
```

TypeScript stays on 6: typescript-eslint doesn't support 7. `bunfig.toml` runs the tools on
bun:

```toml
[run]
bun = true
```

## Use

```ts
// eslint.config.ts
import { defineConfig } from "eslint/config";
import bar from "eslint-plugin-bar";

export default defineConfig([...bar.configs.svelte]);
```

```ts
// stylelint.config.ts
import bar from "eslint-plugin-bar/stylelint";

export default bar;
```

To read the variables from another file, set the rule's `importFrom`:

```ts
export default {
  ...bar,
  rules: { ...bar.rules, "csstools/value-no-unknown-custom-properties": [true, { importFrom: ["src/theme.css"] }] },
};
```

```json
"lint": "bar-typescript-only && eslint && stylelint \"src/**/*.{css,svelte}\" && prettier --check ."
```

| Config                            | Files                                               | Holds                                                      |
| --------------------------------- | --------------------------------------------------- | ---------------------------------------------------------- |
| `bar.configs.core`                | `**/*.ts`                                           | the language rules, with the TypeScript parser             |
| `bar.configs.svelte`              | core, `**/*.svelte`, `**/*.svelte.ts`               | core, eslint-plugin-svelte's base setup, the markup rules  |
| `eslint-plugin-bar/stylelint`     | `.css`, `.svelte` through postcss-html              | `style-scale`, `style-scoped`                              |
| `bar-typescript-only` (a command) | tracked and untracked files, `.gitignore` respected | `typescript-only`: no `.js`, `.mjs`, `.cjs` or `.jsx` file |

The configs hold only the guide's checks. The recommended sets of ESLint and typescript-eslint,
`eslint.layout.ts` (the layout checks) and the project's own rules are the project's to add.
Put bar's configs after the recommended sets: they turn off the upstream rule behind each bar
id (`@typescript-eslint/no-explicit-any`, `svelte/prefer-svelte-reactivity`, and so on), so a
violation reports once, under bar's id. They also turn off `no-undef`, as TypeScript reports an
unknown name.

## Rules

| Id                                                   | Rule                                                                                                                                                                  |
| ---------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `no-nested-ternary`, `braces-always`                 | ESLint's `no-nested-ternary`, `curly: "all"`                                                                                                                          |
| `blank-before-return`, `blank-around-multiline`      | stylistic's `padding-line-between-statements`                                                                                                                         |
| `complexity`, `complexity-warn`                      | sonarjs's `cognitive-complexity`, at 25 and 15                                                                                                                        |
| `types-pass`, `server-types`                         | typescript-eslint's `no-explicit-any`, `consistent-type-imports`                                                                                                      |
| `typescript-only`                                    | `svelte/block-lang`, with `script: "ts"`                                                                                                                              |
| `state-in-place`                                     | `svelte/prefer-svelte-reactivity`, plus a `Map`, `Set`, `Date`, `URL` or `URLSearchParams` in `$state`, changed or not                                                |
| `no-inline-style`                                    | `svelte/no-inline-styles`                                                                                                                                             |
| `handlers-in-body`                                   | `no-restricted-syntax`: a block-bodied function in an event attribute                                                                                                 |
| `helper-arrow`, `block-comment`, `result-from-names` | this package                                                                                                                                                          |
| `ui-elements`                                        | this package, outside `src/lib/ui/`: a raw `<button>`, `<input>` (not `type="hidden"`), `<select>`, `<textarea>` or `<dialog>`                                        |
| `ui-text-short`                                      | this package: markup text and `aria-label`, `title`, `placeholder`, `alt`                                                                                             |
| `style-scale`, `style-scoped`                        | Stylelint: `scale-unlimited/declaration-strict-value` (`margin` and `padding`, logical sides too), `at-rule-disallowed-list`, `selector-pseudo-class-disallowed-list` |

A disable comment names the id (`// eslint-disable-next-line bar/no-inline-style -- why`);
for Stylelint, the rule it wraps (`stylelint-disable-next-line scale-unlimited/declaration-strict-value -- why`).

An app that already breaks a new rule records today's violations and fails only new ones:
`eslint --suppress-rule bar/ui-elements` writes `eslint-suppressions.json`, which is committed;
`eslint --prune-suppressions` drops the ones since fixed.

## Develop

```sh
bun install
bun run lint && bun run check && bun run test
```

`fixtures/violations/` holds one planted violation per id; the test asserts each reports
under the shipped configs. `fixtures/clean/` reports nothing. Bump `version` in
`package.json`, tag `vX.Y.Z` and push the tag to release.
