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
      // One radius per kind of thing: cards, controls, and small parts inside them
      borderRadius: { card: "1.25rem", control: "0.75rem", inner: "0.625rem" },
      boxShadow: { card: "var(--shadow-card)", pop: "var(--shadow-pop)" },
      transitionDuration: {
        DEFAULT: "var(--motion-fast)",
        fast: "var(--motion-fast)",
        base: "var(--motion-base)",
        slow: "var(--motion-slow)",
      },
      transitionDelay: { loading: "var(--motion-delay)" },
      transitionTimingFunction: { DEFAULT: "var(--ease-out)" },
      fontFamily: {
        sans: ["system-ui", "-apple-system", "Segoe UI", "Roboto", "sans-serif"],
        mono: ["ui-monospace", "SFMono-Regular", "Menlo", "Consolas", "monospace"],
      },
    },
  },
  plugins: [],
};
