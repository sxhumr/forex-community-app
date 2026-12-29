const token = (name) => `rgb(var(--color-${name}) / <alpha-value>)`;

export default {
  content: ["./index.html", "./src/**/*.{js,jsx}"],
  theme: {
    // Replaces Tailwind's palette, so components can only use design tokens.
    // The values live in src/index.css.
    colors: {
      transparent: "transparent",
      current: "currentColor",
      bg: token("bg"),
      surface: token("surface"),
      raised: token("raised"),
      line: token("line"),
      control: token("control"),
      fg: token("fg"),
      muted: token("muted"),
      accent: token("accent"),
      "accent-fg": token("accent-fg"),
      danger: token("danger"),
      warning: token("warning"),
    },
    extend: {
      fontFamily: {
        sans: ["system-ui", "-apple-system", "Segoe UI", "Roboto", "sans-serif"],
        mono: ["ui-monospace", "SFMono-Regular", "Menlo", "Consolas", "monospace"],
      },
    },
  },
  plugins: [],
};
