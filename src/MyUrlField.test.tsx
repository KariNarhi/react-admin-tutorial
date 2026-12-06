import { render, screen } from "@testing-library/react";
import { RecordContextProvider } from "react-admin";
import { describe, expect, test } from "vitest";
import MyUrlField from "./MyUrlField";
import type { User } from "./types";

const renderField = (record?: Partial<User>) =>
  render(
    record ? (
      <RecordContextProvider value={record}>
        <MyUrlField source="website" />
      </RecordContextProvider>
    ) : (
      <MyUrlField source="website" />
    ),
  );

describe("MyUrlField", () => {
  test("prefixes https:// when the value has no scheme", () => {
    renderField({ id: 1, website: "hildegard.org" });
    const link = screen.getByRole("link", { name: "hildegard.org" });
    expect(link).toHaveAttribute("href", "https://hildegard.org");
    expect(link).toHaveTextContent("hildegard.org");
  });

  test.each(["http://example.com", "https://example.com/a", "ftp://x.org"])(
    "keeps an existing scheme: %s",
    (website) => {
      renderField({ id: 1, website });
      expect(screen.getByRole("link")).toHaveAttribute("href", website);
    },
  );

  test("opens in a new tab with rel=noopener", () => {
    renderField({ id: 1, website: "hildegard.org" });
    const link = screen.getByRole("link");
    expect(link).toHaveAttribute("target", "_blank");
    expect(link).toHaveAttribute("rel", "noopener");
  });

  test("renders nothing without a record", () => {
    const { container } = renderField();
    expect(container).toBeEmptyDOMElement();
  });

  test.each([["empty", ""], ["undefined", undefined]])(
    "renders nothing for an %s value",
    (_label, website) => {
      const { container } = renderField({ id: 1, website });
      expect(container).toBeEmptyDOMElement();
    },
  );
});
