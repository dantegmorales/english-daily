// The labels at the end of the lines of a chart.

export interface EndLabel {
  name: string;
  x: number;
  y: number;
  anchor: 'start' | 'end';
}

interface Line {
  name: string;
  values: (number | null)[];
}

interface Area {
  left: number;
  right: number;
  top: number;
  bottom: number;
}

const HEIGHT = 14;
/** The width of a label of 11.5px, close enough to keep labels apart. */
const width = (name: string) => name.length * 6.3;

const box = (label: EndLabel): Area => {
  const left = label.anchor === 'start' ? label.x : label.x - width(label.name);
  return { left, right: left + width(label.name), top: label.y - 9, bottom: label.y + 6 };
};

/**
 * One label for each line. The lines that reach the last point share a column at the right, nudged apart (min 14px).
 * A line that ends earlier (a short text of the library has no speaking score) gets its label next to its own last
 * point, in the first place where no line and no other label passes; with no free place it has no label, and the
 * legend still names it.
 */
export function endLabels(series: Line[], x: (i: number) => number, y: (v: number) => number, plot: Area): EndLabel[] {
  const ends = series.map((line) => line.values.reduce<number>((last, v, i) => (v != null ? i : last), -1));
  const edge = Math.max(-1, ...ends);
  if (edge < 0) return [];
  const column: EndLabel[] = series
    .flatMap((line, k) => (ends[k] === edge ? [{ name: line.name, x: x(edge) + 10, y: y(line.values[edge]!), anchor: 'start' as const }] : []))
    .sort((a, b) => a.y - b.y);
  for (let i = 1; i < column.length; i++) if (column[i].y - column[i - 1].y < HEIGHT) column[i].y = column[i - 1].y + HEIGHT;
  // keep the stack inside the plot area (above the x-axis labels)
  const overflow = column[column.length - 1].y - (plot.bottom - 2);
  if (overflow > 0) column.forEach((label) => (label.y -= overflow));

  // The points of every line, and some points between them, are where a label would cover a line.
  const marks: [number, number][] = [];
  for (const line of series) {
    line.values.forEach((v, i) => {
      if (v == null) return;
      marks.push([x(i), y(v)]);
      const next = line.values[i + 1];
      if (next != null) for (const t of [0.25, 0.5, 0.75]) marks.push([x(i) + (x(i + 1) - x(i)) * t, y(v) + (y(next) - y(v)) * t]);
    });
  }
  const placed = [...column];
  const free = (label: EndLabel) => {
    const b = box(label);
    if (b.left < plot.left || b.right > plot.right || b.top < plot.top || b.bottom > plot.bottom) return false;
    if (marks.some(([mx, my]) => mx > b.left - 4 && mx < b.right + 4 && my > b.top - 3 && my < b.bottom + 3)) return false;
    return !placed.some((other) => {
      const o = box(other);
      return b.left < o.right + 4 && b.right > o.left - 4 && b.top < o.bottom && b.bottom > o.top;
    });
  };
  series.forEach((line, k) => {
    const last = ends[k];
    if (last < 0 || last === edge) return;
    const px = x(last);
    const py = y(line.values[last]!);
    const spot = ([
      { x: px + 10, y: py, anchor: 'start' },
      { x: px + 6, y: py + 16, anchor: 'end' },
      { x: px + 6, y: py - 14, anchor: 'end' },
      { x: px + 10, y: py + 16, anchor: 'start' },
      { x: px + 10, y: py - 14, anchor: 'start' },
    ] as const).map((place) => ({ name: line.name, ...place })).find(free);
    if (spot) placed.push(spot);
  });
  return placed;
}
