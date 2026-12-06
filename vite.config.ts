import { configDefaults, defineConfig } from "vitest/config";
import react from "@vitejs/plugin-react";

export default defineConfig({
  plugins: [react()],
  test: {
    environment: "jsdom",
    setupFiles: "./src/setupTests.ts",
    // keep Playwright specs (e2e/) out of Vitest
    include: ["src/**/*.test.{ts,tsx}"],
    exclude: [...configDefaults.exclude, "e2e/**"],
    unstubGlobals: true,
    restoreMocks: true,
    reporters: ["default", ["html", { outputDir: "vitest-report" }]],
    coverage: {
      provider: "v8",
      include: ["src/**/*.{ts,tsx}"],
      exclude: [
        "src/**/*.test.{ts,tsx}",
        "src/test/**",
        "src/setupTests.ts",
        "src/index.tsx",
        "src/types.ts",
      ],
      reporter: ["text", "html", "lcov"],
      reportsDirectory: "coverage",
      // first run: 100% statements/functions/lines, 96% branches
      thresholds: { statements: 90, functions: 90, lines: 90, branches: 85 },
    },
  },
});
