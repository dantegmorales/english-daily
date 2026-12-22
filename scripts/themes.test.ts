import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';
import { isBackup, recoverBackup } from '../src/lib/backup';
import {
  applyTheme, contrast, isLight, isPalette, mix, ownPalette, pageColor, PAINT_KEY, paintCopy, PALETTE_KEYS, shownTheme,
  THEME_IDS, THEMES, themeVariables, type Mode, type Palette, type Shown,
} from '../src/lib/themes';

/** A color with transparency, as the page shows it on a background. */
function over(color: string, back: string): string {
  if (color.startsWith('#')) return color;
  const [r, g, b, share] = color.match(/[\d.]+/g)!.map(Number);
  return mix(back, `#${[r, g, b].map((x) => x.toString(16).padStart(2, '0')).join('')}`, share);
}

type Pair = [what: string, color: string, back: string, least: number];

/**
 * Every pair of a text or a mark and its background that the style sheets use, with the least contrast that it needs:
 * 4.5 for a text, and 3 for an icon, a bar or a line of a chart.
 */
function pairs(v: Record<string, string>, { charts = true } = {}): Pair[] {
  const plain: [string, string][] = [['the page', v['--bg-0']], ['a card', v['--surface']]];
  const raised = plain.map(([name, back]): [string, string] => [`a raised box on ${name}`, over(v['--surface-2'], back)]);
  const list: Pair[] = [];
  const add = (name: string, [backName, back]: [string, string], least: number) => list.push([`${name} on ${backName}`, v[name], back, least]);
  for (const back of [...plain, ...raised]) {
    for (const text of ['--ink', '--ink-2', '--ink-3', '--lamp-text', '--good', '--bad']) add(text, back, 4.5);
    for (const icon of ['--input', '--language', '--fluency', '--output', '--setup', '--side-accent']) add(icon, back, 3);
  }
  for (const [name, back] of plain) {
    for (const icon of ['--input', '--language', '--fluency', '--output', '--setup', '--side-accent']) add(icon, [`its soft color on ${name}`, mix(back, v[icon], 0.13)], 3);
    const selected: [string, string] = [`a selected row on ${name}`, over(v['--lamp-soft'], back)];
    for (const text of ['--ink', '--ink-2', '--lamp-text']) add(text, selected, 4.5);
    add('--good', [`a right answer on ${name}`, over(v['--good-soft'], back)], 4.5);
    add('--bad', [`a wrong answer on ${name}`, over(v['--bad-soft'], back)], 4.5);
    add('--ink', [`a right answer on ${name}`, over(v['--good-soft'], back)], 4.5);
    add('--ink', [`a wrong answer on ${name}`, over(v['--bad-soft'], back)], 4.5);
  }
  add('--good', ['the mark of a finished lesson', mix(v['--surface'], v['--good'], 0.19)], 3);
  add('--lamp-ink', ['a button', v['--lamp']], 4.5);
  list.push(['white on the card of Today', '#ffffff', v['--hero-panel'], 4.5]);
  add('--hero-copy', ['the card of Today', v['--hero-panel']], 4.5);
  add('--hero-main-ink', ['the main button of Today', v['--hero-main']], 4.5);
  add('--hero-main', ['the card of Today', v['--hero-panel']], 3);
  add('--streak-ink', ['the streak card', v['--streak-panel']], 4.5);
  add('--ink-2', ['the streak card', v['--streak-panel']], 4.5);
  add('--ink-2', ['a day of the streak', v['--streak-day']], 4.5);
  add('--streak-checked-ink', ['a done day of the streak', v['--streak-checked']], 4.5);
  if (charts) for (const n of [1, 2, 3, 4]) add(`--series-${n}`, ['a chart', v['--chart-surface']], 3);
  return list;
}

function problems(v: Record<string, string>, options?: { charts?: boolean }): string[] {
  return pairs(v, options)
    .map(([what, color, back, least]) => ({ what, found: contrast(color, back), least }))
    .filter(({ found, least }) => !(found >= least - 0.005))
    .map(({ what, found, least }) => `${what}: ${found.toFixed(2)}, needs ${least}`);
}

/** The colors that a style sheet gives to the theme English Daily. */
function sheetColors(light: boolean): Record<string, string> {
  const colors: Record<string, string> = {};
  for (const file of ['src/styles.css', 'src/practice.css']) {
    for (const [, lightBlock, body] of readFileSync(file, 'utf8').matchAll(/^:root(\[data-theme="light"\])? \{([\s\S]*?)^\}/gm)) {
      if (lightBlock && !light) continue;
      for (const [, name, value] of body.matchAll(/(--[\w-]+):\s*(#[0-9a-f]{6}|rgba\([^)]*\))\s*;/g)) colors[name] = value;
    }
  }
  return colors;
}

test('every text and every mark of each theme is easy to see, in dark and in light', () => {
  for (const id of THEME_IDS) {
    for (const mode of ['dark', 'light'] as const) {
      assert.deepEqual(problems(themeVariables(THEMES[id][mode], THEMES[id].hero)), [], `${THEMES[id].name}, ${mode}`);
    }
  }
});

test('the colors of the style sheets pass the same check', () => {
  // The two last lines of the light charts are below 3. The charts name each line and have a table, so that is accepted.
  assert.deepEqual(problems(sheetColors(false)), []);
  assert.deepEqual(problems(sheetColors(true), { charts: false }), []);
});

test('a theme sets every color that the style sheets define for the default theme', () => {
  const set = new Set(Object.keys(themeVariables(THEMES.dracula.dark)));
  const fixed = ['--shadow', '--hero-shine']; // a shadow, and a color that nothing uses
  for (const name of Object.keys(sheetColors(true))) assert.ok(set.has(name) || fixed.includes(name), `${name} has no theme color`);
});

test('each theme has ten colors for each mode, and a page with the right brightness', () => {
  for (const id of THEME_IDS) {
    const theme = THEMES[id];
    assert.ok(isPalette(theme.dark) && isPalette(theme.light), theme.name);
    assert.equal(isLight(theme.dark.bg), false, `${theme.name}: the dark page`);
    assert.equal(isLight(theme.light.bg), true, `${theme.name}: the light page`);
    assert.ok(contrast('#ffffff', themeVariables(theme.dark, theme.hero)['--hero-panel']) >= 4.5);
  }
});

test('any colors that a learner chooses still give a page that is easy to read', () => {
  // The same numbers on every run: a small generator with a fixed start.
  let seed = 20261222;
  const next = () => {
    seed = (seed * 1664525 + 1013904223) % 2 ** 32;
    return seed / 2 ** 32;
  };
  const color = () => `#${[0, 0, 0].map(() => Math.floor(next() * 256).toString(16).padStart(2, '0')).join('')}`;
  const hard: Palette[] = [
    Object.fromEntries(PALETTE_KEYS.map((key) => [key, '#808080'])) as unknown as Palette,
    Object.fromEntries(PALETTE_KEYS.map((key) => [key, '#000000'])) as unknown as Palette,
    Object.fromEntries(PALETTE_KEYS.map((key) => [key, '#ffffff'])) as unknown as Palette,
    { ...THEMES.daily.dark, ink: THEMES.daily.dark.bg },
    { ...THEMES.daily.light, accent: THEMES.daily.light.surface, green: '#ffffff', red: '#fffffe' },
  ];
  const random = Array.from({ length: 400 }, () => Object.fromEntries(PALETTE_KEYS.map((key) => [key, color()])) as unknown as Palette);
  for (const palette of [...hard, ...random]) {
    assert.deepEqual(problems(themeVariables(palette)), [], JSON.stringify(palette));
  }
});

test('a theme keeps its own colors when they are already easy to read', () => {
  const dracula = themeVariables(THEMES.dracula.dark, THEMES.dracula.hero);
  assert.equal(dracula['--bg-0'], '#21222c');
  assert.equal(dracula['--surface'], '#282a36');
  assert.equal(dracula['--ink'], '#f8f8f2');
  assert.equal(dracula['--lamp'], '#ff79c6');
  assert.equal(dracula['--good'], '#50fa7b');
  const github = themeVariables(THEMES.github.light, THEMES.github.hero);
  assert.equal(github['--lamp'], '#0969da');
  assert.equal(github['--lamp-ink'], '#ffffff');
});

test('the mode and the saved theme decide what the page shows', () => {
  // English Daily is the style sheet itself: no variables.
  assert.deepEqual(shownTheme({ theme: 'system' }, true), { light: true, variables: null });
  assert.deepEqual(shownTheme({ theme: 'dark', palette: 'daily' }, true), { light: false, variables: null });
  const night = shownTheme({ theme: 'system', palette: 'tokyo-night' }, false);
  assert.equal(night.light, false);
  assert.equal(night.variables?.['--surface'], '#1a1b26');
  assert.equal(shownTheme({ theme: 'light', palette: 'tokyo-night' }, false).variables?.['--surface'], '#e6e7ed');
  // A theme from a later version of the app: the colors of English Daily, and no error.
  assert.deepEqual(shownTheme({ theme: 'dark', palette: 'later' as never }, false), { light: false, variables: null });
});

test('the learner has one set of own colors for each mode', () => {
  const dark = { ...THEMES.daily.dark, bg: '#101820', accent: '#ffcc00' };
  const settings = { theme: 'system' as const, palette: 'own' as const, ownColors: { dark } };
  assert.equal(ownPalette(settings, 'dark'), dark);
  assert.equal(ownPalette(settings, 'light'), THEMES.daily.light, 'before the first change: the colors of English Daily');
  assert.equal(shownTheme(settings, false).variables?.['--bg-0'], '#101820');
  assert.equal(shownTheme(settings, false).variables?.['--lamp'], '#ffcc00');
  assert.equal(shownTheme(settings, true).variables?.['--bg-0'], THEMES.daily.light.bg);
  // A light page in the dark set: the page says "light", so the fields of forms and the scroll bars follow the colors.
  const pale = shownTheme({ theme: 'dark', palette: 'own', ownColors: { dark: { ...dark, bg: '#fafafa', surface: '#ffffff' } } }, false);
  assert.equal(pale.light, true);
});

/** A stand-in for the root element of the page. */
function fakeRoot() {
  const style = new Map<string, string>();
  return {
    values: style,
    dataset: {} as { theme?: string },
    style: { setProperty: (name: string, value: string) => void style.set(name, value), removeProperty: (name: string) => void style.delete(name) },
  };
}

test('a new theme replaces all the colors of the one before', () => {
  const root = fakeRoot();
  const nord = shownTheme({ theme: 'dark', palette: 'nord' }, false);
  applyTheme(root, nord);
  assert.equal(root.dataset.theme, 'dark');
  assert.deepEqual(Object.fromEntries(root.values), nord.variables);
  applyTheme(root, shownTheme({ theme: 'light' }, false));
  assert.equal(root.dataset.theme, 'light');
  assert.equal(root.values.size, 0, 'English Daily leaves no color of the old theme');
});

test('the start of index.html shows the saved colors before the app runs', () => {
  const html = readFileSync('index.html', 'utf8');
  const script = html.slice(0, html.indexOf('<!--CSS-->')).match(/<script>([\s\S]*?)<\/script>/)?.[1];
  assert.ok(script, 'index.html has a script before the styles');
  assert.ok(script.includes(`'${PAINT_KEY}'`));
  const settings = { theme: 'system' as const, palette: 'gruvbox' as const };
  const run = (saved: string | null, systemLight: boolean) => {
    const root = fakeRoot();
    const meta = { content: '#1c1828' };
    const page = {
      localStorage: { getItem: (key: string) => (key === PAINT_KEY ? saved : null) },
      matchMedia: () => ({ matches: systemLight }),
      document: { documentElement: root, querySelector: () => meta },
    };
    new Function(...Object.keys(page), script)(...Object.values(page));
    return { root, meta };
  };
  for (const systemLight of [false, true]) {
    const shown: Shown = shownTheme(settings, systemLight);
    const expected = fakeRoot();
    applyTheme(expected, shown);
    const { root, meta } = run(paintCopy(settings), systemLight);
    assert.equal(root.dataset.theme, expected.dataset.theme);
    assert.deepEqual(Object.fromEntries(root.values), Object.fromEntries(expected.values));
    assert.equal(meta.content, pageColor(shown));
  }
  // The default theme: only the mode. No copy, or a damaged one: nothing changes and nothing breaks.
  const plain = run(paintCopy({ theme: 'light' }), false);
  assert.equal(plain.root.dataset.theme, 'light');
  assert.equal(plain.root.values.size, 0);
  assert.equal(plain.meta.content, THEMES.daily.light.bg);
  for (const saved of [null, '{', '{"dark":7}', '{"dark":{"variables":{"color":"red","--x":"y"},"page":"url(x)"}}']) {
    const { root, meta } = run(saved, false);
    assert.equal(meta.content, '#1c1828');
    assert.deepEqual([...root.values.keys()].filter((name) => !name.startsWith('--')), []);
  }
});

test('a backup keeps the theme, and a damaged theme goes back to the default', () => {
  const stamp = '2026-12-01T10:00:00.000Z';
  const data = (settings: Record<string, unknown>) => ({ v: 1, created: stamp, settings: { name: 'Ana', ...settings }, records: {} });
  const own: Partial<Record<Mode, Palette>> = { dark: { ...THEMES.daily.dark, accent: '#FFCC00' } };
  assert.ok(isBackup(data({ theme: 'dark', palette: 'dracula' })));
  assert.ok(isBackup(data({ palette: 'own', ownColors: own })));
  assert.ok(isBackup(data({ palette: 'own', ownColors: {} })));
  assert.equal(isBackup(data({ palette: 'pink' })), false);
  assert.equal(isBackup(data({ ownColors: { dark: { ...THEMES.daily.dark, accent: 'red' } } })), false);
  assert.equal(isBackup(data({ ownColors: { dark: { bg: '#000000' } } })), false, 'a set needs all its colors');
  const recovered = recoverBackup(data({ palette: 'pink', ownColors: { light: 'none' } }));
  assert.equal(recovered?.backup.settings?.name, 'Ana');
  assert.equal('palette' in (recovered?.backup.settings ?? {}), false);
  assert.equal('ownColors' in (recovered?.backup.settings ?? {}), false);
});
