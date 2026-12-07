import type { ESLint } from "eslint";
import { core, svelteConfig } from "./configs.ts";
import { plugin } from "./plugin.ts";

export default {
  ...plugin,
  configs: { core, svelte: svelteConfig },
} satisfies ESLint.Plugin;
