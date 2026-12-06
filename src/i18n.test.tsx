import { screen, within } from "@testing-library/react";
import { Resource } from "react-admin";
import { describe, expect, it } from "vitest";
import Dashboard from "./Dashboard";
import i18next, { i18nProvider } from "./i18n";
import { renderAdmin } from "./test/renderAdmin";
import { UserList } from "./users";

describe("i18n", () => {
  it("defaults to English and offers English and Finnish", () => {
    expect(i18nProvider.getLocale()).toBe("en");
    expect(i18nProvider.getLocales?.()?.map((l) => l.locale)).toEqual(["en", "fi"]);
  });

  it("translates react-admin's built-in messages, plurals and interpolation", () => {
    expect(i18nProvider.translate("ra.action.export")).toBe("Export");
    expect(i18nProvider.translate("ra.page.create", { name: "Post" })).toBe("Create Post");
    expect(i18nProvider.translate("resources.posts.name", { smart_count: 1 })).toBe("Post");
    expect(i18nProvider.translate("resources.posts.name", { smart_count: 2 })).toBe("Posts");
    // free text and unknown keys fall back to the default value / the key
    expect(i18nProvider.translate("Mrs. Dennis: x")).toBe("Mrs. Dennis: x");
    expect(i18nProvider.translate("nope", { _: "fallback" })).toBe("fallback");
  });

  it("switches to Finnish", async () => {
    await i18nProvider.changeLocale("fi");
    expect(i18nProvider.getLocale()).toBe("fi");
    expect(i18nProvider.translate("ra.action.export")).toBe("Vie");
    expect(i18nProvider.translate("resources.posts.name", { smart_count: 2 })).toBe("Postaukset");
    expect(document.documentElement.lang).toBe("fi");
  });

  it("renders the dashboard and a resource list in Finnish", async () => {
    await i18next.changeLanguage("fi");
    renderAdmin(
      [<Resource key="posts" name="posts" />, <Resource key="users" name="users" list={UserList} />],
      { dashboard: Dashboard },
    );
    expect(await screen.findByText("Tervetuloa hallintapaneeliin")).toBeInTheDocument();
    // react-admin's own menu labels: the dashboard from ra-language-finnish, resources from our keys
    const menu = await screen.findByText("Työpöytä");
    expect(menu).toBeInTheDocument();
    expect(screen.getAllByText("Käyttäjät").length).toBeGreaterThan(0);
  });

  it("renders translated column headers", async () => {
    await i18next.changeLanguage("fi");
    renderAdmin(<Resource name="users" list={UserList} />, { initialEntries: ["/users"] });
    const header = (await screen.findByText("Sähköposti")).closest("table") as HTMLElement;
    expect(within(header).getByText("Yrityksen nimi")).toBeInTheDocument();
  });
});
