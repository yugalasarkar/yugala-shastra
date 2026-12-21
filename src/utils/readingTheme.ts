export const readingThemes = {
  parchment: 'Parchment',
  sepia: 'Sepia',
  obsidian: 'Obsidian',
} as const;

export type ReadingTheme = keyof typeof readingThemes;
export const themeKey = 'yugala-reading-theme';

export function readTheme(): ReadingTheme {
  try {
    const theme = localStorage.getItem(themeKey);
    if (theme === 'sepia' || theme === 'obsidian') return theme;
  } catch {
    // The default also works without storage.
  }
  return 'parchment';
}
