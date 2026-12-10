import { heroui } from "@heroui/theme";

/**
 * HeroUI theme mirroring the semantic tokens in globals.css.
 * Base is neutral / accent-agnostic: primary = inverted neutral
 * (charcoal on light, bone on dark). Accent themes are layered on top via
 * `[data-accent]` in globals.css and are never part of the base palette.
 */

const scale = (c: Record<string, string>) => c;

export default heroui({
  themes: {
    light: {
      colors: {
        background: "#E7E5E0",
        foreground: "#1F1F22",
        divider: "#E2DFD9",
        focus: "#1F1F22",
        content1: "#F4F3EF",
        content2: "#EEECE8",
        content3: "#E7E5E0",
        content4: "#D9D6CF",
        default: scale({
          50: "#F4F3EF",
          100: "#EEECE8",
          200: "#E2DFD9",
          300: "#D9D6CF",
          400: "#8C887F",
          500: "#66635C",
          600: "#4F4D48",
          700: "#35342F",
          800: "#27272A",
          900: "#1F1F22",
          DEFAULT: "#D9D6CF",
          foreground: "#1F1F22",
        }),
        primary: { DEFAULT: "#1F1F22", foreground: "#EEECE8" },
        secondary: { DEFAULT: "#D9D6CF", foreground: "#1F1F22" },
        success: { DEFAULT: "#3F7D5B", foreground: "#FFFFFF" },
        warning: { DEFAULT: "#C08A3E", foreground: "#1F1F22" },
        danger: { DEFAULT: "#B4433E", foreground: "#FFFFFF" },
      },
    },
    dark: {
      colors: {
        background: "#111113",
        foreground: "#EDEDEF",
        divider: "#202023",
        focus: "#EDEDEF",
        content1: "#1B1B1E",
        content2: "#161618",
        content3: "#222225",
        content4: "#2A2A2E",
        default: scale({
          50: "#111113",
          100: "#161618",
          200: "#1B1B1E",
          300: "#2A2A2E",
          400: "#6E6E76",
          500: "#A1A1A8",
          600: "#BDBDC4",
          700: "#D4D4DA",
          800: "#E4E4E8",
          900: "#EDEDEF",
          DEFAULT: "#2A2A2E",
          foreground: "#EDEDEF",
        }),
        primary: { DEFAULT: "#EDEDEF", foreground: "#111113" },
        secondary: { DEFAULT: "#2A2A2E", foreground: "#EDEDEF" },
        success: { DEFAULT: "#3F7D5B", foreground: "#FFFFFF" },
        warning: { DEFAULT: "#C08A3E", foreground: "#111113" },
        danger: { DEFAULT: "#B4433E", foreground: "#FFFFFF" },
      },
    },
  },
});
