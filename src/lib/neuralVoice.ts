import narrationWorker from './neural-narration.worker';

export const NEURAL_VOICE = 'kitten-bella';
export const NEURAL_RATE = 24000;

let worker: Worker | undefined;
let workerUrl: string | undefined;
let nextId = 0;
let retryAt = 0;
let ready = false;
const clips = new Map<string, Promise<Float32Array<ArrayBuffer>>>();
const pending = new Map<number, {
  resolve: (samples: Float32Array<ArrayBuffer>) => void;
  reject: (error: Error) => void;
  timer: ReturnType<typeof setTimeout>;
}>();

export const neuralAvailable = () => Date.now() >= retryAt && (ready || navigator.onLine !== false);

function resetWorker() {
  worker?.terminate();
  if (workerUrl) URL.revokeObjectURL(workerUrl);
  worker = workerUrl = undefined;
  retryAt = Date.now() + 60_000;
  ready = false;
  for (const request of pending.values()) {
    clearTimeout(request.timer);
    request.reject(new Error('Neural voice unavailable'));
  }
  pending.clear();
}

function getWorker() {
  if (worker) return worker;
  workerUrl = URL.createObjectURL(new Blob([narrationWorker], { type: 'text/javascript' }));
  worker = new Worker(workerUrl);
  worker.onerror = resetWorker;
  worker.onmessage = ({ data }: MessageEvent<{ id: number; samples?: Float32Array<ArrayBuffer> }>) => {
    const request = pending.get(data.id);
    if (!request) return;
    if (!data.samples) {
      resetWorker();
      return;
    }
    ready = true;
    clearTimeout(request.timer);
    pending.delete(data.id);
    request.resolve(data.samples);
  };
  return worker;
}

export function neuralClip(text: string): Promise<Float32Array<ArrayBuffer>> {
  const cached = clips.get(text);
  if (cached) return cached;
  const id = ++nextId;
  const clip = new Promise<Float32Array<ArrayBuffer>>((resolve, reject) => {
    try {
      const renderer = getWorker();
      const timer = setTimeout(resetWorker, ready ? 12_000 : 45_000);
      pending.set(id, { resolve, reject, timer });
      renderer.postMessage({ id, text });
    } catch (error) {
      resetWorker();
      reject(error);
    }
  }).catch((error) => {
    clips.delete(text);
    throw error;
  });
  clips.set(text, clip);
  if (clips.size > 24) {
    const oldest = clips.keys().next().value;
    if (oldest !== undefined) clips.delete(oldest);
  }
  return clip;
}
