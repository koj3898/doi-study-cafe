import { fileURLToPath } from "node:url";
import { defineConfig } from "vitest/config";

export default defineConfig({
  resolve: { alias: { "@": fileURLToPath(new URL("./src", import.meta.url)) } },
  test: {
    include: ["tests/unit/**/*.test.ts", "tests/content/**/*.test.ts"],
    environment: "node",
    coverage: {
      provider: "v8",
      include: ["src/lib/engine/**", "src/lib/content/**", "src/lib/learn/**", "src/lib/progress/**", "src/lib/home/**", "src/lib/auth/accounts.ts", "src/lib/rewards/**", "src/lib/together/weekly.ts", "src/lib/together/invite.ts", "src/lib/assess/**", "src/lib/speech/**"],
      exclude: ["src/lib/content/types.ts", "src/lib/progress/store.ts"],
      thresholds: { lines: 90, functions: 90, branches: 90, statements: 90 },
    },
  },
});
