# React-Admin Tutorial

A small admin app built by following the [react-admin](https://marmelab.com/react-admin/) tutorial. It manages posts and users from the public [JSONPlaceholder](https://jsonplaceholder.typicode.com) fake API.

## Features

- Login page backed by a stub auth provider (any username and password is accepted)
- Dashboard with user, post and posts-per-user stat cards (the first two link to their lists), a posts-by-user chart and the five latest posts
- Posts: list with search and user filter, edit (undoable), create; responsive (`SimpleList` on small screens, `DataTable` on larger ones)
- Users: list with mailto links and a custom website link field
- Custom "Vice City" theme (GTA VI-style gradient, Bebas Neue + Poppins): a neon-violet dark mode and a "sunset" light mode. It follows the OS setting until you use the toggle in the app bar
- English and Finnish UI ([i18next](https://www.i18next.com/)): a language menu in the app bar, remembered across visits; react-admin's own messages come from `ra-language-english` / `ra-language-finnish`
- Limitation: JSONPlaceholder is a fake API, so writes appear to succeed but are not persisted

## Tech stack

- [React](https://react.dev/) 19 and [react-admin](https://marmelab.com/react-admin/) 5 with `ra-data-json-server`
- [i18next](https://www.i18next.com/) 27 + [react-i18next](https://react.i18next.com/) 18 (translations managed with [i18next-cli](https://github.com/i18next/i18next-cli))
- [Material UI](https://mui.com/) 9, with self-hosted [Fontsource](https://fontsource.org/) fonts
- [Vite](https://vite.dev/) 8 (dev server and build) and [TypeScript](https://www.typescriptlang.org/) 7 (strict, type-check only)
- [Vitest](https://vitest.dev/) 5 + [Testing Library](https://testing-library.com/) (jsdom) + [MSW](https://mswjs.io/) 3 for unit and integration tests
- [Playwright](https://playwright.dev/) 1.65 + [axe-core](https://github.com/dequelabs/axe-core) for E2E and accessibility tests
- [Oxlint](https://oxc.rs/docs/guide/usage/linter) with type-aware rules for linting

## Getting started

Requires Node.js 20+ (developed on Node 24).

```sh
npm install
npm run dev
```

Then open http://localhost:5173.

## Scripts

| Script                    | What it does                                                                              |
| ------------------------- | ----------------------------------------------------------------------------------------- |
| `npm run dev`             | Start the dev server                                                                      |
| `npm run build`           | Type-check (`tsc -b`), then build into `dist/`                                            |
| `npm run preview`         | Serve the production build locally                                                        |
| `npm run typecheck`       | Type-check only (`tsc -b`)                                                                |
| `npm test`                | Vitest in watch mode                                                                      |
| `npm run test:run`        | Vitest once; also writes the HTML report to `vitest-report/`                              |
| `npm run test:coverage`   | Vitest with V8 coverage (`coverage/`; thresholds enforced)                                |
| `npm run test:report`     | Serve `vitest-report/`                                                                    |
| `npm run test:e2e`        | Playwright on Chromium and Firefox against a production build on port 4173 (auto-started) |
| `npm run test:e2e:report` | Open the Playwright HTML report                                                           |
| `npm run lint`            | Type-aware lint with Oxlint (`.oxlintrc.json`)                                            |

Translations are managed with i18next-cli:

```sh
npx i18next-cli extract   # update src/locales from the code
npx i18next-cli status    # completeness per language
npx i18next-cli lint      # placeholders must match the English text
```

## Project structure

```
index.html              Vite entry, loads src/index.tsx
public/                 favicon, logos, manifest.json
src/
  App.tsx               <Admin> wiring: theme, i18n, dashboard, auth, data provider, resources
  Dashboard.tsx         stat cards, posts-by-user chart, latest posts
  posts.tsx, users.tsx  resource views
  MyUrlField.tsx        custom website link field
  authProvider.ts       stub auth provider using localStorage
  dataProvider.ts       unused hand-written reference data provider
  types.ts              Post and User record types
  theme/viceCity.ts     light and dark MUI themes
  i18n.ts               i18next setup and the react-admin i18nProvider
  locales/{en,fi}/      app translations (translation.json)
  test/                 shared test harness (fixtures, fake API, MSW, renderAdmin)
  *.test.ts(x)          Vitest tests next to the code
e2e/                    Playwright specs (auth, posts, users, i18n, a11y) and fixtures
vite.config.ts          Vite and Vitest config
playwright.config.ts    Playwright config
i18next.config.ts       i18next-cli config (extract input/output)
tsconfig*.json          strict TypeScript project references
```

`<Admin>` talks to JSONPlaceholder through `ra-data-json-server`. `src/dataProvider.ts` is a reference implementation that points at the placeholder `https://my.api.com` and is only used by its own test.

## Testing

All tests are deterministic and never touch the real API. Vitest tests use MSW and Playwright specs use `context.route`; both are backed by the same stateless fake API (`src/test/fakeApi.ts`), so tests assert request payloads, notifications and redirects rather than refetched values.

```sh
npm test                                                  # watch mode
npm run test:run                                          # single run
npm test -- --run src/App.test.tsx                        # one file
npm run test:coverage                                     # coverage
npx playwright install chromium firefox                   # once, to get the browsers
npm run test:e2e                                          # E2E on Chromium + Firefox
npx playwright test e2e/posts.spec.ts --project=chromium  # one E2E file
```

- **Vitest:** 9 files, 73 tests covering the login/logout flow, auth provider, data provider contract, dashboard, posts list/edit/create, users list, the custom URL field, the theme and i18n (English/Finnish).
- **Playwright:** 42 tests: auth redirects, the posts and users flows and the language switch on both browsers, plus axe accessibility scans (WCAG 2.0/2.1 A and AA) of every page in light and dark mode on Chromium only. A short list of react-admin/MUI-internal findings is excluded by selector in `e2e/a11y.spec.ts`.

Reports (all git-ignored): `vitest-report/index.html`, `coverage/index.html`, `playwright-report/index.html`.

## License

See [LICENSE](LICENSE).
