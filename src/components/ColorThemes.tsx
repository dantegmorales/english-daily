import { useEffect, useMemo, useRef, useState } from 'react';
import { setState, useStore } from '../lib/storage';
import { isLight, ownPalette, THEME_IDS, THEMES, themeVariables, type Mode, type Palette, type PresetId, type ThemeId } from '../lib/themes';
import { previewTheme } from '../lib/showTheme';

const MAIN: [keyof Palette, string][] = [['bg', 'Page'], ['surface', 'Cards'], ['ink', 'Text'], ['accent', 'Buttons and links']];
const MORE: [keyof Palette, string][] = [
  ['blue', 'Reading blocks'], ['purple', 'Word and grammar blocks'], ['green', 'Correct answers'],
  ['orange', 'Speaking and writing blocks'], ['yellow', 'Main button of Today'], ['red', 'Mistakes'],
];

/** A small picture of a theme: the page, a card with text, a button and three block colors. */
function Preview({ colors }: { colors: Record<string, string> }) {
  return (
    <span className="theme-preview" aria-hidden="true" style={{ background: colors['--bg-0'] }}>
      <span className="theme-preview-card" style={{ background: colors['--surface'], borderColor: colors['--glass-border'] }}>
        <b style={{ color: colors['--ink'] }}>Aa</b>
        <i style={{ background: colors['--ink-3'] }} />
        <span className="theme-preview-row">
          <em style={{ background: colors['--lamp'], color: colors['--lamp-ink'] }}>Start</em>
          {['--input', '--fluency', '--output'].map((name) => <u key={name} style={{ background: colors[name] }} />)}
        </span>
      </span>
    </span>
  );
}

function useSystemLight() {
  const [light, setLight] = useState(() => window.matchMedia('(prefers-color-scheme: light)').matches);
  useEffect(() => {
    const mq = window.matchMedia('(prefers-color-scheme: light)');
    const update = () => setLight(mq.matches);
    mq.addEventListener('change', update);
    return () => mq.removeEventListener('change', update);
  }, []);
  return light;
}

/** Settings: the list of color themes, and the learner's own colors. `onSaved` runs after each saved change. */
export function ColorThemes({ onSaved }: { onSaved: () => void }) {
  const theme = useStore((s) => s.settings.theme);
  const palette = useStore((s) => s.settings.palette) ?? 'daily';
  const ownColors = useStore((s) => s.settings.ownColors);
  const systemLight = useSystemLight();
  const mode: Mode = theme === 'system' ? (systemLight ? 'light' : 'dark') : theme;
  const saved = ownPalette({ theme, ownColors }, mode);

  // While the learner moves a color, the page changes at once, and the app saves a moment later.
  // A color field sends many changes in a second, and each save writes all the progress.
  const [draft, setDraft] = useState<{ mode: Mode; palette: Palette } | null>(null);
  const own = draft?.mode === mode ? draft.palette : saved;
  const pending = useRef<() => void>(undefined);
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);
  const flush = () => {
    clearTimeout(timer.current);
    pending.current?.();
    pending.current = undefined;
  };
  useEffect(() => flush, []);

  const save = (change: { palette?: ThemeId; ownColors?: Partial<Record<Mode, Palette>> }) => {
    if (setState((s) => ({ ...s, settings: { ...s.settings, ...change } }))) onSaved();
  };
  const choose = (id: ThemeId) => {
    flush();
    save({ palette: id });
  };
  const edit = (next: Palette) => {
    setDraft({ mode, palette: next });
    previewTheme({ theme, palette: 'own', ownColors: { ...ownColors, [mode]: next } });
    clearTimeout(timer.current);
    pending.current = () => {
      // Another tab can have saved the colors of the other mode since this screen was drawn: change only this mode.
      if (setState((s) => ({ ...s, settings: { ...s.settings, palette: 'own', ownColors: { ...s.settings.ownColors, [mode]: next } } }))) onSaved();
      setDraft(null);
    };
    timer.current = setTimeout(flush, 350);
  };

  const previews = useMemo(
    () => THEME_IDS.map((id) => ({ id, name: THEMES[id].name, colors: themeVariables(THEMES[id][mode], THEMES[id].hero) })),
    [mode],
  );
  const ownShown = useMemo(() => themeVariables(own), [own]);
  // The app changes a color when a text is hard to read on it. Say so, or the learner sees another color than the chosen one.
  const corrected = MAIN.filter(([key]) => key !== 'accent')
    .some(([key]) => ownShown[{ bg: '--bg-0', surface: '--surface', ink: '--ink' }[key as 'bg' | 'surface' | 'ink']] !== own[key].toLowerCase());
  const otherMode = isLight(own.bg) ? 'dark' : 'light';

  const field = ([key, label]: [keyof Palette, string]) => (
    <label key={key} className="theme-color">
      <input type="color" value={own[key]} onChange={(e) => edit({ ...own, [key]: e.target.value })} />
      <span>{label}<span className="num small faint">{own[key].toUpperCase()}</span></span>
    </label>
  );

  return (
    <div className="stack">
      <div>
        <span>Colors</span>
        <span className="help" style={{ display: 'block' }}>Each theme has dark colors and light colors. The Theme buttons above choose between them.</span>
      </div>
      <div className="theme-grid">
        {previews.map(({ id, name, colors }) => (
          <button key={id} className="theme-choice" aria-pressed={palette === id} onClick={() => choose(id)}>
            <Preview colors={colors} />
            <span>{name}</span>
          </button>
        ))}
        <button className="theme-choice" aria-pressed={palette === 'own'} onClick={() => choose('own')}>
          <Preview colors={ownShown} />
          <span>Your colors</span>
        </button>
      </div>
      {palette === 'own' && (
        <div className="inset stack">
          <p className="help">
            These are your colors for the {mode} theme. Choose {mode === 'dark' ? 'Light' : 'Dark'} above to change your other colors.
          </p>
          <div className="theme-colors">{MAIN.map(field)}</div>
          <details>
            <summary>More colors</summary>
            <div className="theme-colors" style={{ marginTop: 12 }}>{MORE.map(field)}</div>
          </details>
          {corrected && <p className="small muted" role="status">Some of these colors are hard to read together, so the app changed them a little.</p>}
          {isLight(own.bg) !== (mode === 'light') && (
            <p className="small muted">Your page color is {isLight(own.bg) ? 'light' : 'dark'}, so these colors make a {isLight(own.bg) ? 'light' : 'dark'} theme. Choose a {otherMode} page color for a {otherMode} theme.</p>
          )}
          <div className="row">
            <label className="row" style={{ gap: 8 }}>
              <span className="small muted">Start from</span>
              <select
                value=""
                onChange={(e) => e.target.value && edit(THEMES[e.target.value as PresetId][mode])}
                style={{ width: 190 }}
                aria-label="Copy the colors of a theme"
              >
                <option value="">Choose a theme</option>
                {THEME_IDS.map((id) => <option key={id} value={id}>{THEMES[id].name}</option>)}
              </select>
            </label>
          </div>
        </div>
      )}
    </div>
  );
}
