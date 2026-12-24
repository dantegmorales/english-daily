// Speech recognition helper (Web Speech API). Chrome 139+ can recognize on the
// device (processLocally); otherwise Chrome's cloud recognition is used.
// The app runs from a file:// page, so Chrome may ask for the microphone each time.

/* eslint-disable @typescript-eslint/no-explicit-any */
import { diffWords, norm, levenshtein } from './text';

type AnyRec = any;

export type AsrMode = 'local' | 'cloud' | 'none';
export type LocalModel = 'available' | 'downloadable' | 'downloading' | 'unavailable' | 'unknown';

export interface AsrResult {
  transcript: string;
  alternatives: string[];
  confidence: number;
}
export interface AsrError {
  error: string; // code
  message: string; // English, user-facing
}

const Ctor = (): AnyRec => (typeof window === 'undefined' ? undefined : (window as AnyRec).SpeechRecognition || (window as AnyRec).webkitSpeechRecognition);

const MESSAGES: Record<string, string> = {
  'not-allowed': 'Chrome cannot use the microphone. Click the lock or camera icon in the address bar. Then allow the microphone.',
  'service-not-allowed': 'Chrome does not allow speech recognition on this page. Use self-check for now.',
  'no-speech': 'I did not hear anything. Move closer to the microphone and try again.',
  network: 'Online recognition needs the internet. Check your connection or download the local voice model.',
  'audio-capture': 'No microphone found. Check that it is connected and selected in System Settings.',
  busy: 'The microphone is already in use. Stop that recording and try again.',
  'language-not-supported': 'This browser cannot recognize English (en-US).',
  aborted: 'Recording stopped.',
  unsupported: 'This browser has no speech recognition. Use self-check.',
};

export const asrMessage = (code: string) => MESSAGES[code] ?? 'Something went wrong with speech recognition. Try again.';

/** Status of the on-device English model (Chrome 139+). */
export async function localModelStatus(lang = 'en-US'): Promise<LocalModel> {
  const C = Ctor();
  if (!C || typeof C.available !== 'function') return 'unavailable';
  try {
    const res = await C.available({ langs: [lang], processLocally: true });
    if (res === 'available' || res === 'downloadable' || res === 'downloading' || res === 'unavailable') return res;
    return 'unknown';
  } catch {
    return 'unavailable';
  }
}

export async function installLocalModel(lang = 'en-US'): Promise<boolean> {
  const C = Ctor();
  if (!C || typeof C.install !== 'function') return false;
  try {
    const ok = await C.install({ langs: [lang], processLocally: true });
    return ok !== false;
  } catch {
    return false;
  }
}

/** 'local' when the on-device model is ready, 'cloud' when only Chrome's server recognition exists, else 'none'. */
export async function asrSupport(lang = 'en-US'): Promise<AsrMode> {
  if (!Ctor()) return 'none';
  return (await localModelStatus(lang)) === 'available' ? 'local' : 'cloud';
}

const START_GUARD_MS = 60_000;

let current: { rec: AnyRec; signal?: AbortSignal; started?: boolean } | null = null;
const activeCancels = new Set<() => void>();

/** Ends the recording and keeps what was said. False when nothing is recording yet: then abort the request instead. */
export function stopListening(signal?: AbortSignal) {
  if (!current?.started || (signal && current.signal !== signal)) return false;
  try {
    current.rec.stop();
    return true;
  } catch {
    return false;
  }
}

/** Aborts any active or starting recognition without scoring it. */
export function cancelListening() {
  for (const cancel of [...activeCancels]) cancel();
}

/** Listens for one utterance. Resolves with the result or with an error (never rejects). */
export function listenOnce({ lang = 'en-US', maxMs = 8000, preferLocal = true, signal }: {
  lang?: string; maxMs?: number; preferLocal?: boolean; signal?: AbortSignal;
} = {}): Promise<AsrResult | AsrError> {
  const C = Ctor();
  if (!C) return Promise.resolve({ error: 'unsupported', message: asrMessage('unsupported') });
  if (signal?.aborted) return Promise.resolve({ error: 'aborted', message: asrMessage('aborted') });
  return new Promise((resolve) => {
    let done = false;
    let rec: AnyRec;
    let guardTimer: ReturnType<typeof setTimeout> | undefined;
    let timer: ReturnType<typeof setTimeout> | undefined;
    let endTimer: ReturnType<typeof setTimeout> | undefined;
    const finish = (v: AsrResult | AsrError) => {
      if (done) return;
      done = true;
      clearTimeout(guardTimer);
      clearTimeout(timer);
      clearTimeout(endTimer);
      activeCancels.delete(cancel);
      signal?.removeEventListener('abort', cancel);
      if (current?.rec === rec) current = null;
      resolve(v);
    };
    function cancel() {
      const active = current?.rec === rec && rec != null;
      finish({ error: 'aborted', message: asrMessage('aborted') });
      if (active) {
        try { rec.abort(); } catch { /* already ended */ }
      }
    }
    const onTimeout = () => {
      if (done) return;
      if (current?.rec !== rec) {
        finish({ error: 'no-speech', message: asrMessage('no-speech') });
        return;
      }
      endTimer = setTimeout(() => {
        if (current?.rec === rec) {
          try { rec.abort(); } catch { /* already ended */ }
        }
        finish({ error: 'no-speech', message: asrMessage('no-speech') });
      }, 1500);
      try { rec.stop(); } catch { finish({ error: 'no-speech', message: asrMessage('no-speech') }); }
    };
    activeCancels.add(cancel);
    signal?.addEventListener('abort', cancel, { once: true });
    // Before permission is granted, keep only a long guard; maxMs starts in onstart.
    guardTimer = setTimeout(onTimeout, START_GUARD_MS);
    try {
      rec = new C();
      rec.lang = lang;
      rec.interimResults = false;
      rec.continuous = false;
      rec.maxAlternatives = 3;
      if (preferLocal && 'processLocally' in rec) {
        // Only ask for local processing when the model is ready; otherwise Chrome would fail.
        localModelStatus(lang).then((st) => {
          if (done) return;
          if (st === 'available') {
            try {
              rec.processLocally = true;
            } catch {
              /* ignore */
            }
          }
          start();
        });
      } else start();
    } catch {
      finish({ error: 'unsupported', message: asrMessage('unsupported') });
      return;
    }
    function start() {
      if (done) return;
      if (current) {
        finish({ error: 'busy', message: asrMessage('busy') });
        return;
      }
      rec.onstart = () => {
        if (done) return;
        if (current?.rec === rec) current!.started = true;
        clearTimeout(guardTimer);
        clearTimeout(timer);
        timer = setTimeout(onTimeout, maxMs);
      };
      rec.onresult = (e: AnyRec) => {
        const res = e.results?.[0];
        if (!res) return finish({ error: 'no-speech', message: asrMessage('no-speech') });
        const alts: string[] = [];
        for (let i = 0; i < res.length; i++) if (res[i]?.transcript) alts.push(String(res[i].transcript).trim());
        finish({ transcript: alts[0] ?? '', alternatives: alts, confidence: Number(res[0]?.confidence ?? 0) });
      };
      rec.onerror = (e: AnyRec) => finish({ error: e?.error ?? 'unknown', message: asrMessage(e?.error ?? 'unknown') });
      rec.onend = () => finish({ error: 'no-speech', message: asrMessage('no-speech') });
      try {
        current = { rec, signal };
        rec.start();
      } catch {
        finish({ error: 'unknown', message: asrMessage('unknown') });
      }
    }
  });
}

export const isAsrError = (r: AsrResult | AsrError): r is AsrError => 'error' in r;

/* ---------- Scoring ---------- */

export interface SpeechScore {
  score: number; // 0–1
  heard: string;
  words: { w: string; ok: boolean }[];
}

export interface ScoreOptions {
  heardAs?: string[];
  contrast?: string;
}

const cleanSpeech = (s: string) => norm(s).replace(/[^a-z0-9' ]/g, ' ').replace(/\s+/g, ' ').trim();
const compactSpeech = (s: string) => norm(s).replace(/[^a-z0-9]/g, '');

/**
 * Compares what Chrome heard with the target. Single words: any alternative that
 * matches (or is one letter away for words longer than 4, unless it is the contrast
 * word of a pair) or matches a known homophone counts as clear. When the best guess
 * is the contrast word itself, the other guesses do not count.
 */
export function scoreSpeech(target: string, alternatives: string[], opts: ScoreOptions = {}): SpeechScore {
  const alts = alternatives.filter(Boolean);
  const heard = alts[0] ?? '';
  const words = target.trim().split(/\s+/);
  if (words.length === 1) {
    const t = norm(target).replace(/[^a-z0-9' ]/g, '');
    const contrast = opts.contrast ? cleanSpeech(opts.contrast) : '';
    const contrastCompact = opts.contrast ? compactSpeech(opts.contrast) : '';
    const cleanedAlts = alts.map(cleanSpeech).filter(Boolean);
    const tokens = cleanedAlts.flatMap((a) => a.split(/\s+/)).filter(Boolean);
    const joined = alts.map(compactSpeech);
    const aliases = (opts.heardAs ?? [])
      .map((h) => ({ phrase: cleanSpeech(h), compact: compactSpeech(h) }))
      .filter((h) => h.phrase && (!contrast || (h.phrase !== contrast && h.compact !== contrastCompact)));
    const ok = !(contrast && cleanedAlts[0] === contrast) && (
      tokens.some((x) => x === t || (t.length > 4 && x !== contrast && levenshtein(x, t) <= 1)) ||
      joined.includes(compactSpeech(target)) ||
      aliases.some((h) => cleanedAlts.some((a) => ` ${a} `.includes(` ${h.phrase} `)) || joined.includes(h.compact)));
    return { score: ok ? 1 : 0, heard, words: [{ w: target, ok }] };
  }
  let best = { words: words.map((w) => ({ w, ok: false })), accuracy: 0 };
  for (const a of alts) {
    const d = diffWords(target, a);
    if (d.accuracy > best.accuracy) best = d;
  }
  return { score: best.accuracy, heard, words: best.words };
}

export function verdict(score: number): { label: string; tone: 'ok' | 'mid' | 'no' } {
  if (score >= 0.9) return { label: 'Clear', tone: 'ok' };
  if (score >= 0.6) return { label: 'Almost — try the marked words', tone: 'mid' };
  return { label: 'Try again slower', tone: 'no' };
}
