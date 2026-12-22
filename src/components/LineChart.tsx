import { useEffect, useMemo, useRef, useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { ease, dur } from '../lib/motion';
import { endLabels } from '../lib/endLabels';

export interface Series {
  name: string;
  color: string; // CSS var
  values: (number | null)[];
}

/**
 * Small SVG line chart: 2px lines, ≥8px markers, recessive grid, hover
 * crosshair + tooltip, legend + direct end labels, optional table view.
 */
export function LineChart({
  labels,
  names,
  series,
  min = 0,
  max = 100,
  unit = '%',
  height = 220,
  ticks = [0, 50, 100],
  title,
}: {
  labels: string[];
  /** A longer name for each point, for the tooltip and the table: the axis has room only for the short label. */
  names?: string[];
  series: Series[];
  min?: number;
  max?: number;
  unit?: string;
  height?: number;
  ticks?: number[];
  title: string;
}) {
  const [hover, setHover] = useState<number | null>(null);
  const [table, setTable] = useState(false);
  // The chart is drawn at the width of its box, up to 720: on a phone the texts keep their size instead of shrinking.
  const box = useRef<HTMLDivElement>(null);
  const [W, setW] = useState(720);
  useEffect(() => {
    const el = box.current;
    if (!el || typeof ResizeObserver === 'undefined') return;
    const fit = () => setW(Math.max(260, Math.min(720, Math.round(el.clientWidth))));
    fit();
    const watch = new ResizeObserver(fit);
    watch.observe(el);
    return () => watch.disconnect();
  }, []);
  // A narrow chart has no room for the labels at the end of the lines: the legend names them.
  const narrow = W < 520;
  const H = height;
  const pad = { l: 40, r: narrow ? 14 : 128, t: 12, b: 28 };
  const iw = W - pad.l - pad.r;
  const ih = H - pad.t - pad.b;
  const x = (i: number) => pad.l + (labels.length <= 1 ? iw / 2 : (i * iw) / (labels.length - 1));
  const y = (v: number) => pad.t + ih - ((v - min) / (max - min)) * ih;

  const paths = useMemo(
    () =>
      series.map((s) => {
        let d = '';
        s.values.forEach((v, i) => {
          if (v == null) return;
          const prev = i > 0 ? s.values[i - 1] : null;
          d += `${prev == null ? 'M' : 'L'}${x(i).toFixed(1)},${y(v).toFixed(1)} `;
        });
        return d;
      }),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [series, labels.length, W],
  );
  // One label of the axis for each 39px or more, so that they never touch.
  const every = Math.max(1, Math.ceil(labels.length / Math.max(1, Math.floor(iw / 39))));

  const hasData = series.some((s) => s.values.some((v) => v != null));
  // Lines draw in only the first time the chart appears (not on every toggle or hover).
  const drawn = useRef(false);
  useEffect(() => {
    if (!table) {
      const t = setTimeout(() => (drawn.current = true), 50);
      return () => clearTimeout(t);
    }
  }, [table]);
  const first = !drawn.current;
  const DRAW = 0.8;
  const fmt = (v: number | null) => (v == null ? '—' : `${Math.round(v * 10) / 10}${unit}`);

  return (
    <div className="stack" ref={box}>
      <div className="spread">
        <div className="legend" aria-label={`${title} legend`}>
          {series.length > 1 &&
            series.map((s) => (
              <span key={s.name}>
                <i style={{ background: s.color }} />
                {s.name}
              </span>
            ))}
        </div>
        <div className="seg">
          <button aria-pressed={!table} onClick={() => setTable(false)}>Chart</button>
          <button aria-pressed={table} onClick={() => setTable(true)}>Table</button>
        </div>
      </div>
      {/* no initial={false} here: it would also cancel the first line draw */}
      <AnimatePresence mode="wait">
      {table ? (
        <motion.table
          key="table"
          className="data"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1, transition: { duration: dur.base, ease } }}
          exit={{ opacity: 0, transition: { duration: dur.fast, ease } }}
        >
          <thead>
            <tr>
              <th />
              {series.map((s) => (
                <th key={s.name}>{s.name}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {labels.map((l, i) => (
              <tr key={i}>
                <td className="faint">{names?.[i] ?? l}</td>
                {series.map((s) => (
                  <td key={s.name} className="num">{fmt(s.values[i])}</td>
                ))}
              </tr>
            ))}
          </tbody>
        </motion.table>
      ) : (
        <motion.div
          key="chart"
          className="chart-wrap"
          onMouseLeave={() => setHover(null)}
          initial={{ opacity: 0 }}
          animate={{ opacity: 1, transition: { duration: dur.base, ease } }}
          exit={{ opacity: 0, transition: { duration: dur.fast, ease } }}
        >
          <svg viewBox={`0 0 ${W} ${H}`} width="100%" role="img" aria-label={title} style={{ display: 'block', background: 'var(--chart-surface)', borderRadius: 12 }}>
            {ticks.map((t) => (
              <g key={t}>
                <line x1={pad.l} x2={W - pad.r} y1={y(t)} y2={y(t)} stroke="var(--hairline)" strokeWidth={1} />
                <text x={pad.l - 8} y={y(t) + 4} textAnchor="end" fontSize={11} fill="var(--ink-3)">
                  {t}
                  {unit}
                </text>
              </g>
            ))}
            {labels.map((l, i) =>
              i % every === 0 ? (
                <text key={i} x={x(i)} y={H - 8} textAnchor="middle" fontSize={11} fill="var(--ink-3)">
                  {l}
                </text>
              ) : null,
            )}
            {hover != null && <line x1={x(hover)} x2={x(hover)} y1={pad.t} y2={pad.t + ih} stroke="var(--ink-3)" strokeDasharray="3 3" />}
            {series.map((s, k) => (
              <g key={s.name}>
                <motion.path
                  d={paths[k]}
                  fill="none"
                  stroke={s.color}
                  strokeWidth={2}
                  strokeLinejoin="round"
                  strokeLinecap="round"
                  initial={first ? { pathLength: 0 } : false}
                  animate={{ pathLength: 1 }}
                  transition={{ duration: DRAW, ease, delay: k * 0.08 }}
                />
                {s.values.map((v, i) =>
                  v == null ? null : (
                    <motion.circle
                      key={i}
                      cx={x(i)}
                      cy={y(v)}
                      r={hover === i ? 5.5 : 4}
                      fill={s.color}
                      stroke="var(--chart-surface)"
                      strokeWidth={2}
                      initial={first ? { opacity: 0 } : false}
                      animate={{ opacity: 1 }}
                      transition={{ duration: dur.base, ease, delay: first ? DRAW * 0.6 + i * 0.03 + k * 0.04 : 0 }}
                    />
                  ),
                )}
              </g>
            ))}
            {(narrow ? [] : endLabels(series, x, y, { left: pad.l, right: W, top: 0, bottom: pad.t + ih })).map((l) => (
              <motion.text
                key={l.name}
                x={l.x}
                y={l.y + 4}
                textAnchor={l.anchor}
                fontSize={11.5}
                fill="var(--ink-2)"
                initial={first ? { opacity: 0 } : false}
                animate={{ opacity: 1 }}
                transition={{ duration: dur.base, ease, delay: first ? DRAW : 0 }}
              >
                {l.name}
              </motion.text>
            ))}
            {labels.map((_, i) => (
              <rect
                key={i}
                x={x(i) - iw / Math.max(1, labels.length - 1) / 2}
                y={pad.t}
                width={iw / Math.max(1, labels.length - 1)}
                height={ih}
                fill="transparent"
                onMouseEnter={() => setHover(i)}
              />
            ))}
            {!hasData && (
              <text x={W / 2 - pad.r / 2} y={H / 2} textAnchor="middle" fontSize={13} fill="var(--ink-3)">
                Finish a session to see your first point
              </text>
            )}
          </svg>
          <AnimatePresence>
          {hover != null && hasData && (
            <motion.div
              key="tip"
              className="chart-tip"
              style={narrow && x(hover) > W / 2 ? { right: `calc(${(1 - x(hover) / W) * 100}% + 12px)`, top: 10 } : { left: `calc(${(x(hover) / W) * 100}% + 12px)`, top: 10 }}
              initial={{ opacity: 0 }}
              animate={{ opacity: 1, transition: { duration: 0.12 } }}
              exit={{ opacity: 0, transition: { duration: 0.1 } }}
            >
              <div className="faint" style={{ marginBottom: 4 }}>{names?.[hover] ?? labels[hover]}</div>
              {series.map((s) => (
                <div key={s.name} className="spread">
                  <span className="badge">
                    <span className="dot" style={{ background: s.color }} />
                    {s.name}
                  </span>
                  <b className="num">{fmt(s.values[hover])}</b>
                </div>
              ))}
            </motion.div>
          )}
          </AnimatePresence>
        </motion.div>
      )}
      </AnimatePresence>
    </div>
  );
}
