import { applyTheme, pageColor, PAINT_KEY, paintCopy, shownTheme, type ColorSettings } from './themes';

const systemLight = () => window.matchMedia('(prefers-color-scheme: light)').matches;

/** Puts colors on the page, and nothing else: Settings uses it while the learner moves a color. */
export function previewTheme(settings: ColorSettings): void {
  const shown = shownTheme(settings, systemLight());
  applyTheme(document.documentElement, shown);
  document.querySelector('meta[name="theme-color"]')?.setAttribute('content', pageColor(shown));
}

/** Puts the saved colors on the page, and keeps a copy for the next visit: index.html reads it before the app starts. */
export function showTheme(settings: ColorSettings): void {
  previewTheme(settings);
  try {
    localStorage.setItem(PAINT_KEY, paintCopy(settings));
  } catch {
    // Without the copy, the next visit starts with the colors of English Daily for a moment.
    // An old copy would start it with the colors of another theme, so the old copy goes.
    try {
      localStorage.removeItem(PAINT_KEY);
    } catch {
      // Storage does not work at all: there is no copy to remove.
    }
  }
}
