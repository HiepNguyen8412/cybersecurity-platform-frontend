export const themes = {
  light: {
    canvas: "#ffffff",
    surface: "#ffffff",
    subtle: "#f6f7f8",
    muted: "#f6f7f8",
    borderSubtle: "hsla(229, 15%, 6%, 12%)",
    borderDefault: "hsla(229, 15%, 6%, 12%)",
    borderStrong: "#c4c7d4",
    textPrimary: "#21232c",
    textSecondary: "#21232c",
    textMuted: "#68708f",
    primary500: "#0066ff",
    primary600: "#0066ff",
  },
  dark: {
    canvas: "#1a1c23",
    surface: "#1e2029",
    subtle: "#23252f",
    muted: "#23252f",
    borderSubtle: "#2a2d39",
    borderDefault: "#2a2d39",
    borderStrong: "#303341",
    textPrimary: "#dcdfe8",
    textSecondary: "#c4c7d4",
    textMuted: "#8a8fa8",
    primary500: "#4d94ff",
    primary600: "#4d94ff",
  },
}

export const colors = {
  canvas: "var(--bg-canvas)",
  surface: "var(--bg-surface)",
  surfaceHover: "var(--bg-surface-hover)",
  surfaceActive: "var(--bg-surface-active)",
  surfaceSubtle: "var(--bg-subtle)",
  surfaceMuted: "var(--bg-muted)",

  borderSubtle: "var(--border-subtle)",
  borderDefault: "var(--border-default)",
  borderStrong: "var(--border-strong)",
  borderFocus: "var(--border-focus)",

  textPrimary: "var(--text-primary)",
  textSecondary: "var(--text-secondary)",
  textMuted: "var(--text-muted)",
  textDisabled: "var(--text-disabled)",
  textInverse: "var(--text-inverse)",

  primary: {
    50: "var(--t-accent-bg)",
    100: "var(--t-accent-bg)",
    200: "var(--t-accent-bg)",
    500: "var(--t-accent)",
    600: "var(--t-accent)",
    700: "var(--t-accent-hover)",
    800: "var(--t-accent-hover)",
  },

  indigo: {
    50: "var(--t-purple-bg)",
    100: "var(--t-purple-bg)",
    500: "var(--t-purple)",
    600: "var(--t-purple)",
    700: "var(--t-purple)",
  },

  success: {
    50: "var(--t-ok-bg)",
    100: "var(--t-ok-bg)",
    500: "var(--t-ok)",
    600: "var(--t-ok)",
    700: "var(--t-ok)",
  },

  warning: {
    50: "var(--t-warn-bg)",
    100: "var(--t-warn-bg)",
    500: "var(--t-warn)",
    600: "var(--t-warn)",
    700: "var(--t-warn)",
  },

  danger: {
    50: "var(--t-crit-bg)",
    100: "var(--t-crit-bg)",
    500: "var(--t-crit)",
    600: "var(--t-crit)",
    700: "var(--t-crit)",
  },

  info: {
    50: "var(--t-info-bg)",
    100: "var(--t-info-bg)",
    500: "var(--t-info)",
    600: "var(--t-info)",
    700: "var(--t-info)",
  },
}

export const typography = {
  fontSerif: "var(--font-serif)",
  fontHeading: "var(--font-heading)",
  fontSans: "var(--font-sans)",
  fontMono: "var(--font-mono)",
  hierarchy: {
    display:
      "font-serif-editorial text-3xl sm:text-5xl font-semibold tracking-tight text-t-text",
    editorialTitle:
      "font-serif-editorial text-2xl sm:text-3xl font-semibold tracking-tight text-t-text",
    pageTitle:
      "text-2xl font-bold tracking-tight text-t-text",
    sectionTitle:
      "text-lg font-semibold tracking-tight text-t-text",
    cardTitle:
      "text-base font-semibold text-t-text",
    body:
      "text-sm text-t-text-3 leading-relaxed",
    small:
      "text-xs text-t-text-3",
    caption:
      "font-mono-tech text-[11px] font-medium uppercase tracking-wider text-t-text-3",
    label:
      "text-sm font-medium text-t-text",
  },
}

export const spacing = {
  1: "0.25rem",
  2: "0.5rem",
  3: "0.75rem",
  4: "1rem",
  5: "1.25rem",
  6: "1.5rem",
  8: "2rem",
  10: "2.5rem",
  12: "3rem",
  16: "4rem",
}

export const radii = {
  xs: "var(--radius-xs)",
  sm: "var(--radius-sm)",
  md: "var(--radius-md)",
  lg: "var(--radius-lg)",
  xl: "var(--radius-xl)",
  "2xl": "var(--radius-2xl)",
  full: "9999px",
}

export const shadows = {
  xs: "var(--shadow-xs)",
  sm: "var(--shadow-sm)",
  md: "var(--shadow-md)",
  lg: "var(--shadow-lg)",
  xl: "var(--shadow-xl)",
  dropdown: "var(--shadow-lg)",
  modal: "var(--shadow-xl)",
}

export const breakpoints = {
  sm: "640px",
  md: "768px",
  lg: "1024px",
  xl: "1280px",
  "2xl": "1536px",
}

export const layout = {
  topbarHeight: "56px",
  sidebarWidth: "240px",
  containerMaxWidth: "1240px",
  spacingPage: "24px",
  spacingSection: "24px",
  spacingCardGap: "16px",
}
