import "@testing-library/jest-dom/vitest";
import { cleanup, configure } from "@testing-library/react";
import { afterAll, afterEach, beforeAll } from "vitest";
import i18next from "./i18n";
import { server } from "./test/server";

configure({ asyncUtilTimeout: 3000 });

beforeAll(() => server.listen({ onUnhandledFrame: "error" }));

afterEach(async () => {
  cleanup();
  await i18next.changeLanguage("en");
  server.resetHandlers();
  localStorage.clear();
  window.location.hash = "";
});

afterAll(() => server.close());
