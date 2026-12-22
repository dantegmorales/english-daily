import { useEffect, useRef } from 'react';
import { motion, useAnimate } from 'motion/react';
import type { BlockDef } from '../lib/plan';
import { softSpring, ease } from '../lib/motion';

type SegState = 'done' | 'current' | 'todo';

/** One segment: the fill eases to its value; a segment that just finished flashes once. */
function Segment({ b, i, state, pct, animateIn, onJump, label }: {
  b: BlockDef;
  i: number;
  state: SegState;
  pct: number;
  animateIn: boolean;
  onJump?: (i: number) => void;
  label: string;
}) {
  const [scope, run] = useAnimate();
  const prev = useRef(state);
  useEffect(() => {
    if (prev.current !== 'done' && state === 'done' && scope.current) {
      run(scope.current, { filter: ['brightness(1)', 'brightness(1.7)', 'brightness(1)'] }, { duration: 0.45, ease });
    }
    prev.current = state;
  }, [state, run, scope]);

  const inner = (
    <>
      <div className="bar" ref={scope}>
        <motion.div
          className="fill"
          style={{ transition: 'none' }}
          initial={animateIn ? { width: '0%' } : false}
          animate={{ width: `${pct}%` }}
          transition={animateIn ? { ...softSpring, delay: 0.15 + i * 0.05 } : softSpring}
        />
      </div>
      <span className="lbl">
        {b.title} <span className="faint">{b.minutes}′</span>
      </span>
    </>
  );
  const style = { flexGrow: b.minutes, flexBasis: 0, ['--c' as string]: `var(--${b.strand})` };
  return onJump && state === 'done' ? (
    <div role="listitem" style={{ display: 'contents' }}>
      <button className={`seg-t ${state}`} style={style} onClick={() => onJump(i)} aria-label={`Go back to ${label}`}>
        {inner}
      </button>
    </div>
  ) : (
    <div className={`seg-t ${state}`} style={style} role="listitem" aria-label={label}>
      {inner}
    </div>
  );
}

/**
 * The session track: one segment per block, width proportional to
 * its planned minutes, colored by learning strand.
 */
export function Track({
  blocks,
  current = -1,
  progress = 0,
  variant,
  onJump,
  animateIn = false,
}: {
  blocks: BlockDef[];
  current?: number;
  progress?: number; // 0..1 inside the current block
  variant?: 'compact' | 'big';
  onJump?: (i: number) => void;
  /** Fill segments from 0 with a small stagger on first mount (opt-in). */
  animateIn?: boolean;
}) {
  return (
    <div className={`track ${variant ?? ''}`} role="list" aria-label="Session blocks">
      {blocks.map((b, i) => {
        const state: SegState = i < current ? 'done' : i === current ? 'current' : 'todo';
        const pct = state === 'done' ? 100 : state === 'current' ? Math.min(100, Math.round(progress * 100)) : 0;
        const label = `${b.title}, ${b.minutes} minutes, ${state === 'done' ? 'done' : state === 'current' ? 'in progress' : 'not started'}`;
        return <Segment key={b.id + i} b={b} i={i} state={state} pct={pct} animateIn={animateIn} onJump={onJump} label={label} />;
      })}
    </div>
  );
}
