// Browser text-to-speech and feedback tones.
import { getState } from './storage';
import { blockLayout, partOf } from './layouts';
import { splitSentences } from './text';
import { NEURAL_RATE, NEURAL_VOICE, neuralAvailable, neuralClip } from './neuralVoice';

export const LOCAL_VOICE = 'local-only';

export function loadVoices(): Promise<SpeechSynthesisVoice[]> {
  if (!('speechSynthesis' in window)) return Promise.resolve([]);
  const list = speechSynthesis.getVoices();
  if (list.length) return Promise.resolve(list);
  return new Promise((resolve) => {
    const done = () => {
      clearTimeout(timeout);
      speechSynthesis.removeEventListener('voiceschanged', done);
      resolve(speechSynthesis.getVoices());
    };
    const timeout = setTimeout(done, 1500);
    speechSynthesis.addEventListener('voiceschanged', done);
  });
}

export const englishVoices = (voices: SpeechSynthesisVoice[]) => voices.filter((v) => /^en(?:-|$)/i.test(v.lang));
const isUS = (voice: SpeechSynthesisVoice) => voice.lang.toLowerCase() === 'en-us';
const isGoogle = (voice: SpeechSynthesisVoice) => /\bgoogle\b/i.test(voice.name);
const isEnhanced = (voice: SpeechSynthesisVoice) => /premium|enhanced|natural|neural|siri/i.test(`${voice.name} ${voice.voiceURI}`);

export function selectEnglishVoice(voices: SpeechSynthesisVoice[], selected = '', localOnly = false): SpeechSynthesisVoice | undefined {
  const local = localOnly || selected === LOCAL_VOICE;
  const en = englishVoices(voices).filter((v) => !local || v.localService);
  return (
    en.find((v) => v.voiceURI === selected) ??
    en.find((v) => isUS(v) && isGoogle(v)) ??
    en.find((v) => isUS(v) && isEnhanced(v)) ??
    en.find(isGoogle) ??
    en.find((v) => isUS(v) && /samantha|ava|allison|susan|tom/i.test(v.name)) ??
    en.find((v) => isUS(v) && v.localService) ??
    en.find(isUS) ??
    en.find((v) => v.localService && isEnhanced(v)) ??
    en.find((v) => v.localService) ??
    en[0]
  );
}

export function prefersNeural(voices: SpeechSynthesisVoice[], selected: string) {
  if (!neuralAvailable() || selected === LOCAL_VOICE) return false;
  if (selected === NEURAL_VOICE) return true;
  if (voices.some((voice) => voice.voiceURI === selected)) return false;
  const automatic = selectEnglishVoice(voices);
  return !automatic || (!isGoogle(automatic) && !isEnhanced(automatic));
}

const preparationListeners = new Set<() => void>();
let preparingVoice = false;
export const isPreparingVoice = () => preparingVoice;
export function subscribeVoicePreparation(listener: () => void) {
  preparationListeners.add(listener);
  return () => { preparationListeners.delete(listener); };
}
function setPreparingVoice(preparing: boolean) {
  if (preparing === preparingVoice) return;
  preparingVoice = preparing;
  preparationListeners.forEach((listener) => listener());
}

let finishSpeech: (() => void) | undefined;
let voiceAudio: AudioBufferSourceNode | undefined;

export function stopSpeaking() {
  if (!('speechSynthesis' in window)) return;
  const previous = finishSpeech;
  finishSpeech = undefined;
  if (voiceAudio) {
    voiceAudio.onended = null;
    voiceAudio.stop();
    voiceAudio = undefined;
  }
  setPreparingVoice(false);
  speechSynthesis.cancel();
  previous?.();
}

/**
 * Speaks text sentence by sentence (Chrome cuts long utterances).
 * onIndex reports which chunk is being read; onEnd fires once at the end.
 */
export function speak(
  text: string | string[],
  opts: { rate?: number; onIndex?: (i: number) => void; onEnd?: () => void; onError?: () => void; onPending?: () => void } = {},
) {
  if (!('speechSynthesis' in window)) {
    opts.onError?.();
    opts.onEnd?.();
    return;
  }
  stopSpeaking();
  const chunks = (Array.isArray(text) ? text : [text]).flatMap((t, i) => splitSentences(t).map((s) => ({ s, i })));
  const { voiceURI, rate } = getState().settings;
  const playbackRate = opts.rate ?? rate;
  const voices = speechSynthesis.getVoices();
  const local = selectEnglishVoice(voices, voiceURI, true);
  let voice = navigator.onLine === false ? local : selectEnglishVoice(voices, voiceURI);
  const end = () => {
    if (finishSpeech === end) finishSpeech = undefined;
    setPreparingVoice(false);
    opts.onEnd?.();
  };
  finishSpeech = end;

  const speakWithBrowser = (index: number) => {
    const chunk = chunks[index];
    if (!chunk) return end();
    if (voiceURI === LOCAL_VOICE && !voice) {
      opts.onError?.();
      return end();
    }
    const u = new SpeechSynthesisUtterance(chunk.s);
    if (voice) u.voice = voice;
    u.lang = voice?.lang ?? 'en-US';
    u.rate = playbackRate;
    u.onstart = () => {
      if (finishSpeech === end) opts.onIndex?.(chunk.i);
    };
    u.onend = () => {
      if (finishSpeech === end) speakWithBrowser(index + 1);
    };
    u.onerror = () => {
      if (finishSpeech !== end) return;
      if (voice && !voice.localService && local) {
        voice = local;
        speakWithBrowser(index);
        return;
      }
      opts.onError?.();
      end();
    };
    speechSynthesis.speak(u);
  };
  if (!chunks.length || !prefersNeural(voices, voiceURI)) {
    speakWithBrowser(0);
    return;
  }

  opts.onPending?.();
  setPreparingVoice(true);
  const play = async (index: number, audio: AudioContext) => {
    const chunk = chunks[index];
    if (!chunk) return end();
    try {
      const samples = await neuralClip(chunk.s);
      if (finishSpeech !== end) return;
      const buffer = audio.createBuffer(1, samples.length, NEURAL_RATE);
      buffer.copyToChannel(samples, 0);
      const node = audio.createBufferSource();
      node.buffer = buffer;
      node.playbackRate.value = playbackRate;
      node.connect(audio.destination);
      node.onended = () => {
        if (finishSpeech !== end) return;
        voiceAudio = undefined;
        void play(index + 1, audio);
      };
      node.start();
      voiceAudio = node;
      setPreparingVoice(false);
      opts.onIndex?.(chunk.i);
      const upcoming = chunks[index + 1];
      if (upcoming) void neuralClip(upcoming.s).catch(() => {});
    } catch {
      if (finishSpeech !== end) return;
      setPreparingVoice(false);
      voice = local ?? voice;
      speakWithBrowser(index);
    }
  };
  try {
    const audio = getAudioContext();
    void audio.resume().then(() => {
      if (finishSpeech === end) return play(0, audio);
    }, () => {
      if (finishSpeech !== end) return;
      setPreparingVoice(false);
      speakWithBrowser(0);
    });
  } catch {
    setPreparingVoice(false);
    speakWithBrowser(0);
  }
}

let ctx: AudioContext | null = null;
const getAudioContext = () => (ctx ??= new AudioContext());

const tones = {
  end: { notes: [660, 880], spacing: 0.18, tail: 0.6, volume: 0.18 },
  soft: { notes: [520], spacing: 0.18, tail: 0.6, volume: 0.18 },
  start: { notes: [392, 587, 784], spacing: 0.075, tail: 0.22, volume: 0.075 },
  select: { notes: [440], spacing: 0, tail: 0.105, volume: 0.042 },
  advance: { notes: [392, 493.88], spacing: 0.045, tail: 0.105, volume: 0.05 },
  correct: { notes: [587.33, 880], spacing: 0.072, tail: 0.19, volume: 0.072 },
  close: { notes: [523.25], spacing: 0, tail: 0.15, volume: 0.055 },
  retry: { notes: [440, 349.23], spacing: 0.075, tail: 0.17, volume: 0.055 },
  saved: { notes: [523.25, 659.25], spacing: 0.085, tail: 0.23, volume: 0.068 },
  complete: { notes: [392, 523.25, 659.25, 784], spacing: 0.105, tail: 0.34, volume: 0.08 },
} as const;

/** True while a Part 1 · Desk block is open: you may be at work without headphones. */
function atDesk() {
  const active = getState().active;
  const block = active ? blockLayout(active.n)[active.step] : undefined;
  return !!block && partOf(block[0]) === 'desk';
}

// Open quiet zones. The Breaks screen holds one while it is open: you may be at work there too.
let quietZones = 0;

/**
 * Opens a quiet zone: with the quiet setting on, no chime plays until you call the returned function.
 * Zones are counted and each one closes only once, so React can run an effect twice (StrictMode).
 */
export function enterQuietZone(): () => void {
  quietZones++;
  let open = true;
  return () => {
    if (!open) return;
    open = false;
    quietZones--;
  };
}

export function chime(kind: keyof typeof tones = 'end') {
  const { settings } = getState();
  if (!settings.sounds || (settings.quietDesk !== false && (atDesk() || quietZones > 0))) return;
  try {
    const audio = getAudioContext();
    const { notes, spacing, tail, volume } = tones[kind];
    const play = () => notes.forEach((frequency, i) => {
      const oscillator = audio.createOscillator();
      const gain = audio.createGain();
      const time = audio.currentTime + i * spacing;
      oscillator.type = 'sine';
      oscillator.frequency.value = frequency;
      gain.gain.setValueAtTime(0.0001, time);
      gain.gain.exponentialRampToValueAtTime(volume, time + 0.02);
      gain.gain.exponentialRampToValueAtTime(0.0001, time + tail);
      oscillator.connect(gain).connect(audio.destination);
      oscillator.start(time);
      oscillator.stop(time + tail + 0.05);
    });
    if (audio.state === 'suspended') void audio.resume().then(play).catch(() => {});
    else play();
  } catch {
    /* audio not available */
  }
}
