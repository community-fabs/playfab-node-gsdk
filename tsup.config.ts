import { defineConfig } from "tsup";

export default defineConfig({
  entry: {
    index: "src/index.ts"
  },
  tsconfig: "tsconfig.json",
  sourcemap: true,
  clean: true,
  dts: true,
  format: "esm",
  platform: "neutral",
});
