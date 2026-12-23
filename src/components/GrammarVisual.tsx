import { useLayoutEffect, useRef, useState, type CSSProperties } from 'react';
import type { FlowIcon, FlowStep, OrderWord, TimeMark, Visual } from '../content/types';
import { dotsOf, markInWords, movedKeys } from '../lib/visuals';
import { Figure } from './Figure';
import { Marked } from './Marked';
import { Scene } from './Scene';

type Of<K extends Visual['kind']> = Extract<Visual, { kind: K }>;
const at = (x: number): CSSProperties => ({ left: `${x}%` });

function Mark({ mark }: { mark: TimeMark }) {
  const { text, repeat, open, unreal, pose, label } = mark;
  const from = mark.at ?? mark.from ?? 50;
  const to = mark.at ?? mark.to ?? from;
  const middle = (from + to) / 2;
  const side = middle < 25 ? 'start' : middle > 75 ? 'end' : 'middle';
  return (
    <li className={unreal ? 'unreal' : undefined}>
      <p><Marked text={text} />{unreal && <span className="tag"> imagined</span>}</p>
      <span className="sr-only">{markInWords(mark)}</span>
      <div className={`time-line${pose ? ' with-figure' : ''}${label ? ' with-label' : ''}`} aria-hidden="true">
        <div className="time-inner">
          <i className="now" />
          {from === to ? <i className="dot" style={at(from)} />
            : repeat ? dotsOf(from, to).map((x) => <i key={x} className="dot" style={at(x)} />)
              : <i className={`bar${open ? ' open' : ''}`} style={{ left: `${from}%`, width: `${to - from}%` }} />}
          {pose && <span className="who" style={at(middle)}><Figure pose={pose} /></span>}
          {label && <span className={`label ${side}`} style={at(side === 'start' ? from : side === 'end' ? to : middle)}>{label}</span>}
        </div>
      </div>
    </li>
  );
}

const Timeline = ({ marks }: Of<'timeline'>) => (
  <>
    <div className="time-axis" aria-hidden="true"><span>← Past</span><span>Now</span><span>Future →</span></div>
    <ul className="time-marks">{marks.map((mark) => <Mark key={mark.text} mark={mark} />)}</ul>
  </>
);

/** Words in two or three orders, with an arrow from each word to its new place. */
function Order({ rows }: Of<'order'>) {
  const box = useRef<HTMLDivElement>(null);
  const [lines, setLines] = useState<{ d: string; moved: boolean }[]>([]);
  useLayoutEffect(() => {
    const element = box.current!;
    const draw = () => {
      // The words get smaller when the longest row does not fit on one line.
      element.style.setProperty('--fit', '1');
      const widest = Math.max(...[...element.querySelectorAll('p')].map((row) => {
        const words = [...row.querySelectorAll('.chip-word')];
        return words.reduce((sum, word) => sum + word.getBoundingClientRect().width, 0) + (words.length - 1) * parseFloat(getComputedStyle(row).columnGap);
      }));
      element.style.setProperty('--fit', String(Math.min(1, (element.clientWidth * 0.96) / widest)));
      const outer = element.getBoundingClientRect();
      const find = (row: number, key: string) => element.querySelector(`[data-row="${row}"] [data-key="${CSS.escape(key)}"]`)?.getBoundingClientRect();
      setLines(rows.slice(1).flatMap(({ words }, i) => {
        const moved = movedKeys(rows[i].words, words);
        return words.flatMap(({ key }: OrderWord) => {
          const a = key && find(i, key);
          const b = key && find(i + 1, key);
          if (!a || !b) return [];
          const [x1, y1, x2, y2] = [a.x + a.width / 2 - outer.x, a.bottom - outer.y + 1, b.x + b.width / 2 - outer.x, b.y - outer.y - 5];
          const bend = (y2 - y1) / 2;
          return [{ d: `M${x1} ${y1}C${x1} ${y1 + bend} ${x2} ${y2 - bend} ${x2} ${y2}m-4 -5l4 5 4 -5`, moved: moved.has(key!) }];
        });
      }));
    };
    draw();
    const observer = new ResizeObserver(draw);
    observer.observe(element);
    return () => observer.disconnect();
  }, [rows]);
  return (
    <div className="order" ref={box}>
      <svg aria-hidden="true">{lines.map(({ d, moved }) => <path key={d} d={d} className={moved ? 'moved' : undefined} />)}</svg>
      {rows.map((row, i) => (
        <div key={row.name} data-row={i}>
          <p lang={row.name === 'Spanish' ? 'es' : undefined}><span className="name" lang="en">{row.name} </span>{row.words.map((word, k) => <span key={k}><span className={`chip-word ${word.role}`} data-key={word.key}>{word.text}</span>{' '}</span>)}</p>
        </div>
      ))}
    </div>
  );
}

const ICONS: Record<FlowIcon, React.ReactNode> = {
  person: <Figure pose="stand" />,
  people: <><Figure pose="stand" /><Figure pose="stand" /></>,
  thing: <svg className="figure" viewBox="0 0 40 47" aria-hidden="true"><path className="prop" d="M6 19l14-7 14 7v18l-14 8-14-8zM6 19l14 8 14-8M20 27v18" /></svg>,
  unknown: <span className="unknown">?</span>,
};
const Part = ({ name, icon, on }: { name: string; icon?: FlowIcon; on: boolean }) => (
  <div className={`part${on ? ' on' : ''}`}><span className="pic" aria-hidden="true">{ICONS[icon ?? 'thing']}</span><span>{name}</span></div>
);
const Flow = ({ steps }: Of<'flow'>) => (
  <ul className="flow">
    {steps.map((step: FlowStep) => (
      <li key={step.text}>
        <div className="flow-row">
          <Part name={step.from} icon={step.icon ?? 'person'} on={step.focus === 'from'} />
          <span className="act">{step.action}<svg viewBox="0 0 60 10" preserveAspectRatio="none" aria-hidden="true"><path d="M0 5h58M52 1l6 4-6 4" /></svg></span>
          <Part name={step.to} icon={step.toIcon} on={step.focus === 'to'} />
        </div>
        <p><Marked text={step.text} /></p>
      </li>
    ))}
  </ul>
);

const Scale = ({ low, high, items }: Of<'scale'>) => (
  <>
    <div className="scale-ends" aria-hidden="true"><span>{low}</span><span>{high}</span></div>
    <ul className="scale">
      {items.map((item) => (
        <li key={item.word}><strong>{item.word}</strong><span className="meter" aria-hidden="true"><i style={{ width: `${Math.max(2, item.value)}%` }} /></span><p><Marked text={item.text} /></p></li>
      ))}
    </ul>
  </>
);

/** A drawing of the idea of a point of grammar. All that it shows is also in its sentences. */
export function GrammarVisual({ visual }: { visual: Visual }) {
  return (
    <figure className="visual">
      <figcaption>{visual.title}</figcaption>
      {visual.kind === 'timeline' ? <Timeline {...visual} />
        : visual.kind === 'order' ? <Order {...visual} />
          : visual.kind === 'flow' ? <Flow {...visual} />
            : visual.kind === 'scale' ? <Scale {...visual} />
              : <Scene items={visual.items} />}
    </figure>
  );
}
