import { useEffect, useRef, useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { ease, dur } from '../lib/motion';
import { setState, useStore, exportBackup, importBackup, previousBackup, resetAll, type Settings as SettingsT } from '../lib/storage';
import { downloadText } from '../lib/clipboard';
import { englishVoices, selectEnglishVoice, prefersNeural, LOCAL_VOICE, speak, chime } from '../lib/speech';
import { NEURAL_VOICE } from '../lib/neuralVoice';
import { Icon, toast } from '../components/ui';
import { exportReminder, firstSessionDate, untilDate, formatTime } from '../lib/ics';

export function Settings() {
  const settings = useStore((s) => s.settings);
  const lastBackup = useStore((s) => s.lastBackup);
  const reminderExported = useStore((s) => s.reminderExported);
  const [voices, setVoices] = useState<SpeechSynthesisVoice[]>([]);
  const [restoreError, setRestoreError] = useState<string | null>(null);
  const [restoring, setRestoring] = useState(false);
  const [hasPrevious, setHasPrevious] = useState(() => previousBackup() !== null);

  useEffect(() => {
    if (!('speechSynthesis' in window)) return;
    const refresh = () => setVoices(englishVoices(speechSynthesis.getVoices()));
    speechSynthesis.addEventListener('voiceschanged', refresh);
    refresh();
    return () => speechSynthesis.removeEventListener('voiceschanged', refresh);
  }, []);
  const currentVoice = selectEnglishVoice(voices, settings.voiceURI, navigator.onLine === false);
  const neural = prefersNeural(voices, settings.voiceURI);

  // A quiet "Saved" confirmation that fades in after a change and fades out by itself.
  const [saved, setSaved] = useState(false);
  const savedTimer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  useEffect(() => () => clearTimeout(savedTimer.current), []);
  const flashSaved = () => {
    setSaved(true);
    clearTimeout(savedTimer.current);
    savedTimer.current = setTimeout(() => setSaved(false), 1400);
  };
  const set = <K extends keyof SettingsT>(k: K, v: SettingsT[K]) => {
    setState((s) => ({ ...s, settings: { ...s.settings, [k]: v } }));
    flashSaved();
  };

  return (
    <div className="stack-lg">
      <div className="page-head">
        <div className="spread">
          <h1>Settings</h1>
          <AnimatePresence>
            {saved && (
              <motion.span
                key="saved"
                className="badge"
                role="status"
                initial={{ opacity: 0, y: 4 }}
                animate={{ opacity: 1, y: 0, transition: { duration: dur.base, ease } }}
                exit={{ opacity: 0, transition: { duration: dur.slow, ease } }}
                style={{ color: 'var(--good)' }}
              >
                <Icon name="check" /> Saved
              </motion.span>
            )}
          </AnimatePresence>
        </div>
        <p className="help">Your name, habit plan, look, voice and backups.</p>
      </div>

      <div className="panel stack">
        <h2>You</h2>
        <label className="field">
          <span>Name</span>
          <input type="text" value={settings.name} onChange={(e) => set('name', e.target.value)} />
        </label>
        <label className="field">
          <span>Your when–then plan</span>
          <input type="text" value={settings.intention} onChange={(e) => set('intention', e.target.value)} />
        </label>
        <p className="help">Link practice to something you already do every day: “When I finish dinner, I open English Daily.”</p>
      </div>

      <div className="panel stack">
        <h2>Daily reminder</h2>
        <p className="help">
          Download the .ics file and double-click it. Calendar opens. Choose a calendar. You get an event with an alert, Monday to Saturday, at this time. Sundays are not included. If you change the time, download the file again and delete the old event.
        </p>
        <div className="row" style={{ alignItems: 'flex-end' }}>
          <label className="field">
            <span>Time</span>
            <input
              type="time"
              value={settings.reminderTime}
              onChange={(e) => e.target.value && set('reminderTime', e.target.value)}
              style={{
                width: 150,
                font: 'inherit',
                color: 'var(--ink)',
                background: 'var(--surface-2)',
                border: '1px solid var(--hairline)',
                borderRadius: 10,
                padding: '9px 12px',
              }}
            />
          </label>
          <label className="field">
            <span>Alert</span>
            <select value={settings.reminderAlarm} onChange={(e) => set('reminderAlarm', Number(e.target.value))} style={{ width: 190 }}>
              {[0, 5, 10, 15].map((m) => (
                <option key={m} value={m}>
                  {m === 0 ? 'At the start' : `${m} minutes before`}
                </option>
              ))}
            </select>
          </label>
        </div>
        <p className="small muted">{reminderPreview(settings.reminderTime, settings.reminderAlarm)}</p>
        <div className="row">
          <button
            className="btn primary"
            onClick={() => {
              exportReminder(settings);
              setState((s) => ({ ...s, reminderExported: new Date().toISOString() }));
              toast('Downloaded. Double-click the file to add it to Calendar');
            }}
          >
            <Icon name="calendar" /> Add to Calendar
          </button>
          {reminderExported && <span className="small faint">Last downloaded: {new Date(reminderExported).toLocaleDateString()}</span>}
        </div>
      </div>

      <div className="panel stack">
        <h2>Appearance and help</h2>
        <div className="spread">
          <span>Theme</span>
          <div className="seg">
            {(['system', 'dark', 'light'] as const).map((t) => (
              <button key={t} aria-pressed={settings.theme === t} onClick={() => set('theme', t)}>
                {t === 'system' ? 'System' : t === 'dark' ? 'Dark' : 'Light'}
              </button>
            ))}
          </div>
        </div>
        <label className="spread" style={{ cursor: 'pointer' }}>
          <span>
            Spanish translations
            <span className="help" style={{ display: 'block' }}>Show the Spanish meaning of new words and phrases. Off by default.</span>
          </span>
          <input type="checkbox" checked={settings.showTranslations} onChange={(e) => set('showTranslations', e.target.checked)} />
        </label>
        <div className="spread">
          <label className="row" style={{ cursor: 'pointer' }}>
            <input type="checkbox" checked={settings.sounds} onChange={(e) => set('sounds', e.target.checked)} />
            <span>Timer and exercise sounds</span>
          </label>
          <button className="btn sm" onClick={() => chime('end')} disabled={!settings.sounds}>
            Test sound
          </button>
        </div>
        <label className="row" style={{ cursor: 'pointer' }}>
          <input type="checkbox" checked={settings.quietDesk} disabled={!settings.sounds} onChange={(e) => set('quietDesk', e.target.checked)} />
          <span>
            Quiet Part 1 · Desk
            <span className="help" style={{ display: 'block' }}>No sounds while you do Part 1 at work. Part 2 still has sounds.</span>
          </span>
        </label>
      </div>

      <div className="panel stack">
        <h2>Voice</h2>
        <p className="help">In Auto mode, the app uses Google US English if Chrome has it. If not, it uses Bella (a neural voice). Bella downloads its model the first time and makes the audio on your computer. If the download fails, the app uses a system voice.</p>
        <label className="field">
          <span>English voice</span>
          <select value={settings.voiceURI} onChange={(e) => set('voiceURI', e.target.value)}>
            <option value="">Automatic (recommended)</option>
            <option value={NEURAL_VOICE}>Bella (neural, US English)</option>
            <option value={LOCAL_VOICE}>System voice (offline only)</option>
            {settings.voiceURI && settings.voiceURI !== LOCAL_VOICE && settings.voiceURI !== NEURAL_VOICE && !voices.some((v) => v.voiceURI === settings.voiceURI) && (
              <option value={settings.voiceURI}>Previously selected (unavailable)</option>
            )}
            {voices.map((v) => (
              <option key={v.voiceURI} value={v.voiceURI}>
                {v.name} ({v.lang}, {v.localService ? 'on-device' : 'online'})
              </option>
            ))}
          </select>
        </label>
        <p className="small muted">
          {neural ? 'Preferred voice: Bella · US English' : currentVoice ? `Playback voice: ${currentVoice.name} · ${currentVoice.localService ? 'on-device' : 'online'}` : 'Waiting for an available English voice.'}
        </p>
        <div className="spread">
          <label className="row grow">
            <span className="small muted">Speed</span>
            <input
              type="range"
              min={0.7}
              max={1.2}
              step={0.05}
              value={settings.rate}
              onChange={(e) => set('rate', Number(e.target.value))}
              style={{ flex: 1 }}
              aria-label="Speech rate"
            />
            <span className="num small">{settings.rate.toFixed(2)}×</span>
          </label>
          <button className="btn sm" onClick={() => speak('The server listens on port three thousand, and the tests run before every merge.', {
            onError: () => toast('Voice unavailable. Try another English voice.'),
          })}>
            <Icon name="speaker" /> Test voice
          </button>
        </div>
      </div>

      <div className="panel stack">
        <h2>Backup</h2>
        <p className="help">
          Your data is saved in this browser (Chrome) on this Mac. If you clear your browsing data, you lose it. Download a backup every Saturday.
        </p>
        <div className="row">
          <button
            className="btn"
            onClick={() => {
              exportBackup();
              toast('Backup downloaded');
            }}
          >
            <Icon name="download" /> Download backup
          </button>
          <span className="small faint">{lastBackup ? `Last backup: ${new Date(lastBackup).toLocaleString()}` : 'No backup yet'}</span>
        </div>
        <div className="row">
          <label className="btn" style={{ cursor: 'pointer' }}>
            <Icon name="upload" /> {restoring ? 'Restoring…' : 'Restore from backup'}
            <input
              type="file"
              accept="application/json,.json"
              disabled={restoring}
              style={{ display: 'none' }}
              onChange={async (e) => {
                const f = e.target.files?.[0];
                e.target.value = '';
                if (!f) return;
                setRestoring(true);
                setRestoreError(null);
                const err = await importBackup(f);
                setRestoring(false);
                setHasPrevious(previousBackup() !== null);
                setRestoreError(err);
                if (!err) toast('Backup restored');
              }}
            />
          </label>
          {hasPrevious && (
            <button className="btn" onClick={() => {
              const previous = previousBackup();
              if (previous) downloadText('english-daily-before-restore.json', previous, 'application/json');
            }}>
              <Icon name="download" /> Download data from before restore
            </button>
          )}
          {restoreError && <span role="alert" className="small" style={{ color: 'var(--bad)' }}>{restoreError}</span>}
        </div>
      </div>

      <div className="panel stack">
        <h2>Reset</h2>
        <p className="help">This deletes all your progress, cards and notes. Download a backup first.</p>
        <div className="row">
          <button
            className="btn bad"
            onClick={() => {
              if (!confirm('Reset all progress? This deletes your sessions, cards and notes.')) return;
              if (!confirm('Are you sure? This cannot be undone.')) return;
              const reset = resetAll();
              setHasPrevious(previousBackup() !== null);
              toast(reset ? 'Progress reset' : 'Could not completely reset progress. Check browser storage and try again.');
            }}
          >
            Reset all progress
          </button>
        </div>
      </div>
    </div>
  );
}

function reminderPreview(time: string, alarm: number) {
  const until = untilDate(firstSessionDate(time)).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
  const alert = alarm === 0 ? 'alert at the start' : `alert ${alarm} minutes before`;
  return `Monday to Saturday at ${formatTime(time)}, ${alert}, until ${until}.`;
}
