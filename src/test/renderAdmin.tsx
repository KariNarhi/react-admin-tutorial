import type { ComponentProps, ReactNode } from "react";
import { render } from "@testing-library/react";
import { Admin, memoryStore, TestMemoryRouter } from "react-admin";
import type { AuthProvider } from "react-admin";
import jsonServerProvider from "ra-data-json-server";
import { i18nProvider } from "../i18n";
import { API_URL } from "./fakeApi";

interface Options {
  initialEntries?: string[];
  authProvider?: AuthProvider;
  dashboard?: ComponentProps<typeof Admin>["dashboard"];
}

/** Renders an <Admin> with the given <Resource>s against the MSW fake API. */
export const renderAdmin = (
  resources: ReactNode,
  { initialEntries = ["/"], authProvider, dashboard }: Options = {},
) => {
  let pathname = "/";
  const utils = render(
    <TestMemoryRouter
      initialEntries={initialEntries}
      locationCallback={(l) => {
        pathname = l.pathname;
      }}
    >
      <Admin
        dataProvider={jsonServerProvider(API_URL)}
        authProvider={authProvider}
        i18nProvider={i18nProvider}
        dashboard={dashboard}
        store={memoryStore()}
        disableTelemetry
      >
        {resources}
      </Admin>
    </TestMemoryRouter>,
  );
  return { ...utils, getPathname: () => pathname };
};
