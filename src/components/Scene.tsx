import type { ReactNode } from 'react';
import { Marked } from './Marked';

// The pictures are 100 x 70 and the ground is y = 64. "hit" is a line in the color of the accent, "ball" is a filled shape,
// and "skin" hides the lines behind it.

/** A person whose feet are at (x, 64). The arms are a path from the shoulders (0, 0). */
const Person = ({ x, arms = 'M0 0l-6 9M0 0l6 9', s = 1, hair, y = 64 }: { x: number; arms?: string; s?: number; hair?: boolean; y?: number }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`} className="man">
    <circle cx="0" cy="-37" r="5" />
    <path d="M0-32v16M0-16l-5 16M0-16l5 16" />
    <path d={arms} transform="translate(0 -28)" />
    {hair && <path d="M-5-37q-1 5-3 8M5-37q1 5 3 8M-5-38q5-7 10 0" />}
  </g>
);
const Dog = ({ x, y = 64, s = 1, ear }: { x: number; y?: number; s?: number; ear?: boolean }) => (
  <g transform={`translate(${x} ${y - 20 * s}) scale(${s})`}>
    <path d="M4 8h13l3-6 4 3h5v4l-6 1v5H4zM6 15v5M10 15v5M18 15v5M22 15v5M4 8L0 3" />
    {ear && <path className="solid" d="M20 2l-3 6h4z" />}
  </g>
);
const Cat = ({ x, y = 64 }: { x: number; y?: number }) => (
  <g transform={`translate(${x} ${y - 22})`}><path className="skin" d="M5 11q-4 6-3 11h14q1-5-2-11M15 22q7 0 6-8M4 7V1l4 2h3l4-2v6a5.500 5.500 0 0 1-11 0z" /></g>
);
const CatRun = ({ x, y = 64 }: { x: number; y?: number }) => (
  <g transform={`translate(${x} ${y - 18})`}><path className="skin" d="M4 6h13l1-5 3 2h2l3-2v6q-2 4-6 3v3H4zM5 13l-3 5M10 13v5M16 13v5M20 12l4 5M4 6Q-2 5-1-1" /></g>
);
const Arrow = ({ d, tip }: { d: string; tip: string }) => <path className="hit" d={`${d}M${tip}`} />;
const Ground = () => <path d="M4 64h92" />;
const Chair = ({ x }: { x: number }) => <path className="hit" d={`M${x} 64V42M${x} 53h11v11`} />;
const Room = () => <path d="M8 8h84v56H8z" />;
const Bubble = ({ children }: { children: ReactNode }) => <><path d="M50 6h40a6 6 0 0 1 6 6v18a6 6 0 0 1-6 6H56a6 6 0 0 1-6-6zM45 34h.1M42 39h.1" />{children}</>;
const Egg = ({ x, n }: { x: number; n: number }) => <><path className="hit" d={`M${x} 46a9 11 0 0 1-9-10q0-13 9-14 9 1 9 14a9 11 0 0 1-9 10z`} /><text x={x} y="61">{n}</text></>;
const SmallChair = ({ x, n }: { x: number; n: number }) => <><path className="hit" d={`M${x - 6} 48V22M${x - 6} 35h12v13`} /><text x={x} y="61">{n}</text></>;
const Pool = () => <path d="M4 48h60M4 48v16h60V48M10 56q4-4 8 0t8 0 8 0 8 0 8 0 8 0" />;

const Fish = ({ x, y }: { x: number; y: number }) => <><ellipse cx={x} cy={y + 5} rx="15" ry="3" /><path className="hit" d={`M${x - 11} ${y}q9-9 17 0q-8 7-17 0M${x + 6} ${y}l6-5v9z`} /></>;
const Table = () => <path d="M34 48h38M39 48v16M67 48v16" />;
const Group = ({ up }: { up?: boolean }) => <>{[48, 62, 76, 90].map((x) => <Person key={x} x={x} s={0.75} arms={up ? 'M0 0l-6 8M0 0l6-16' : 'M0 0l-5 10M0 0l5 10'} />)}</>;
/** The aunt has curly hair and round glasses in all her pictures. Her head is at (0, 0). */
const AuntHead = () => <><circle cx="0" cy="0" r="7" /><path d="M-7-1a3 3 0 0 1 0-5 3 3 0 0 1 4-4 4 4 0 0 1 6 0 3 3 0 0 1 4 4 3 3 0 0 1 0 5" /><circle className="hit" cx="-3" cy="0" r="2.200" /><circle className="hit" cx="3" cy="0" r="2.200" /><path d="M-3 4q3 2 6 0" /></>;
const Aunt = ({ x, arms }: { x: number; arms: string }) => <g className="man" transform={`translate(${x} 22)`}><AuntHead /><path d="M0 7v18M0 25l-5 17M0 25l5 17" /><path d={arms} transform="translate(0 11)" /></g>;

const Cook = ({ x }: { x: number }) => <><Person x={x} arms="M0 0l-6 9M0 0l9 4" /><path className="hit" d={`M${x - 5} 22v-6a4 4 0 0 1 3-7 4 4 0 0 1 7 0 3.500 3.500 0 0 1 1 7v6zM${x + 9} 40h12M${x + 13} 40v4h10v-4`} /></>;
const Rain = ({ x, y, n = 4 }: { x: number; y: number; n?: number }) => <path className="hit" d={Array.from({ length: n }, (_, i) => `M${x + i * 9} ${y}l-3 7`).join('')} />;
const Cloud = ({ x, y }: { x: number; y: number }) => <path className="skin" transform={`translate(${x} ${y})`} d="M8 18a7 7 0 0 1 0-13 9 9 0 0 1 16-2 7 7 0 0 1 8 8 5 5 0 0 1-2 7z" />;
const House = ({ x }: { x: number }) => <path d={`M${x} 64V46M${x - 4} 49l15-14 15 14M${x + 22} 46v18M${x + 8} 64V53h7v11`} />;
const Pot = ({ x, level }: { x: number; level: number }) => <><path className="ball" d={`M${x + 2} ${54 - level}h22v${level}H${x + 2}z`} /><path d={`M${x} 22h26v32H${x}zM${x + 26} 28h7v16h-7M${x + 3} 22l3-6h14l3 6`} /></>;
const Cookies = ({ at }: { at: [number, number][] }) => <>{at.map(([x, y]) => <circle key={`${x} ${y}`} className="hit" cx={x} cy={y} r="4.500" />)}</>;
const Key = ({ x, n }: { x: number; n: number }) => <><path className="hit" d={`M${x} 24v22M${x} 40h6M${x} 46h6`} /><circle className="hit" cx={x} cy="17" r="7" /><text x={x} y="62">{n}</text></>;

export const PICTURES: Record<string, ReactNode> = {
  'woman-dog': <><Ground /><Person x={24} hair arms="M0 0l-6 9M0 0l10 8" /><Dog x={62} /><path className="hit" d="M34 44q20 12 48 5" /></>,
  'man-dog': <><Ground /><Person x={24} arms="M0 0l-6 9M0 0l10 8" /><Dog x={62} /><path className="hit" d="M34 44q20 12 48 5" /></>,
  'dog-bowl': <><Ground /><g transform="rotate(12 40 50)"><Dog x={22} y={62} s={1.3} /></g><path className="hit" d="M62 54h24l-4 10H66z" /><circle className="ball" cx="74" cy="59" r="2" /></>,
  'person-hungry': <><Ground /><Person x={26} arms="M0 0l-7 7 7 3M0 0l7 7-7 3" /><Bubble><ellipse className="hit" cx="73" cy="25" rx="16" ry="5" /><path className="hit" d="M63 23q10-14 20 0" /></Bubble></>,
  'person-cold': <><Ground /><Person x={50} arms="M0 0l-6 6 10 1M0 0l6 6-10 1" /><path className="hit" d="M45 34h10M53 34v7M37 38l-3 4 3 4-3 4M63 38l3 4-3 4 3 4" /><path d="M20 12v12M15 15l10 6M25 15l-10 6M80 12v12M75 15l10 6M85 15l-10 6" /></>,
  'birthday-one': <><Ground /><g className="man"><circle cx="28" cy="38" r="8" /><path d="M28 46v18M28 50l12 4M28 50l-8 6M25 40q3 3 6 0M28 30q2-4 5-2" /></g><path d="M50 48h36v16H50zM50 55q6 5 12 0t12 0 12 0" /><path className="hit" d="M65 33l4-3v18M69 25q-3-4 0-7 3 3 0 7" /></>,
  'person-right': <><Ground /><Person x={18} hair arms="M0 0l-6 9M0 0l13-6" /><path d="M36 8h42v26H36z" /><text x="57" y="25">2+2=4</text><path className="hit" d="M82 20l5 6 9-13" /><Person x={86} s={0.7} /></>,
  'room-one-chair': <><Room /><Chair x={45} /></>,
  'room-three-chairs': <><Room /><Chair x={20} /><Chair x={45} /><Chair x={70} /></>,
  'dog-new': <><Ground /><path d="M46 64V14h22v50M68 14l12 6v50" /><Dog x={8} ear /><Person x={57} s={0.85} /><text x="57" y="11" className="big">?</text></>,
  'dog-known': <><Ground /><Person x={16} arms="M0 0l-6 9M0 0l13 2" /><Dog x={52} ear /><path className="solid" d="M80 50h5l4 2v2h-9z" /><ellipse className="hit" cx="69" cy="53" rx="26" ry="14" /></>,
  'dogs-all': <><Dog x={6} y={26} s={0.8} /><Dog x={38} y={28} ear /><Dog x={72} y={25} s={0.7} /><Dog x={4} y={62} s={1.1} ear /><Dog x={42} y={58} s={0.7} /><Dog x={66} y={62} /><text x="34" y="10">z</text><text x="70" y="10">z</text><text x="40" y="42">z</text></>,
  'eggs-numbered': <><Egg x={24} n={1} /><Egg x={50} n={2} /><Egg x={76} n={3} /></>,
  'milk-jug': <><Ground /><g transform="rotate(42 34 24)"><path d="M22 10h22v28H22zM22 16h-7v14h7" /></g><path className="hit" d="M48 30q12-2 14 12v12" /><path d="M52 40l3 24h16l3-24" /><path className="ball" d="M53.500 52h19L71 64H55z" /></>,
  'chairs-numbered': <><SmallChair x={24} n={1} /><SmallChair x={50} n={2} /><SmallChair x={76} n={3} /></>,
  'furniture-group': <><path d="M18 58V42h28v16M22 42V32h20v10M18 50h28M52 46h16M55 46v12M65 46v12M78 58V30M73 58h10M72 30l3-9h6l3 9z" /><path className="hit" d="M20 14h62a10 10 0 0 1 10 10v32a10 10 0 0 1-10 10H18A10 10 0 0 1 8 56V24a10 10 0 0 1 10-10z" /></>,
  'phone-rings': <><Ground /><path d="M66 48h28M70 48v16M90 48v16" /><path className="hit" d="M76 34h9v14h-9zM71 32q-3 6 0 12M90 32q3 6 0 12" /><path d="M10 64V44M10 54h9v10" /><Person x={34} arms="M0 0l-7 7M0 0l14 2" /><path className="hit" d="M34 8a5 5 0 0 1 3 9v2h-6v-2a5 5 0 0 1 3-9M27 8l-3-2M41 8l3-2" /></>,
  'paint-plan': <><path d="M20 6h56v34H20zM20 14h56M31 14v26M42 14v26M53 14v26M64 14v26M20 27h56" /><circle className="hit" cx="70" cy="21" r="7" /><Ground /><path d="M30 50h16v14H30zM30 50q8-8 16 0M58 50h16v6H58zM66 56v8" /></>,
  'think-win': <><Ground /><Person x={26} arms="M0 0l8 4-5-9M0 0l-6 9" /><Bubble><path className="hit" d="M66 11h14v7a7 7 0 0 1-14 0zM66 13h-5q0 6 6 7M80 13h5q0 6-6 7M73 25v5M67 31h12" /></Bubble></>,
  'glass-edge': <><path d="M4 40h48M10 40v24M44 40v24" /><g transform="rotate(28 52 38)"><path d="M42 16h17l-2 23H44z" /><path className="ball" d="M42.700 24h15.700L57 39H44z" /></g><Arrow d="M74 24q12 8 10 28" tip="79 47l5 6 5-6" /></>,
  'cat-in': <><Cat x={39} y={46} /><path className="hit skin" d="M26 34h48l-5 30H31z" /><path className="hit" d="M36 34q0-16 6-20M64 34q0-16-6-20" /></>,
  'cat-on': <><Ground /><Cat x={40} y={38} /><path className="hit" d="M20 39h60" /><path d="M20 39v20h60V39M14 34v26h6M86 34v26h-6M26 59v5M74 59v5" /></>,
  'cat-at': <><Ground /><path d="M52 64V12h28v52M74 40h.1" /><Cat x={26} /><path className="hit" d="M36 36q-8-9-8-15a8 8 0 0 1 16 0q0 6-8 15M36 21h.1" /></>,
  'cat-into': <><Ground /><path d="M54 64V32M48 36l23-22 23 22M88 64V32" /><CatRun x={8} /><Arrow d="M38 48h32" tip="64 43l6 5-6 5" /></>,
  'cat-through': <><path d="M42 4v14M58 4v14M42 18h16M42 48h16M42 48v18M58 48v18" /><CatRun x={8} y={44} /><Arrow d="M36 34q14-6 46 2" tip="75 30l7 6-8 3" /></>,
  'cat-across': <><path d="M4 12h92M4 58h92" /><path strokeDasharray="8 7" d="M4 35h92" /><CatRun x={12} y={56} /><Arrow d="M42 46Q62 36 70 16" tip="64 21l6-6 4 8" /></>,
  'pool-forbidden': <><Pool /><Person x={82} arms="M0 0l-6 5M0 0l6 9" /><circle className="stop" cx="34" cy="22" r="15" /><path d="M24 26q5-4 10 0t10 0M28 20l8-4 4 6" /><path className="stop" d="M23 12l22 20" /></>,
  'pool-choice': <><Pool /><g className="man"><circle cx="20" cy="46" r="4" /><path d="M24 50l8-6" /><circle cx="44" cy="46" r="4" /><path d="M48 50l8-6" /><circle cx="76" cy="36" r="5" /><path d="M78 41l6 13 11 4M80 45l8-3" /></g><path d="M70 40l10 18h16M72 58v6M94 58v6" /><path className="hit" d="M87 34h7l-1 8h-5zM91 34l3-7" /></>,
  'expect-likes-fish': <><Ground /><Person x={16} arms="M0 0l-6 9M0 0l12 6" /><Fish x={40} y={44} /><path d="M46 4h44a6 6 0 0 1 6 6v24a6 6 0 0 1-6 6H64a6 6 0 0 1-6-6V22M26 20h.1M33 15h.1M40 10h.1" /><g className="man"><circle cx="72" cy="20" r="7" /><path d="M68 21q4 5 8 0M70 17v.1M74 17v.1" /></g><path className="hit" d="M84 28q4-4 8 0-4 3-8 0" /></>,
  'fish-not-touched': <><Ground /><Table /><Fish x={53} y={41} /><Person x={18} arms="M0 0l-7 6M0 0l7 6" /><Person x={86} hair arms="M0 0l-5 10M0 0l5 10" /><path d="M28 6h18v13H35l-5 5v-5h-2z" /><text x="37" y="17" className="big">?</text></>,
  'pushes-fish-away': <><Ground /><Table /><Fish x={48} y={41} /><Person x={86} hair arms="M0 0l-22 9M0 0l5 10" /><path className="stop" d="M40 14l16 16M56 14L40 30" /><path d="M76 22q-3 5 0 10M96 22q3 5 0 10" /></>,
  'fish-too-hot': <><Ground /><Table /><Fish x={50} y={41} /><path d="M44 32q-3-3 0-6t0-6M52 32q-3-3 0-6t0-6" /><Person x={86} hair arms="M0 0l-10 4v-12M0 0l5 10" /><path className="hit" d="M20 18l6 7 11-15" /></>,
  'no-hands-up': <><Ground /><Person x={16} arms="M0 0l-4 8 12 0M0 0l8 8" /><path className="hit" d="M22 40h14v4H22zM23 35h14v5H23zM21 30h14v5H21zM23 25h14v5H23z" /><Group /></>,
  'all-hands-up': <><Ground /><Person x={16} arms="M0 0l-4 8 12 0M0 0l8 8" /><path className="hit" d="M22 40l8-20 8 20q-8-4-16 0M28 32h.1M32 34h.1" /><Group up /></>,
  'easy-shelf': <><Ground /><Person x={20} arms="M0 0l-6 9M0 0l11 2" /><path className="hit" d="M31 38V24M29 38h4v5h-4z" /><path d="M50 14v50M86 14v50M50 38h36" /><circle className="ball" cx="54" cy="34" r="2" /><circle className="ball" cx="82" cy="34" r="2" /></>,
  'mud-on-clean-floor': <><Ground /><g className="man"><circle cx="24" cy="30" r="5" /><path d="M21 34q-6 6-5 15M19 40l-9 5M16 49l-5 15M16 49l5 15" /></g><path d="M12 26L6 62M2 64l4-6 5 6" /><Dog x={66} y={58} /><circle className="ball" cx="36" cy="61" r="2" /><circle className="ball" cx="44" cy="58" r="2" /><circle className="ball" cx="52" cy="61" r="2" /><circle className="ball" cx="60" cy="58" r="2" /></>,
  'aunt-health': <><path d="M8 64V30M8 54h84v10M92 54v-8" /><g className="man"><g transform="translate(28 26)"><AuntHead /><path d="M5 5l10-4" className="hit" /></g><path d="M28 33v18M28 38l16 6" /></g><path className="skin" d="M26 54q4-10 14-8h44q8 0 8 8z" /><path className="hit" d="M46 34h11v9H46zM57 36h4v4h-4M50 30q-2-3 0-5" /></>,
  'aunt-character': <><Ground /><Aunt x={22} arms="M0 0l-12-5M0 0l12-5" /><path className="hit" d="M36 6h22v12H46l-5 5v-5h-5zM41 10h2M50 10h2M43 13q4 3 8 0" /><Person x={66} s={0.85} arms="M0 0l-6 6 7 3M0 0l6 6-7 3" /><Person x={86} s={0.85} arms="M0 0l-9-7M0 0l9-7" /></>,
  'aunt-appearance': <><path d="M28 4h44v62H28z" /><Aunt x={50} arms="M0 0l-7 10M0 0l7 10" /><path className="hit" d="M14 10h26M86 22H56" /><circle className="ball" cx="12" cy="10" r="2.500" /><circle className="ball" cx="88" cy="22" r="2.500" /></>,
  'aunt-tastes': <><Ground /><Aunt x={48} arms="M0 0l-11-8M0 0l11 5" /><path className="hit" d="M38 24q-3-20 10-20t10 20M36 20h4v7h-4zM56 20h4v7h-4zM16 26l1-13 9-2v12M78 30V16l9-2v13" /><circle className="ball" cx="14" cy="27" r="3" /><circle className="ball" cx="24" cy="24" r="3" /><circle className="ball" cx="76" cy="31" r="3" /><circle className="ball" cx="85" cy="28" r="3" /><path className="ball" d="M70 10q-6-4-6-7 2-4 6 0 4-4 6 0 0 3-6 7" /></>,
  'three-brothers-one-cooks': <><Ground /><Person x={14} /><Cook x={46} /><Person x={88} /><ellipse className="hit" cx="52" cy="36" rx="24" ry="33" /></>,
  'only-brother-cooks': <><Ground /><Cook x={42} /><path className="hit" d="M76 32v10M71 37h10" /></>,
  'look-for-shoe': <><Ground /><g className="man"><circle cx="40" cy="48" r="5" /><path d="M36 50L20 46M20 46l-4 18H6M34 51l4 13" /></g><text x="40" y="36" className="big">?</text><path d="M52 58V38h38v20zM52 48h38M56 58v6M86 58v6" /><path className="hit" d="M88 64v-6h3l6 4v2z" /></>,
  'look-after-baby': <><Ground /><Person x={24} arms="M0 0l-6 9M0 0l18 4 10-5" /><path className="hit" d="M52 35h4" /><g className="man"><circle cx="70" cy="34" r="7" /><path d="M67 36q3 3 6 0M70 41v8" /></g><path d="M58 49h24M80 34v16l5 14M62 49l-4 15" /></>,
  'look-up-word': <><Ground /><Person x={26} arms="M0 0l-9 6M0 0l12 2" /><path d="M4 42l7-2 7 2v-8l-7-2-7 2zM11 40v-8" /><path className="hit" d="M54 8h32v48H54zM38 38h12" /><path d="M59 40h22M59 47h14" /><circle className="hit" cx="68" cy="23" r="7" /><path className="hit" d="M73 28l6 6" /></>,
  'person-walking-rain': <><Ground /><Person x={26} arms="M0 0l-6 8M0 0l7 7" /><Cloud x={10} y={0} /><Rain x={12} y={21} n={1} /><Rain x={38} y={21} n={1} /><Rain x={14} y={34} n={1} /><Rain x={42} y={34} n={1} /><House x={64} /><path className="hit" d="M80 14l5 6 9-13" /></>,
  'cloud-walking-home': <><Ground /><Cloud x={8} y={20} /><path d="M22 38l-5 24h6M32 38l4 24h6" /><Rain x={14} y={42} n={1} /><Rain x={44} y={42} n={1} /><House x={64} /><path className="stop" d="M80 8l12 12M92 8L80 20" /></>,
  'cold-city-hot-city': <><Ground /><path d="M50 4v60" /><Person x={24} arms="M0 0l-6 5 9 2M0 0l6 5-9 2" /><path className="solid" d="M18 24h12v-3H18z" /><path className="hit" d="M8 12v8M4 16h8M40 10v8M36 14h8M42 40v8M38 44h8M6 42v8M2 46h8" /><Person x={72} arms="M0 0l-9-3M0 0l9-3" /><circle className="ball" cx="88" cy="14" r="6" /><path className="hit" d="M88 2v2M88 24v2M76 14h2M98 14h1M80 6l1 1M80 22l1-1" /></>,
  'tiny-nice-room': <><path d="M22 10h56v54H22z" /><path className="hit" d="M22 52h56v7H22zM30 24q-6-3-4-8 5 1 4 8 5-1 5-6-5 0-5 6M27 24h6v5h-6zM64 20l3-7h6l3 7zM70 20v7" /><g className="man"><circle cx="48" cy="29" r="5" /><path d="M48 34v17M48 40l9 4M48 51l8-9 6 9" /></g></>,
  'store-open-snow': <><path d="M20 58V24h60v34M16 24l6-10h56l6 10zM56 58V36h14v22" /><path className="hit" d="M26 33h24v12H26z" /><text x="38" y="42" className="small">Open</text><path className="solid" d="M2 66v-8q10-7 20 0 14-6 28 0 12-6 24 0 12-6 24 0v8z" /><path d="M8 14v.1M12 30v.1M90 12v.1M92 34v.1M50 6v.1M6 44v.1" /></>,
  'keys-with-condition': <><Ground /><Person x={24} arms="M0 0l-6-3v-9M0 0l16 4" /><circle className="hit" cx="45" cy="42" r="3" /><path className="hit" d="M45 45v9M45 50h3" /><Person x={72} s={0.85} arms="M0 0l-14 4M0 0l5 10" /><path d="M36 4h36v18H44l-7 5v-5h-1z" /><path className="hit" d="M44 18h20M48 18a6 6 0 1 1 9-5q0 4 4 4l2-6M54 13a2 2 0 1 0-2 2" /></>,
  'sleeping-phone-exception': <><path d="M6 64V32M6 54h54v10M70 48h26M74 48v16M92 48v16" /><circle className="man" cx="16" cy="44" r="6" /><path className="skin" d="M22 54q2-12 12-9h22q6 0 6 9z" /><path className="hit" d="M79 32h9v16h-9zM74 30q-3 7 0 14M93 30q3 7 0 14" /><text x="26" y="30">z</text><text x="34" y="20">z</text></>,
  'fewer-cookies': <><ellipse cx="22" cy="40" rx="20" ry="16" /><Cookies at={[[13, 34], [23, 31], [32, 36], [12, 44], [22, 43], [31, 47]]} /><Arrow d="M45 40h9" tip="51 36l4 4-4 4" /><ellipse cx="78" cy="40" rx="20" ry="16" /><Cookies at={[[73, 38], [84, 43]]} /></>,
  'less-coffee': <><Pot x={6} level={28} /><Arrow d="M44 40h9" tip="50 36l4 4-4 4" /><Pot x={62} level={6} /></>,
  'doctor-with-patient': <><Ground /><g className="hit"><Person x={34} arms="M0 0l-6 9M0 0l16 9" /></g><path className="hit" d="M29 34q0 10 5 10t5-10M34 44v4M26 48l-3 12h22l-3-12" /><Person x={68} arms="M0 0l-18 9M0 0l6 9" /></>,
  'kitchen-timer': <><circle cx="50" cy="38" r="20" /><path d="M46 14h8v4h-8zM50 22v4M50 50v4M34 38h4M62 38h4" /><path className="hit" d="M50 38l8-9M24 24q-6 14 0 28M76 24q6 14 0 28M17 20q-9 18 0 36M83 20q9 18 0 36" /></>,
  'cafe-couple': <><Ground /><path d="M8 64V32h38v32M4 32l6-10h34l6 10zM14 64V42h10v22M30 42h11v9H30z" /><path className="hit" d="M27 19q-6-7-6-11a6 6 0 0 1 12 0q0 4-6 11M27 8h.1" /><g className="man"><circle cx="60" cy="36" r="4" /><path d="M60 40v13h7v11M60 45l8 3" /><circle cx="90" cy="36" r="4" /><path d="M90 40v13h-7v11M90 45l-8 3" /></g><path d="M69 50h12M75 50v14M57 53v11M93 53v11" /></>,
  'three-keys': <><Key x={22} n={1} /><Key x={48} n={2} /><Key x={74} n={3} /></>,
  'information-cloud': <><Ground /><path d="M8 64V44h28v20M4 44h36" /><circle className="hit" cx="22" cy="22" r="11" /><path className="hit" d="M22 21v7M22 16h.1" /><path d="M58 52a11 11 0 0 1-3-21 14 14 0 0 1 24-9 11 11 0 0 1 14 16 8 8 0 0 1-4 14z" /><path className="hit" d="M60 34h22M57 40h30M62 46h22M66 28h10" /></>,
  'one-piece-of-advice': <><Ground /><Person x={14} arms="M0 0l-6 9M0 0l12-3" /><Person x={86} arms="M0 0l-12-3M0 0l6 9" /><path d="M32 6h36v30H40l-8 7z" /><path className="hit" d="M42 14h5a3.500 3.500 0 1 1 6 0h5v5a3.500 3.500 0 1 1 0 6v5H42z" /><text x="50" y="58">1</text></>,
  'many-children-dogs': <><Ground />{[0, 22, 44, 66, 88].map((x) => <Person key={x} x={x} s={0.7} arms="M0 0l-7-5M0 0l7-5" />)}{[4, 26, 48, 70, 92].map((x) => <Dog key={x} x={x} s={0.55} />)}{[10, 34, 56, 78, 100].map((x) => <Person key={x} x={x} y={31} s={0.6} />)}</>,
};

/** A few small pictures, each one with its sentence. */
export const Scene = ({ items }: { items: { picture: string; text: string }[] }) => (
  <ul className="scenes">
    {items.map((item) => (
      <li key={item.picture + item.text}><svg viewBox="0 0 100 70" aria-hidden="true">{PICTURES[item.picture]}</svg><p><Marked text={item.text} /></p></li>
    ))}
  </ul>
);
