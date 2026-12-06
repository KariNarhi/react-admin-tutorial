import { vi } from "vitest";

const evaluate = (query: string, width: number) => {
  const min = /min-width:\s*([\d.]+)px/.exec(query);
  const max = /max-width:\s*([\d.]+)px/.exec(query);
  return (
    (!min?.[1] || width >= Number(min[1])) &&
    (!max?.[1] || width <= Number(max[1]))
  );
};

/** Stub window.matchMedia so MUI's useMediaQuery sees a viewport of `width` px. */
export const mockViewport = (width: number) => {
  vi.stubGlobal("matchMedia", (query: string) => ({
    matches: evaluate(query, width),
    media: query,
    onchange: null,
    addEventListener: () => {},
    removeEventListener: () => {},
    addListener: () => {},
    removeListener: () => {},
    dispatchEvent: () => false,
  }));
};
