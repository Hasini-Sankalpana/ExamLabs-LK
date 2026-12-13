import { createTheme } from '@mantine/core';

// Brand palette built around the original ExamLabs navy (#060669).
const brand = [
  '#eeeeff',
  '#dadaff',
  '#b2b1fb',
  '#8786f6',
  '#6362f2',
  '#4c4bf0',
  '#3f3ef0',
  '#3131d6',
  '#2a2ac0',
  '#1e1ea9',
];

export const theme = createTheme({
  primaryColor: 'brand',
  primaryShade: { light: 7, dark: 5 },
  colors: { brand },
  fontFamily: 'Inter, system-ui, -apple-system, "Segoe UI", Roboto, sans-serif',
  headings: {
    fontFamily: 'Outfit, Inter, system-ui, sans-serif',
    fontWeight: '700',
  },
  defaultRadius: 'md',
  defaultGradient: { from: 'brand.7', to: 'violet.6', deg: 135 },
  cursorType: 'pointer',
  components: {
    Button: { defaultProps: { radius: 'md' } },
    Card: { defaultProps: { radius: 'lg', withBorder: true } },
    Paper: { defaultProps: { radius: 'lg' } },
    Modal: { defaultProps: { radius: 'lg', centered: true } },
    Badge: { defaultProps: { radius: 'sm' } },
    Container: { defaultProps: { size: 'lg' } },
  },
});
