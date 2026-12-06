import { describe, expect, test } from "vitest";
import { viceCityDarkTheme, viceCityLightTheme } from "./viceCity";

describe.each([
  ["light", viceCityLightTheme],
  ["dark", viceCityDarkTheme],
])("Vice City %s theme", (mode, theme) => {
  test("has the matching palette mode", () => {
    expect(theme.palette.mode).toBe(mode);
  });

  test("uses Poppins for body text and Bebas Neue for headings and buttons", () => {
    expect(theme.typography.fontFamily).toContain("Poppins");
    // body variants must get the font too (they are computed when the theme is created)
    expect(theme.typography.body2.fontFamily).toContain("Poppins");
    expect(theme.typography.h1.fontFamily).toContain("Bebas Neue");
    expect(theme.typography.button.fontFamily).toContain("Bebas Neue");
  });

  test("keeps react-admin's filled-input defaults and sidebar width", () => {
    expect(theme.components?.MuiTextField?.defaultProps?.variant).toBe("filled");
    expect(theme.sidebar.width).toBe(240);
  });

  test("keeps the gradient primary button variant", () => {
    const variants = theme.components?.MuiButton?.variants ?? [];
    expect(
      variants.some(
        (v) => typeof v.props === "object" && v.props.variant === "contained",
      ),
    ).toBe(true);
  });
});
