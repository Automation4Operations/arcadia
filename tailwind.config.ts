import type { Config } from "tailwindcss";

export default {
  content: ["./src/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        ink: "rgb(var(--color-ink) / <alpha-value>)",
        panel: "rgb(var(--color-panel) / <alpha-value>)",
        edge: "rgb(var(--color-edge) / <alpha-value>)",
        fg: "rgb(var(--color-fg) / <alpha-value>)",
        mute: "rgb(var(--color-mute) / <alpha-value>)",
        arcade: {
          DEFAULT: "rgb(var(--color-arcade) / <alpha-value>)",
          soft: "rgb(var(--color-arcade-soft) / <alpha-value>)",
        },
        sun: "rgb(var(--color-sun) / <alpha-value>)",
      },
      fontFamily: {
        display: ["var(--font-display)", "system-ui", "sans-serif"],
        body: ["var(--font-body)", "system-ui", "sans-serif"],
        mono: ["var(--font-mono)", "monospace"],
      },
    },
  },
  plugins: [],
} satisfies Config;
