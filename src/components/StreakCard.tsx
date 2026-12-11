import { useEffect, useId, useMemo, useState } from 'react';
import { motion, useReducedMotion } from 'motion/react';
import { today, useStore } from '../lib/storage';
import { localDate, studyStreak } from '../lib/streak';
import { Icon } from './ui';

const shortDay = new Intl.DateTimeFormat('en-US', { weekday: 'short' });
const fullDay = new Intl.DateTimeFormat('en-US', { weekday: 'long', month: 'short', day: 'numeric' });
const chargeDays = [0, 1, 3, 7, 14];
const sparks = [
  { x: -36, y: -23, angle: -42 }, { x: 37, y: 18, angle: 99 },
  { x: 29, y: -30, angle: 36 }, { x: -32, y: 25, angle: -83 },
  { x: 42, y: -9, angle: 68 }, { x: -14, y: 36, angle: 175 },
  { x: -40, y: 5, angle: -119 }, { x: 12, y: -38, angle: 8 },
  { x: 24, y: 31, angle: 138 }, { x: -25, y: -33, angle: -27 },
];

// Short jagged arcs that leave the bolt and fade out. Drawn once per burst.
const electricArcs = [
  'M3 21 L12 25 L7 31 L17 35',
  'M61 38 L52 42 L57 49 L47 54',
  'M51 4 L45 11 L50 15 L41 22',
  'M9 58 L18 53 L15 61 L25 64',
];

function Lightning({ charge, arcs }: { charge: number; arcs: boolean }) {
  const id = useId();
  return (
    <svg className="streak-bolt" viewBox="0 0 64 70" aria-hidden="true">
      <defs>
        <linearGradient id={id} x1="0.15" x2="0.75" y2="1">
          <stop stopColor="var(--bolt-highlight)" />
          <stop offset="0.55" stopColor="var(--bolt-core)" />
          <stop offset="1" stopColor="var(--bolt-edge)" />
        </linearGradient>
      </defs>
      {charge >= 2 && <circle className="bolt-orbit" cx="32" cy="35" r="25" />}
      {charge >= 4 && <circle className="bolt-orbit bolt-orbit-outer" cx="32" cy="35" r="29" />}
      <path className="bolt-shadow" d="M37 5 12 38h17L23 64l30-35H36l8-24Z" />
      <path fill={`url(#${id})`} stroke="var(--bolt-outline)" strokeWidth="1.2" strokeLinejoin="round" d="M36 2 11 35h17L22 61l30-35H35l8-24Z" />
      <path className="bolt-detail" d="m36 8-16 22h12M28 51l14-18" />
      {charge >= 2 && <path className="bolt-arc" d="m6 19 5 1-4 6 6-1m41 14 5-1-4 7 5-1" />}
      {charge >= 3 && <path className="bolt-arc" d="m51 9 1 4 4 1-4 1-1 4-1-4-4-1 4-1 1-4ZM11 48l1 4 4 1-4 1-1 4-1-4-4-1 4-1 1-4Z" />}
      {arcs && electricArcs.map((d, index) => (
        <motion.path key={d} className="bolt-electric-arc" d={d}
          initial={{ pathLength: 0, opacity: 0 }}
          animate={{ pathLength: [0, 1, 1], opacity: [0, 1, 0] }}
          transition={{ duration: 0.5, delay: index * 0.07, times: [0, 0.45, 1], ease: 'easeOut' }}
        />
      ))}
    </svg>
  );
}

let lastAnimatedDay = '';

export function StreakCard({ celebrate = false }: { celebrate?: boolean }) {
  const records = useStore((s) => s.records);
  const breaks = useStore((s) => s.breaks);
  const [date, setDate] = useState(today);
  const [burst, setBurst] = useState(0);
  const reduce = useReducedMotion();
  useEffect(() => {
    if (!reduce) setBurst(1);
  }, [reduce]);
  const streak = useMemo(() => studyStreak(records, breaks, date), [records, breaks, date]);
  const charge = chargeDays.filter((days) => streak.current >= days).length - 1;
  const nextCharge = chargeDays[charge + 1];
  useEffect(() => {
    const refresh = () => setDate(today());
    const timer = window.setInterval(refresh, 60_000);
    window.addEventListener('focus', refresh);
    return () => {
      window.clearInterval(timer);
      window.removeEventListener('focus', refresh);
    };
  }, []);
  useEffect(() => {
    if (!celebrate || !streak.doneToday || lastAnimatedDay === date) return;
    lastAnimatedDay = date;
    if (!reduce) setBurst((previous) => previous + 1);
  }, [celebrate, date, reduce, streak.doneToday]);

  return (
    <section className="streak-card" data-charge={charge} aria-label="Study streak">
      <div className="streak-heading">
        <motion.button
          type="button"
          className="streak-bolt-button"
          title="Replay the lightning"
          aria-label="Replay the lightning"
          disabled={reduce === true}
          whileTap={reduce ? undefined : { scale: 0.92 }}
          onClick={() => { if (!reduce) setBurst((previous) => previous + 1); }}
        >
          <motion.span
            key={`bolt-${burst}`}
            className="streak-bolt-shape"
            initial={{ scale: 1 }}
            animate={burst && !reduce ? { scale: [1, 1.12, 1], filter: ['brightness(1)', 'brightness(2.1)', 'brightness(0.9)', 'brightness(1.5)', 'brightness(1)'] } : undefined}
            transition={{ duration: 0.5, ease: 'easeOut' }}
          ><Lightning charge={charge} arcs={burst > 0 && !reduce} /></motion.span>
          {burst > 0 && !reduce && (
            <span key={`sparks-${burst}`} className="streak-sparks" aria-hidden="true">
              {sparks.slice(0, 2 + charge * 2).map(({ x, y, angle }, index) => (
                <motion.i key={angle}
                  initial={{ x: x * 0.35, y: y * 0.35, scale: 0.5, rotate: angle, opacity: 0 }}
                  animate={{ x, y, scale: [0.5, 1, 0.7], opacity: [0, 1, 0] }}
                  transition={{ duration: 0.44, delay: (index % 4) * 0.035, ease: 'easeOut' }}
                />
              ))}
            </span>
          )}
        </motion.button>
        <div>
          <h2 className="streak-value"><strong className="num">{streak.current}</strong> day streak</h2>
          <p className="small muted">{streak.doneToday ? 'You studied today.' : 'Finish a lesson or a practice break.'}</p>
          {charge > 0 && <p className="streak-charge small">{nextCharge ? `Next charge at ${nextCharge} days` : 'Fully charged'}</p>}
        </div>
      </div>
      <ol className="streak-week" aria-label="Practice this week">
        {streak.week.map(({ day, done, rest }) => {
          const name = localDate(day);
          const status = done ? 'practiced' : rest ? 'rest day' : day === date ? 'today' : 'no practice';
          return (
            <li key={day} aria-current={day === date ? 'date' : undefined} data-done={done} data-rest={rest} title={`${fullDay.format(name)} · ${status}`}>
              <span className="streak-day-name" aria-hidden="true">{shortDay.format(name).slice(0, 2)}</span>
              <span className="visually-hidden">{fullDay.format(name)} {status}</span>
              <span className="streak-day-mark" aria-hidden="true">
                {done ? <Icon name="check" size={15} /> : rest ? <Icon name="rest" size={12} /> : <i />}
              </span>
            </li>
          );
        })}
      </ol>
      <div className="streak-footer small"><span>Best · {streak.best} {streak.best === 1 ? 'day' : 'days'}</span><span>Sundays are optional</span></div>
    </section>
  );
}
