import { defineConfig } from "i18next-cli";

export default defineConfig({
  locales: ["en", "fi"],
  extract: {
    input: "src/**/*.{ts,tsx}",
    output: "src/locales/{{language}}/{{namespace}}.json",
    // tests and the test harness are not part of the UI; the dataProvider is an unused reference
    ignore: ["src/**/*.test.{ts,tsx}", "src/test/**", "src/setupTests.ts", "src/dataProvider.ts", "src/theme/**", "src/i18n.ts"],
    // react-admin looks these up itself (resource and field names), so no t() call shows them
    preservePatterns: ["resources.*"],
    defaultNS: "translation",
    nsSeparator: false, // matches the runtime config in src/i18n.ts
  },
});
