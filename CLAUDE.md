# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Overview

Small react-admin v5 tutorial app (Vite 8, React 19, Material UI 9, default react-admin dark theme). Written in strict TypeScript (TS 7 is used only to type-check; Vite and Vitest strip types). Linting is type-aware Oxlint; unit/integration tests are Vitest + Testing Library (jsdom) with the network mocked by MSW; E2E and accessibility tests are Playwright (Chromium + Firefox) with axe-core.

## Commands

- `npm run typecheck` - `tsc -b` over `tsconfig.app.json` (`src`, incl. tests) and `tsconfig.node.json` (`vite.config.ts`) and `tsconfig.e2e.json` (`e2e`, `playwright.config.ts`); `npm run build` runs it first
- `npm run dev` - dev server at http://localhost:5173
- `npm run build` - production build into `dist/`
- `npm run preview` - serve the production build
- `npm test` - Vitest in watch mode; one file with `npm test -- --run src/App.test.tsx`
- `npm run test:run` - Vitest once (also writes `vitest-report/index.html`); `npm run test:coverage` adds V8 coverage (`coverage/index.html`, thresholds in `vite.config.ts`); `npm run test:report` serves `vitest-report/`
- `npm run test:e2e` - Playwright on Chromium + Firefox; its `webServer` builds and serves `vite preview` on :4173 (reused if already running). Report: `playwright-report/index.html` (`npm run test:e2e:report`). Browsers are cached in `~/Library/Caches/ms-playwright`; install with `npx playwright install chromium firefox` only if missing
- `npm run lint` - `oxlint --type-aware` (`.oxlintrc.json`: react, vitest, import and typescript plugins; `oxlint-tsgolint` supplies type info)

## Architecture

`src/App.tsx` is the whole wiring: an `<Admin>` with `dashboard`, `authProvider`, and `dataProvider`, plus two `<Resource>`s (`posts` with list/edit/create, `users` with list only). Resource views live in `src/posts.tsx` and `src/users.tsx`; `src/Dashboard.tsx` is the home page (MUI `Grid` of cards fed by `useGetList` totals and a `ListBase` of the latest posts); `src/MyUrlField.tsx` is a custom field (uses `useRecordContext`) used in the users list. `index.html` at the repo root is the Vite entry and loads `src/index.tsx`. Record types for the jsonplaceholder resources (`Post`, `User`) live in `src/types.ts` and are passed as generics (`useRecordContext<Post>()`, `SimpleList<Post>`, `DataTable<User>`).

Non-obvious points:

- **Active data provider is `ra-data-json-server`** pointed at `https://jsonplaceholder.typicode.com` (defined inline in `App.tsx`). It is a fake API: writes appear to succeed but are not persisted.
- `src/dataProvider.ts` is an unused hand-written reference provider (the `//import dataProvider` line in `App.tsx` is commented out). It points at the placeholder `https://my.api.com` and builds query strings with `URLSearchParams`; it is covered by `src/dataProvider.test.ts` (MSW on that host) but would need a real API to be used.
- `src/authProvider.ts` is a stub: any username/password is accepted and the username is kept in `localStorage`; `checkAuth` just tests for that key.
- List views are responsive: `posts.tsx` uses `useMediaQuery` (breakpoint `sm`) to render `SimpleList` on mobile and `DataTable` on desktop. The posts filters are a `postFilters` array passed to `<List filters>`.
- **Theme:** `src/theme/viceCity.ts` exports `viceCityLightTheme` ("sunset") and `viceCityDarkTheme` (neon violet), a GTA VI-style Vice City look from the `gta-vice-city-theme` skill, passed to `<Admin theme darkTheme>` so react-admin's light/dark toggle works (it follows the OS setting until toggled). Fonts are self-hosted `@fontsource/bebas-neue` (headings, buttons, app-bar title) and `@fontsource/poppins` (body). Notes: react-admin renders no `CssBaseline`, so the page gradient is set on the `RaLayout` and `RaLogin` style overrides; options are deep-merged with react-admin's `defaultLightTheme`/`defaultDarkTheme` via `@mui/utils` `deepmerge` *before* `createTheme` (`createTheme(a, b)` merges `b` onto the finished theme, so body typography would keep the default font); glass surfaces are on `MuiCard` only, so menus and popovers stay opaque.
- **i18n:** English + Finnish. `src/i18n.ts` creates the i18next instance (bundled resources, `initAsync: false`, language detector with `localStorage`, `nsSeparator: false`) and exports the react-admin `i18nProvider` passed to `<Admin>`; react-admin's built-in messages come from `ra-language-english`/`-finnish`, converted from Polyglot (`%{x}`, `||||`) by a small inlined converter (the `ra-i18n-i18next` adapter was not used: it pulls in nested older i18next/react-i18next copies). App strings use `useTranslation()` with a default value; keys live in `src/locales/<lng>/translation.json`, managed with i18next-cli (`i18next.config.ts`): after adding a string run `npx i18next-cli extract`, translate fi, then `status` and `lint`. Resource and column names are react-admin keys (`resources.<name>.name_one/_other`, `resources.<name>.fields.<source>`), preserved by `preservePatterns`; do not pass `label` props that bypass them. Tests render in English (`setupTests.ts` resets the language after each test); `src/theme/` and tests are excluded from extraction.
- `authProvider.checkAuth` rejects with `{ message: false }` on purpose: a bare `Promise.reject()` made the unauthenticated redirect to the login page re-render in a loop (about 2000 DOM mutations, 4-12s in the jsdom smoke test) and showed an error toast. Keep the `message: false` form.
- `authProvider.getIdentity` settles on a macrotask (`setTimeout 0`) on purpose: an instantly-settled identity keeps the logged-out redirect from `/` re-rendering in a loop in real browsers (login page appears only after ~10 s). The same race hits jsdom, so `App.test.tsx` wraps the provider methods with one macrotask of latency.
- `react-router` and Emotion are not declared dependencies; they come in transitively via react-admin and MUI.

## Testing

- Layout: tests sit next to the code (`src/*.test.ts(x)`); the shared harness is `src/test/` (`fixtures.ts`, `fakeApi.ts`, `handlers.ts`/`server.ts`, `renderAdmin.tsx`, `matchMedia.ts`, `recorder.ts`); Playwright specs and fixtures are in `e2e/`. Vitest `include` is `src/**/*.test.{ts,tsx}` so `e2e/` is never picked up.
- **One fake API for both runners**: `src/test/fakeApi.ts` (`fakeJsonServer`, stateless like jsonplaceholder, no MSW/Playwright imports) is served by MSW in Vitest (`setupTests.ts` listens with `onUnhandledFrame: "error"`, so an unmocked request fails the test) and by `context.route` in Playwright (`e2e/fixtures.ts`, which also aborts non-localhost requests; routes registered later win, so the blocker is registered first). Override per test with `recordRequests()` / `server.use(...)`.
- jsonplaceholder does not persist writes, so assert request payloads, notifications and redirects, never refetched values.
- `globals: false`, so `setupTests.ts` calls `cleanup()` itself, resets MSW handlers, `localStorage` and the URL hash after every test. `renderAdmin` uses `memoryStore()` and `TestMemoryRouter`; only `App.test.tsx` renders the full `<App />` (HashRouter, localStorage store).
- jsdom `findByRole` over a full react-admin DOM is slow: prefer `findByText` or queries scoped with `within(table)`. Use `mockViewport(375)` for the small-screen layout (`useMediaQuery`).
- UI strings that differ from what you might expect: empty list "No Posts yet." / "No Users yet.", filtered-empty "No Posts found using the current filters.", the filter menu items have role `menuitemcheckbox`, the login password field must be queried as "Password *" (the show-password button also matches `/password/i`), Edit is `undoable` (the PUT goes out only after the snackbar closes: press Escape), default `Create` redirect is set to `list`.
- axe runs on Chromium only (axe intermittently crashes headless Firefox), in both light and dark colour schemes. Library-internal findings (UserMenu name mismatch, DataTable row checkboxes) are excluded per element with commented selectors in `e2e/a11y.spec.ts`; never disable whole rules.
- Use `timeout` with every command, and never leave dev/preview servers running.
