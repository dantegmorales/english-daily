// The color themes. styles.css and practice.css have the colors of the theme "English Daily". Every other theme sets the same
// variables on the page: it gives ten colors, and themeVariables() derives the others and keeps each text easy to read.

/** The colors that a theme chooses. */
export interface Palette {
  bg: string; // the page, behind the cards
  surface: string; // the cards
  ink: string; // the text
  accent: string; // buttons, links and marks
  blue: string; // reading and listening blocks
  purple: string; // grammar and vocabulary blocks
  green: string; // correct answers and fluency blocks
  orange: string; // speaking and writing blocks
  yellow: string; // the main button of Today
  red: string; // mistakes
}

export interface ColorTheme {
  name: string;
  hero: string; // the big card of Today
  dark: Palette;
  light: Palette;
}

export type Mode = 'dark' | 'light';

// The colors come from the page or the repository of each project (December 2026). A value that the project does not give
// is close to its other colors: the page color of Claude, Codex and Alucard, and the six last colors of Claude and Codex.
export const THEMES = {
  daily: {
    name: 'English Daily', hero: '#6039ab',
    dark: { bg: '#1c1828', surface: '#272137', ink: '#f8f4ff', accent: '#c2a5ff', blue: '#7fb8f0', purple: '#b49cf2', green: '#63d19a', orange: '#ffa780', yellow: '#ffe07a', red: '#f07c7c' },
    light: { bg: '#f8f5fb', surface: '#fffdff', ink: '#292038', accent: '#6234bc', blue: '#2f78c4', purple: '#6e55d6', green: '#1e8a55', orange: '#a64c31', yellow: '#ffe07a', red: '#c23b3b' },
  },
  // github.com/anthropics/skills, brand-guidelines: dark, light, orange, blue and green
  claude: {
    name: 'Claude', hero: '#b4532f',
    dark: { bg: '#141413', surface: '#1f1e1d', ink: '#faf9f5', accent: '#d97757', blue: '#6a9bcc', purple: '#b0a0d8', green: '#788c5d', orange: '#d97757', yellow: '#e3b86a', red: '#e57373' },
    light: { bg: '#f0eee6', surface: '#faf9f5', ink: '#141413', accent: '#d97757', blue: '#6a9bcc', purple: '#7a64b0', green: '#788c5d', orange: '#d97757', yellow: '#e3b86a', red: '#b3403a' },
  },
  // developers.openai.com/codex/app/settings: accent, background and foreground of the Codex theme
  codex: {
    name: 'Codex', hero: '#0169cc',
    dark: { bg: '#0d0d0d', surface: '#181818', ink: '#ffffff', accent: '#339cff', blue: '#339cff', purple: '#b084f5', green: '#40c977', orange: '#ff8549', yellow: '#ffd240', red: '#fa423e' },
    light: { bg: '#f5f5f5', surface: '#ffffff', ink: '#0d0d0d', accent: '#0285ff', blue: '#0285ff', purple: '#751ed9', green: '#00a240', orange: '#c4501b', yellow: '#ffd240', red: '#e02e2a' },
  },
  // draculatheme.com/spec: Dracula and Alucard
  dracula: {
    name: 'Dracula', hero: '#644ac9',
    dark: { bg: '#21222c', surface: '#282a36', ink: '#f8f8f2', accent: '#ff79c6', blue: '#8be9fd', purple: '#bd93f9', green: '#50fa7b', orange: '#ffb86c', yellow: '#f1fa8c', red: '#ff5555' },
    light: { bg: '#efead6', surface: '#fffbeb', ink: '#1f1f1f', accent: '#a3144d', blue: '#036a96', purple: '#644ac9', green: '#14710a', orange: '#a34d14', yellow: '#f1fa8c', red: '#cb3a2a' },
  },
  // github.com/enkia/tokyo-night-vscode-theme: Tokyo Night and Tokyo Night Light
  'tokyo-night': {
    name: 'Tokyo Night', hero: '#3d59a1',
    dark: { bg: '#16161e', surface: '#1a1b26', ink: '#c0caf5', accent: '#7aa2f7', blue: '#7dcfff', purple: '#bb9af7', green: '#9ece6a', orange: '#ff9e64', yellow: '#e0af68', red: '#f7768e' },
    light: { bg: '#d6d8df', surface: '#e6e7ed', ink: '#343b59', accent: '#2959aa', blue: '#006c86', purple: '#5a3e8e', green: '#385f0d', orange: '#965027', yellow: '#e0af68', red: '#8c4351' },
  },
  // github.com/catppuccin/palette: Mocha and Latte
  catppuccin: {
    name: 'Catppuccin', hero: '#8839ef',
    dark: { bg: '#181825', surface: '#1e1e2e', ink: '#cdd6f4', accent: '#cba6f7', blue: '#89b4fa', purple: '#b4befe', green: '#a6e3a1', orange: '#fab387', yellow: '#f9e2af', red: '#f38ba8' },
    light: { bg: '#e6e9ef', surface: '#eff1f5', ink: '#4c4f69', accent: '#8839ef', blue: '#1e66f5', purple: '#7287fd', green: '#40a02b', orange: '#fe640b', yellow: '#df8e1d', red: '#d20f39' },
  },
  // github.com/nordtheme/nord
  nord: {
    name: 'Nord', hero: '#5e81ac',
    dark: { bg: '#2e3440', surface: '#3b4252', ink: '#eceff4', accent: '#88c0d0', blue: '#81a1c1', purple: '#b48ead', green: '#a3be8c', orange: '#d08770', yellow: '#ebcb8b', red: '#bf616a' },
    light: { bg: '#e5e9f0', surface: '#eceff4', ink: '#2e3440', accent: '#5e81ac', blue: '#81a1c1', purple: '#b48ead', green: '#a3be8c', orange: '#d08770', yellow: '#ebcb8b', red: '#bf616a' },
  },
  // github.com/morhetz/gruvbox
  gruvbox: {
    name: 'Gruvbox', hero: '#af3a03',
    dark: { bg: '#1d2021', surface: '#282828', ink: '#ebdbb2', accent: '#fabd2f', blue: '#83a598', purple: '#d3869b', green: '#b8bb26', orange: '#fe8019', yellow: '#fabd2f', red: '#fb4934' },
    light: { bg: '#f2e5bc', surface: '#fbf1c7', ink: '#3c3836', accent: '#af3a03', blue: '#076678', purple: '#8f3f71', green: '#79740e', orange: '#af3a03', yellow: '#fabd2f', red: '#9d0006' },
  },
  // github.com/rose-pine/palette: main and dawn
  'rose-pine': {
    name: 'Rosé Pine', hero: '#286983',
    dark: { bg: '#191724', surface: '#1f1d2e', ink: '#e0def4', accent: '#ebbcba', blue: '#9ccfd8', purple: '#c4a7e7', green: '#31748f', orange: '#ebbcba', yellow: '#f6c177', red: '#eb6f92' },
    light: { bg: '#faf4ed', surface: '#fffaf3', ink: '#464261', accent: '#d7827e', blue: '#56949f', purple: '#907aa9', green: '#286983', orange: '#d7827e', yellow: '#f6c177', red: '#b4637a' },
  },
  // github.com/atom/atom: One Dark and One Light
  one: {
    name: 'One', hero: '#4078f2',
    dark: { bg: '#21252b', surface: '#282c34', ink: '#abb2bf', accent: '#61afef', blue: '#56b6c2', purple: '#c678dd', green: '#98c379', orange: '#d19a66', yellow: '#e5c07b', red: '#e06c75' },
    light: { bg: '#eaeaeb', surface: '#fafafa', ink: '#383a42', accent: '#4078f2', blue: '#0184bc', purple: '#a626a4', green: '#50a14f', orange: '#b76b01', yellow: '#e5c07b', red: '#e45649' },
  },
  // github.com/altercation/solarized
  solarized: {
    name: 'Solarized', hero: '#268bd2',
    dark: { bg: '#002b36', surface: '#073642', ink: '#eee8d5', accent: '#268bd2', blue: '#2aa198', purple: '#6c71c4', green: '#859900', orange: '#cb4b16', yellow: '#b58900', red: '#dc322f' },
    light: { bg: '#eee8d5', surface: '#fdf6e3', ink: '#073642', accent: '#268bd2', blue: '#2aa198', purple: '#6c71c4', green: '#859900', orange: '#cb4b16', yellow: '#b58900', red: '#dc322f' },
  },
  // unpkg.com/@primer/primitives: dark and light
  github: {
    name: 'GitHub', hero: '#1f6feb',
    dark: { bg: '#0d1117', surface: '#151b23', ink: '#f0f6fc', accent: '#4493f8', blue: '#4493f8', purple: '#ab7df8', green: '#3fb950', orange: '#db6d28', yellow: '#d29922', red: '#f85149' },
    light: { bg: '#f6f8fa', surface: '#ffffff', ink: '#1f2328', accent: '#0969da', blue: '#0969da', purple: '#8250df', green: '#1a7f37', orange: '#bc4c00', yellow: '#d29922', red: '#d1242f' },
  },
} satisfies Record<string, ColorTheme>;

export type PresetId = keyof typeof THEMES;
/** A theme of the list, or the learner's own colors. */
export type ThemeId = PresetId | 'own';
export const THEME_IDS = Object.keys(THEMES) as PresetId[];
export const PALETTE_KEYS = Object.keys(THEMES.daily.dark) as (keyof Palette)[];

const WHITE = '#ffffff';
const BLACK = '#000000';

export const isColor = (value: unknown): value is string => typeof value === 'string' && /^#[0-9a-f]{6}$/i.test(value);
export const isPalette = (value: unknown): value is Palette =>
  typeof value === 'object' && value !== null && PALETTE_KEYS.every((key) => isColor((value as Record<string, unknown>)[key]));

const channels = (color: string) => [1, 3, 5].map((i) => parseInt(color.slice(i, i + 2), 16));

/** A color between two others: 0 is the first one, 1 is the second one. */
export function mix(from: string, to: string, share: number): string {
  const end = channels(to);
  return `#${channels(from).map((x, i) => Math.round(x + (end[i] - x) * share).toString(16).padStart(2, '0')).join('')}`;
}

const alpha = (color: string, share: number) => `rgba(${channels(color).join(', ')}, ${share})`;

function luminance(color: string): number {
  const [r, g, b] = channels(color).map((x) => (x / 255 <= 0.04045 ? x / 255 / 12.92 : ((x / 255 + 0.055) / 1.055) ** 2.4));
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

/** How easy it is to see one color on another (WCAG 2): 1 is impossible. A text needs 4.5, and an icon or a line of a chart needs 3. */
export function contrast(a: string, b: string): number {
  const [light, dark] = [luminance(a), luminance(b)].sort((x, y) => y - x);
  return (light + 0.05) / (dark + 0.05);
}

export const isLight = (color: string) => contrast(color, BLACK) > contrast(color, WHITE);

/** The angle of a color on the color wheel, or null for a gray. */
function hue(color: string): number | null {
  const [r, g, b] = channels(color);
  const max = Math.max(r, g, b);
  const spread = max - Math.min(r, g, b);
  if (spread < 24) return null;
  const turn = max === r ? ((g - b) / spread) % 6 : max === g ? (b - r) / spread + 2 : (r - g) / spread + 4;
  return (turn * 60 + 360) % 360;
}

/** The first color on the way to `end` that passes the test. */
function toward(color: string, end: string, passes: (color: string) => boolean): string {
  for (let step = 0; step < 50; step++) {
    const next = mix(color, end, step / 50);
    if (passes(next)) return next;
  }
  return end;
}

/** A fill and the text on it: a dark shade of the fill, or white. The fill changes a little when no text is easy to read on it. */
function filled(fill: string, preferWhite = false): [fill: string, ink: string] {
  const shade = (color: string) => mix(color, BLACK, 0.86);
  const forWhite = toward(fill, BLACK, (color) => contrast(color, WHITE) >= 4.5);
  if (preferWhite && contrast(fill, forWhite) < 1.35) return [forWhite, WHITE];
  if (contrast(fill, shade(fill)) >= 4.5) return [fill, shade(fill)];
  if (forWhite === fill) return [fill, WHITE];
  const forShade = toward(fill, WHITE, (color) => contrast(color, shade(color)) >= 4.5);
  return [forShade, shade(forShade)];
}

// The lines of the charts have the same four colors in every theme: they stay easy to tell apart for people who see
// colors in another way (checked with the validator of the palette), and the colors of most themes do not.
const SERIES: Record<Mode, string[]> = {
  dark: ['#3987e5', '#d95926', '#199e70', '#c98500'],
  light: ['#2a78d6', '#eb6834', '#1baf7a', '#eda100'],
};
const ART_HUE = 266; // the purple of the picture on the card of Today

/** All the color variables of the app for a palette. A color changes a little when a text or a mark is hard to see. */
export function themeVariables(palette: Palette, hero = palette.accent): Record<string, string> {
  const light = isLight(palette.bg);
  const [strong, weak] = light ? [BLACK, WHITE] : [WHITE, BLACK]; // the extreme for the text, and the one for the backgrounds
  // A learner can choose any color. The page and the cards need room for a text that is easy to read on both.
  const bg = toward(palette.bg, weak, (color) => contrast(color, strong) >= 9);
  const surface = toward(palette.surface, bg, (color) => contrast(color, strong) >= 9);
  const raise = light ? 0.07 : 0.05;
  const base = [bg, surface].flatMap((color) => [color, mix(color, palette.ink, raise)]);
  const { accent, blue, purple, green, orange, yellow, red } = palette;
  const softness = light ? 0.13 : 0.17;
  const soft = (color: string, share: number) => [bg, surface].map((back) => mix(back, color, share));
  /** The nearest color that is easy to see on the backgrounds that `backs` gives for it. */
  const visible = (color: string, ratio: number, backs: (color: string) => string[]) =>
    toward(color, strong, (next) => backs(next).every((back) => contrast(next, back) >= ratio));
  const readable = (color: string, on = base, ratio = 4.5) => visible(color, ratio, () => on);
  /** A color for a text that also sits on a soft background of the theme's color. */
  const tinted = (color: string, share: number) => readable(color, [...base, ...soft(color, share)]);
  /** A color for an icon, which also sits on a soft background of its own color. */
  const icon = (color: string) => visible(color, 3, (next) => [...base, ...soft(next, 0.14)]);

  const streakPanel = mix(surface, accent, light ? 0.08 : 0.1);
  const streakDay = mix(surface, accent, light ? 0.15 : 0.2);
  const [checked, checkedInk] = filled(mix(surface, accent, light ? 0.28 : 0.75));
  const ink = readable(palette.ink, base, 7);
  const [button, buttonInk] = filled(accent, light);
  // The big card of Today always has white text.
  const panel = toward(hero, BLACK, (color) => contrast(color, WHITE) >= 5.5);
  const [main, mainInk] = filled(toward(mix(WHITE, yellow, 0.4), WHITE, (color) => contrast(color, panel) >= 3.2));
  // The picture turns to the color of the card when that is near: blue, teal or pink. A longer turn makes its paper green.
  const cardHue = hue(panel);
  const turn = cardHue === null ? 0 : ((cardHue - ART_HUE + 540) % 360) - 180;
  const bolt = (gray: number) => {
    const core = mix(mix(accent, WHITE, 0.3), '#a8a8a8', gray);
    return [mix(core, WHITE, 0.7), core, mix(core, BLACK, 0.22), mix(core, BLACK, 0.42)];
  };

  return {
    '--bg-0': bg, '--bg-1': mix(bg, surface, 0.5), '--glow': alpha(accent, light ? 0.09 : 0.1), '--glow-2': alpha(blue, 0.06),
    '--surface': surface, '--surface-2': alpha(palette.ink, raise), '--hero': surface,
    '--glass': alpha(mix(bg, surface, 0.7), 0.93), '--glass-border': alpha(ink, light ? 0.13 : 0.11), '--hairline': alpha(ink, light ? 0.11 : 0.09),
    '--ink': ink,
    '--ink-2': readable(mix(ink, surface, 0.22), [...base, ...soft(accent, softness), streakPanel, streakDay]),
    '--ink-3': readable(mix(ink, surface, 0.4)),
    '--lamp': button, '--lamp-ink': buttonInk, '--lamp-shade': mix(button, BLACK, 0.8),
    '--lamp-text': tinted(accent, softness), '--lamp-soft': alpha(accent, softness),
    '--input': icon(blue), '--language': icon(purple), '--fluency': icon(green), '--output': icon(orange), '--setup': icon(mix(ink, surface, 0.45)),
    // The mark of a finished lesson is this green on a stronger soft background of itself.
    '--good': visible(tinted(green, 0.13), 3, (next) => [mix(surface, next, 0.19)]), '--good-soft': alpha(green, 0.13),
    '--bad': tinted(red, 0.12), '--bad-soft': alpha(red, 0.12),
    '--chart-surface': surface,
    ...Object.fromEntries(SERIES[light ? 'light' : 'dark'].map((color, i) => [`--series-${i + 1}`, readable(color, [surface], 3)])),
    '--hero-panel': panel, '--hero-depth': mix(panel, BLACK, 0.28), '--hero-copy': mix(WHITE, panel, 0.08), '--hero-shadow': alpha(mix(panel, BLACK, 0.55), 0.38),
    '--hero-main': main, '--hero-main-ink': mainInk, '--hero-main-depth': mix(main, panel, 0.35),
    '--hero-art-turn': `${Math.abs(turn) <= 90 ? Math.round(turn) : 0}deg`, '--hero-art-color': cardHue === null ? '0.35' : '1',
    '--streak-panel': streakPanel, '--streak-line': mix(surface, accent, light ? 0.2 : 0.28),
    '--streak-ink': readable(mix(ink, accent, 0.4), [streakPanel]), '--streak-day': streakDay,
    '--streak-checked': checked, '--streak-checked-ink': checkedInk,
    '--side-accent': icon(green),
    ...Object.fromEntries([...bolt(0).map((color, i) => [`--bolt-${i + 1}`, color]), ...bolt(0.6).map((color, i) => [`--bolt-off-${i + 1}`, color])]),
  };
}

/** What Settings saves about the colors. */
export interface ColorSettings {
  theme: 'system' | Mode;
  palette?: ThemeId; // not set: English Daily
  ownColors?: Partial<Record<Mode, Palette>>; // the learner's own colors, one set for dark and one for light
}

/** The colors that the learner edits in a mode. Before the first change, they are the colors of English Daily. */
export const ownPalette = (settings: ColorSettings, mode: Mode): Palette => settings.ownColors?.[mode] ?? THEMES.daily[mode];

/** What the page shows. No variables: the colors of the style sheet, which are the theme English Daily. */
export interface Shown {
  light: boolean;
  variables: Record<string, string> | null;
}

export function shownTheme(settings: ColorSettings, systemLight: boolean): Shown {
  const mode: Mode = settings.theme === 'system' ? (systemLight ? 'light' : 'dark') : settings.theme;
  const id = settings.palette ?? 'daily';
  if (id === 'own') {
    const palette = ownPalette(settings, mode);
    // A learner can choose a light page for the dark mode. The rest of the page follows the colors, not the name of the mode.
    return { light: isLight(palette.bg), variables: themeVariables(palette) };
  }
  // A theme that this version does not know comes from a later version: show the colors of English Daily.
  const theme: ColorTheme | undefined = THEMES[id];
  if (!theme || id === 'daily') return { light: mode === 'light', variables: null };
  return { light: mode === 'light', variables: themeVariables(theme[mode], theme.hero) };
}

const VARIABLE_NAMES = Object.keys(themeVariables(THEMES.daily.dark));

/** The part of the page that carries the theme: the root element. */
export interface ThemeRoot {
  dataset: { theme?: string };
  style: { setProperty(name: string, value: string): void; removeProperty(name: string): void };
}

export function applyTheme(root: ThemeRoot, shown: Shown): void {
  root.dataset.theme = shown.light ? 'light' : 'dark';
  for (const name of VARIABLE_NAMES) root.style.removeProperty(name);
  for (const [name, value] of Object.entries(shown.variables ?? {})) root.style.setProperty(name, value);
}

/** The color of the page, for the bar of the browser on a phone. */
export const pageColor = (shown: Shown) => shown.variables?.['--bg-0'] ?? THEMES.daily[shown.light ? 'light' : 'dark'].bg;

// index.html reads this copy before the app starts, so the first picture of the page already has the right colors.
export const PAINT_KEY = 'english-daily:paint';
export function paintCopy(settings: ColorSettings): string {
  const copy = (systemLight: boolean) => {
    const shown = shownTheme(settings, systemLight);
    return { ...shown, page: pageColor(shown) };
  };
  return JSON.stringify({ dark: copy(false), light: copy(true) });
}
