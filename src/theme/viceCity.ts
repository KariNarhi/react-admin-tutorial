import "@fontsource/bebas-neue/latin.css";
import "@fontsource/poppins/latin-400.css";
import "@fontsource/poppins/latin-500.css";
import "@fontsource/poppins/latin-600.css";
import { createTheme } from "@mui/material/styles";
import type { ThemeOptions } from "@mui/material/styles";
import { deepmerge } from "@mui/utils";
import { defaultDarkTheme, defaultLightTheme } from "react-admin";

// GTA VI-inspired "Vice City" theme for react-admin (light "sunset" + dark "neon violet").
// Palette and fonts mirror the gta-vice-city-theme skill. They are hex values because MUI's
// colour helpers cannot read CSS variables. react-admin owns the ThemeProvider and renders
// no CssBaseline, so the page gradient is set on the RaLayout / RaLogin roots below.
// Both themes extend react-admin's own default themes (filled inputs, dense fields, sidebar
// width, ...). The options are deep-merged BEFORE createTheme: createTheme(a, b) merges b onto
// the finished theme, so typography variants (body2, ...) would keep the default font.
const extend = (base: ThemeOptions, ...overrides: ThemeOptions[]) =>
  createTheme(overrides.reduce((acc, o) => deepmerge(acc, o), base));
const deepViolet = "#3b146b";
const nightViolet = "#2a0c4f";
const purple = "#7b208f";
const magenta = "#c9349b";
const deepMagenta = "#a3217f"; // 6.8:1 on white: light-mode links and text buttons
const coralPink = "#f36a78";
const orange = "#ff9b55";
const warmYellow = "#ffb458";
const errorPink = "#ffb3bf";
const ink = "#2d0f52"; // light-mode text

const fontDisplay = '"Bebas Neue", Impact, "Arial Narrow", sans-serif';
const fontBody = '"Poppins", -apple-system, "Segoe UI", Roboto, sans-serif';

const sunset = `linear-gradient(90deg, ${coralPink}, ${orange}, ${warmYellow})`;
const rainbow = `linear-gradient(90deg, ${magenta}, ${coralPink}, ${orange}, ${warmYellow})`;
const glow = "0 0 0 0.2rem rgba(255, 180, 88, 0.4)";

const display = {
  fontFamily: fontDisplay,
  fontWeight: 400,
  letterSpacing: "0.06em",
  textTransform: "uppercase" as const,
};

// Options shared by both modes.
const shared = {
  shape: { borderRadius: 8 },
  typography: {
    fontFamily: fontBody,
    h1: display,
    h2: display,
    h3: display,
    h4: { ...display, fontSize: "2rem" },
    h5: { ...display, fontSize: "1.6rem" },
    h6: { ...display, fontSize: "1.4rem" },
    button: {
      fontFamily: fontDisplay,
      fontSize: "1.1rem",
      fontWeight: 400,
      letterSpacing: "0.1em",
      textTransform: "uppercase" as const,
    },
  },
};

// The parts of the component styling that differ per mode.
interface Look {
  page: string; // page background (gradient)
  loginPage: string;
  card: string; // card surface
  cardBorder: string;
  cardShadow: string;
  accent: string; // focus colour, active menu item
  outlineSecondary: string; // text + border of outlined secondary buttons
  tableLine: string;
  rowHover: string;
  inputBg: string;
  inputBgHover: string;
  toolbar: string;
  actionText: string; // text colour of the small text buttons (Create, Export, Edit, ...)
}

const components = (look: Look) => ({
  RaLayout: {
    styleOverrides: {
      root: {
        // the layout paints a solid background.default; let the gradient through
        background: look.page,
        backgroundAttachment: "fixed",
        "& .RaLayout-content": { backgroundColor: "transparent" },
      },
    },
  },
  RaLogin: {
    styleOverrides: {
      root: {
        backgroundImage: look.loginPage,
        "& .RaLogin-icon": { background: sunset, color: deepViolet },
      },
    },
  },
  MuiAppBar: {
    styleOverrides: {
      root: {
        // violet bar with a 4px rainbow stripe along the bottom edge
        color: "#ffffff",
        backgroundColor: deepViolet,
        backgroundImage: `${rainbow}, linear-gradient(90deg, ${nightViolet}, ${deepViolet} 55%, ${purple})`,
        backgroundSize: "100% 4px, 100% 100%",
        backgroundPosition: "bottom, 0 0",
        backgroundRepeat: "no-repeat",
        boxShadow: "0 10px 30px rgba(30, 5, 60, 0.35)",
      },
    },
  },
  MuiCard: {
    styleOverrides: {
      root: {
        position: "relative" as const,
        background: look.card,
        border: `1px solid ${look.cardBorder}`,
        borderRadius: 16,
        boxShadow: look.cardShadow,
        backdropFilter: "blur(12px)",
        WebkitBackdropFilter: "blur(12px)",
        // drawn as a pseudo-element: sticky table header cells paint over a background layer
        "&::before": {
          content: '""',
          position: "absolute" as const,
          inset: "0 0 auto 0",
          height: 4,
          background: rainbow,
          zIndex: 3,
          pointerEvents: "none" as const,
        },
      },
    },
  },
  MuiPaper: { styleOverrides: { root: { backgroundImage: "none" } } },
  MuiButton: {
    styleOverrides: { root: { borderRadius: 8, paddingInline: "1.25rem" } },
    variants: [
      {
        props: { variant: "contained", color: "primary" } as const,
        style: {
          color: deepViolet,
          background: sunset,
          boxShadow: "none",
          "&:hover, &.Mui-focusVisible": {
            filter: "brightness(1.08)",
            boxShadow: glow,
          },
          "&.Mui-disabled": { background: sunset, color: deepViolet, opacity: 0.45 },
        },
      },
      {
        props: { variant: "outlined", color: "secondary" } as const,
        style: {
          borderWidth: 2,
          color: look.outlineSecondary,
          borderColor: look.outlineSecondary,
          "&:hover, &.Mui-focusVisible": {
            borderWidth: 2,
            boxShadow: glow,
          },
        },
      },
    ],
  },
  MuiFilledInput: {
    styleOverrides: {
      root: {
        backgroundColor: look.inputBg,
        borderTopLeftRadius: 8,
        borderTopRightRadius: 8,
        "&:hover": { backgroundColor: look.inputBgHover },
        "&.Mui-focused": { backgroundColor: look.inputBgHover, boxShadow: glow },
        "&:before": { borderBottom: `2px solid ${magenta}` },
        "&:hover:not(.Mui-disabled, .Mui-error):before": {
          borderBottom: `2px solid ${coralPink}`,
        },
        "&:after": { borderBottom: `2px solid ${look.accent}` },
      },
    },
  },
  MuiInputLabel: {
    styleOverrides: { root: { "&.Mui-focused": { color: look.accent } } },
  },
  MuiTableCell: {
    styleOverrides: {
      root: { borderBottom: `1px solid ${look.tableLine}` },
      head: {
        fontWeight: 600,
        fontSize: "0.75rem",
        letterSpacing: "0.08em",
        textTransform: "uppercase" as const,
        borderBottom: `2px solid ${look.accent}`,
      },
    },
  },
  MuiTableRow: {
    styleOverrides: {
      root: { "&.MuiTableRow-hover:hover": { backgroundColor: look.rowHover } },
    },
  },
  RaMenuItemLink: {
    styleOverrides: {
      root: {
        borderLeft: "4px solid transparent",
        borderRadius: "0 8px 8px 0",
        "&.RaMenuItemLink-active": {
          borderLeftColor: coralPink,
          background: `linear-gradient(90deg, ${look.rowHover}, transparent)`,
          "& .RaMenuItemLink-icon": { color: look.accent },
        },
      },
    },
  },
  RaButton: {
    styleOverrides: {
      root: {
        "&.MuiButton-sizeSmall": {
          fontSize: "1.05rem",
          padding: "4px 12px",
          letterSpacing: "0.08em",
          "& .MuiButton-startIcon > *:nth-of-type(1)": { fontSize: 22 },
        },
        "&.MuiButton-text.MuiButton-colorPrimary": { color: look.actionText },
      },
    },
  },
  RaToolbar: { styleOverrides: { root: { backgroundColor: look.toolbar } } },
});

export const viceCityDarkTheme = extend(defaultDarkTheme, shared, {
  palette: {
    mode: "dark",
    primary: { main: coralPink, contrastText: deepViolet },
    secondary: { main: warmYellow, contrastText: deepViolet },
    error: { main: errorPink },
    background: { default: deepViolet, paper: "#34115f" },
    text: { primary: "#ffffff", secondary: "rgba(255, 255, 255, 0.75)" },
  },
  components: {
    ...components({
      page: `linear-gradient(180deg, ${deepViolet} 0%, ${purple} 40%, ${magenta} 75%, ${coralPink} 100%)`,
      loginPage: `radial-gradient(circle at 50% 14em, ${purple} 0%, ${deepViolet} 55%, #1d0838 100%)`,
      card: "rgba(59, 20, 107, 0.78)",
      cardBorder: "rgba(255, 255, 255, 0.14)",
      cardShadow: "0 20px 50px rgba(30, 5, 60, 0.45)",
      accent: warmYellow,
      outlineSecondary: warmYellow,
      tableLine: "rgba(255, 255, 255, 0.12)",
      rowHover: "rgba(243, 106, 120, 0.18)",
      inputBg: "rgba(255, 255, 255, 0.08)",
      inputBgHover: "rgba(255, 255, 255, 0.14)",
      toolbar: "rgba(30, 5, 60, 0.55)",
      actionText: warmYellow,
    }),
  },
});

export const viceCityLightTheme = extend(defaultLightTheme, shared, {
  palette: {
    mode: "light",
    primary: { main: deepMagenta, contrastText: "#ffffff" },
    secondary: { main: "#b8530a", contrastText: "#ffffff" },
    background: { default: "#fff1f4", paper: "#fffafc" },
    text: { primary: ink, secondary: "rgba(45, 15, 82, 0.75)" },
  },
  components: {
    ...components({
      page: "linear-gradient(180deg, #fff1f4 0%, #ffe3ea 45%, #ffd9c2 100%)",
      loginPage: "radial-gradient(circle at 50% 14em, #ffe3ea 0%, #ffb3bf 45%, #e87fb5 100%)",
      card: "rgba(255, 255, 255, 0.88)",
      cardBorder: "rgba(123, 32, 143, 0.16)",
      cardShadow: "0 12px 32px rgba(123, 32, 143, 0.16)",
      accent: deepMagenta,
      outlineSecondary: "#b8530a",
      tableLine: "rgba(59, 20, 107, 0.12)",
      rowHover: "rgba(243, 106, 120, 0.14)",
      inputBg: "rgba(59, 20, 107, 0.05)",
      inputBgHover: "rgba(59, 20, 107, 0.09)",
      toolbar: "rgba(163, 33, 127, 0.08)",
      actionText: deepMagenta,
    }),
  },
});
