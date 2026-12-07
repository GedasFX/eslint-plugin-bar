import { defineConfig, globalIgnores } from "eslint/config";
import tseslint from "typescript-eslint";
import bar from "./src/index.ts";

export default defineConfig([...tseslint.configs.recommended, ...bar.configs!.core, globalIgnores(["fixtures/**"])]);
