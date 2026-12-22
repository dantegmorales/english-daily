import { useEffect, useRef, useState, type CSSProperties } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { ease, dur } from '../lib/motion';
import { setState, useStore, useUnreadable, exportBackup, importBackup, previousBackup, resetAll, type Settings as SettingsT } from '../lib/storage';
import { clearBreakDraft } from '../lib/breakDraft';
import { ABOUT_MAX } from '../lib/backup';
import { DEFAULT_ABOUT } from '../lib/prompts';
import { downloadText } from '../lib/clipboard';
import { englishVoices, selectEnglishVoice, prefersNeural, LOCAL_VOICE, speak, chime } from '../lib/speech';
import { NEURAL_VOICE } from '../lib/neuralVoice';
import { ask, Icon, toast } from '../components/ui';
import { RecoveryNotice } from '../components/RecoveryNotice';
import { ColorThemes } from '../components/ColorThemes';
import { exportReminder, firstSessionDate, untilDate, formatTime, reminderTimes, reminderSummary, type ReminderTimes } from '../lib/ics';
import { PART_LABEL } from '../lib/plan';

// The two time fields of the reminder look the same.
const timeField: CSSProperties = {
  width: 150,
  font: 'inherit',
  color: 'var(--ink)',
  background: 'var(--surface-2)',
  border: '1px solid var(--hairline)',
  borderRadius: 10,
  padding: '9px 12px',
};

export function Settings() {
  const settings = useStore((s) => s.settings);
  const reminder = reminderTimes(settings);
  // Where Part 2 goes when the learner gives up the time that they chose.
  const afterDesk = reminderTimes({ reminderTime: settings.reminderTime }).call;
  const lastBackup = useStore((s) => s.lastBackup);
  const reminderExported = useStore((s) => s.reminderExported);
  const unreadable = useUnreadable();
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
    if (setState((s) => ({ ...s, settings: { ...s.settings, [k]: v } }))) flashSaved();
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
          <span>About you</span>
          <textarea
            value={settings.about ?? DEFAULT_ABOUT}
            placeholder={DEFAULT_ABOUT}
            maxLength={ABOUT_MAX}
            onChange={(e) => set('about', e.target.value.slice(0, ABOUT_MAX))}
          />
        </label>
        <p className="help">
          The app uses this text in the speaking and interview prompts, and in the instructions and the profile of your ChatGPT project. If you change it, update the project too: see ChatGPT coach. Write your first language, your level and your job (up to {ABOUT_MAX} characters). If you leave it empty, the app uses the example text in the field.
        </p>
        <label className="field">
          <span>Your when–then plan</span>
          <input type="text" value={settings.intention} onChange={(e) => set('intention', e.target.value)} />
        </label>
        <p className="help">Link practice to something you already do every day: “When I finish dinner, I open English Daily.”</p>
      </div>

      <div className="panel stack">
        <h2>Daily reminder</h2>
        <p className="help">
          Download the .ics file and double-click it. Calendar opens. Choose a calendar. You get two events for each study day, each with an alert: one for Part 1 and one for Part 2. Part 1 is quiet, so you can do it at work. Part 2 is a voice call, so choose a time when you can talk. If Calendar already has English Daily events, delete them before you add a new file. If you change a time, download the file again.
        </p>
        <div className="row" style={{ alignItems: 'flex-end' }}>
          <label className="field">
            <span>{PART_LABEL.desk}</span>
            <input
              type="time"
              value={settings.reminderTime}
              onChange={(e) => e.target.value && set('reminderTime', e.target.value)}
              style={timeField}
            />
          </label>
          <label className="field">
            <span>{PART_LABEL.call}</span>
            <input
              type="time"
              value={reminder.call}
              onChange={(e) => e.target.value && set('callReminderTime', e.target.value)}
              style={timeField}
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
        {reminder.custom ? (
          <button className="btn sm" onClick={() => set('callReminderTime', undefined)}>
            Use the time right after Part 1 ({formatTime(afterDesk)})
          </button>
        ) : (
          <p className="small muted">Part 2 starts right after Part 1. You can choose another time for the call.</p>
        )}
        <p className="small muted">{reminderPreview(reminder, settings.reminderAlarm)}</p>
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
        <ColorThemes onSaved={flashSaved} />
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
            Quiet Part 1 · Desk and breaks
            <span className="help" style={{ display: 'block' }}>No sounds while you do Part 1 or a break at work. Part 2 still has sounds.</span>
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
                if (!err) {
                  // A break that waits in this tab was built from the old data.
                  clearBreakDraft();
                  toast('Backup restored');
                }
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
        <RecoveryNotice inline />
      </div>

      <div className="panel stack">
        <h2>Reset</h2>
        <p className="help">This deletes all your progress, cards and notes. Download a backup first.</p>
        <div className="row">
          <button
            className="btn bad"
            onClick={async () => {
              const unread = unreadable.length ? ' It also deletes the data that the app could not read.' : '';
              if (!(await ask(`Reset all progress? This deletes your sessions, cards and notes.${unread}`))) return;
              if (!(await ask('Are you sure? This cannot be undone.'))) return;
              const reset = resetAll();
              clearBreakDraft();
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

/** What the file will hold, in words: the two times, the days, the alert and the last study day. */
function reminderPreview(times: ReminderTimes, alarm: number) {
  const last = untilDate(firstSessionDate(times.desk)).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
  const days = times.callNextDay ? '' : ' Sundays are not included.';
  const alert = alarm === 0 ? 'at the start' : `${alarm} minutes before`;
  return `${reminderSummary(times)}.${days} Each event has an alert ${alert}. The last study day is ${last}.`;
}
