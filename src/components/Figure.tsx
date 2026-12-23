import type { ReactNode } from 'react';
import type { Pose } from '../content/types';

const head = (x = 20, y = 8) => <circle cx={x} cy={y} r="5" />;
/** The person of the drawings. The ground is y = 46 and the middle is x = 20. The props use the class "prop". */
const POSES: Record<Pose, ReactNode> = {
  stand: <>{head()}<path d="M20 13v17M20 18l-7 8M20 18l7 8M20 30l-5 16M20 30l5 16" /></>,
  walk: <>{head()}<path d="M20 13l-1 17M20 18l-7 6M20 18l7 5M19 30l-7 15M19 30l8 8 1 8" /></>,
  run: <>{head(24)}<path d="M23 13l-5 16M22 17l-9 1-3 6M22 17l5 7 7-3M18 29l-6 7-9-1M18 29l8 6-2 11" /></>,
  work: <>{head(13, 12)}<path d="M13 17v16M13 22l12 5M13 33h11v13" /><path className="prop" d="M5 33v13M5 35h8M22 29h17M36 29v17M28 29l3-9h7" /></>,
  cook: <>{head(14)}<path d="M14 13v17M14 18l12 6M14 18l-6 8M14 30l-4 16M14 30l4 16" /><path className="prop" d="M24 26h14v7H24zM22 26h18M31 33v13M28 21q-2-3 0-5M34 21q-2-3 0-5" /></>,
  read: <>{head(14, 12)}<path d="M14 17v16M14 22l11 3M14 33h11v13" /><path className="prop" d="M6 33v13M6 35h8M24 27l6-3 6 3v-9l-6-3-6 3zM30 24v-9" /></>,
  phone: <>{head()}<path d="M20 13v17M20 18l8-2-3-7M20 18l-7 8M20 30l-5 16M20 30l5 16" /><path className="prop" d="M26 4v7M31 4q3 3 0 7" /></>,
  sleep: <><circle cx="8" cy="33" r="5" /><path d="M13 35h20" /><path className="prop" d="M2 46v-7h36v7M15 32q10-5 20 2v5M22 20h6l-6 7h6M31 9h5l-5 6h5" /></>,
  wait: <>{head()}<path d="M20 13v17M20 18l-7 5 7 3M20 18l6 7 5-4M20 30l-4 16M20 30l4 16" /><circle className="prop" cx="33" cy="13" r="5.5" /><path className="prop" d="M33 10v3l2 1" /></>,
  think: <>{head(16, 14)}<path d="M16 19v14M16 23l7 2-4-6M16 23l-6 8M16 33l-4 13M16 33l4 13" /><path className="prop" d="M27 9a4 4 0 0 1 1-7 5 5 0 0 1 8 1 3.500 3.500 0 0 1 0 6zM24 13h.1" /></>,
  talk: <>{head(13)}<path d="M13 13v17M13 18l-6 8M13 18l9 2M13 30l-5 16M13 30l5 16" /><path className="prop" d="M22 3h15v9H28l-4 4v-4h-2zM26 7.500h7" /></>,
  happy: <>{head()}<path d="M20 13v17M20 18L11 8M20 18l9-10M20 30l-6 16M20 30l6 16" /></>,
  sad: <>{head(16, 13)}<path d="M18 17q4 6 2 14M20 21l-5 9M20 21l3 10M20 31l-5 15M20 31l4 15" /></>,
};

export const Figure = ({ pose }: { pose: Pose }) => (
  <svg className="figure" viewBox="0 0 40 47" aria-hidden="true">{POSES[pose]}</svg>
);
