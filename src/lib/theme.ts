/** Central design tokens — keeps colors/spacing consistent across screens. */
export const theme = {
  colors: {
    primary: '#0B5FFF',
    primaryDark: '#0846C7',
    bg: '#F4F6FB',
    card: '#FFFFFF',
    text: '#0F172A',
    textMuted: '#64748B',
    border: '#E2E8F0',
    danger: '#DC2626',
    success: '#16A34A',
  },
  spacing: (n: number) => n * 8,
  radius: 16,
} as const;
