import type { ReactNode } from 'react'
import { BasketBody } from './Basket'

// Flat drawings for "How to order". Everything stands on y=210, where the wooden shelf is.
// Same look as the xylophone: one plain colour, a darker bottom edge, colours read off the real toys.

/** A solid piece with a darker edge along the bottom. */
function Slab({ x, y, w, h, r, fill, edge = 4, className }: { x: number; y: number; w: number; h: number; r: number; fill: string; edge?: number; className?: string }) {
  return (
    <g className={className}>
      <rect x={x} y={y} width={w} height={h} rx={r} fill={fill} />
      <path fill="rgb(0 0 0 / .17)" d={`M${x} ${y + h - r - edge}v${edge}a${r} ${r} 0 0 0 ${r} ${r}h${w - 2 * r}a${r} ${r} 0 0 0 ${r} ${-r}v${-edge}a${r} ${r} 0 0 1 ${-r} ${r}h${-(w - 2 * r)}a${r} ${r} 0 0 1 ${-r} ${-r}Z`} />
    </g>
  )
}

const RINGS = ['#f08a86', '#f4d02c', '#a5d8e0', '#8dbb3b', '#1d8293']
/** The ring stacker from the 8-in-1 set, standing at the bottom left corner given. */
const Stacker = ({ x, y }: { x: number; y: number }) => (
  <g>
    <Slab x={x} y={y - 9} w={56} h={9} r={3} fill="#dcae72" edge={2} />
    {RINGS.map((c, i) => <Slab key={c} x={x + 3 + i * 3.6} y={y - 23 - i * 14.4} w={50 - i * 7.2} h={14.8} r={7.4} fill={c} edge={2.5} />)}
    <circle cx={x + 28} cy={y - 91} r="11" fill="#f0dfae" />
  </g>
)
/** A letter cube from the Word Spelling Game. */
const Cube = ({ x, y, letter, fill, size = 40 }: { x: number; y: number; letter: string; fill: string; size?: number }) => (
  <g>
    <Slab x={x} y={y - size} w={size} h={size} r={7} fill={fill} />
    <text className="drawn-letter" x={x + size / 2} y={y - size * 0.32} fontSize={size * 0.72} textAnchor="middle">{letter}</text>
  </g>
)
const Jigsaw = ({ fill }: { fill: string }) => (
  <path fill={fill} d="M4 0H15a8 8 0 1 1 14 0H40a4 4 0 0 1 4 4V15a8 8 0 1 1 0 14V40a4 4 0 0 1-4 4H29a8 8 0 1 0-14 0H4a4 4 0 0 1-4-4V29a8 8 0 1 0 0-14V4a4 4 0 0 1 4-4Z" />
)
const Mark = () => (
  <>
    <path d="M100.7 200 11 347.3A34 34 0 0 0 40 399H188A34 34 0 0 0 217 347.3L127.3 200Z" fill="#02a5a2" />
    <circle cx="302" cy="119" r="105" fill="#ffbf05" />
    <rect x="13" y="13" width="208" height="212" rx="40" fill="#fa4b4d" />
  </>
)
const Scene = ({ children }: { children: ReactNode }) => <svg className="scene" viewBox="0 0 300 210" aria-hidden="true">{children}</svg>

/** Three toys drop into the basket. */
export const ChooseScene = () => (
  <Scene>
    <path className="basket-handle" d="M35 128C35 16 173 16 173 128" />
    <g className="drop one"><Stacker x={42} y={152} /></g>
    <g className="drop two"><g transform="translate(131 72) rotate(12)"><Jigsaw fill="#e8628f" /></g></g>
    <g className="drop three"><g transform="rotate(-6 118 100)"><Cube x={94} y={126} letter="p" fill="#f0592a" size={46} /></g></g>
    <g className="squash"><g transform="translate(4.8 34.9) scale(3.1)"><BasketBody /></g></g>
  </Scene>
)

const rows = [
  <rect key="a" width="16" height="16" rx="4" fill="#fa4b4d" />,
  <circle key="b" cx="8" cy="8" r="8" fill="#ffbf05" />,
  <path key="c" d="M6.5 1.8a1.8 1.8 0 0 1 3 0l6.2 11.3a1.8 1.8 0 0 1-1.5 2.7H1.8a1.8 1.8 0 0 1-1.5-2.7Z" fill="#02a5a2" />,
]
/** The order form fills itself in and lands in a chat, and the shop answers with the total. */
export const SendScene = ({ total }: { total: number }) => (
  <Scene>
    <Slab x={52} y={6} w={122} h={204} r={20} fill="#001d47" edge={0} />
    <rect x="59" y="14" width="108" height="184" rx="13" fill="#dfeef0" />
    <g transform="translate(69 22) scale(.043)"><Mark /></g>
    <rect x="93" y="27" width="46" height="7" rx="3.5" fill="#001d47" />
    <g className="form">
      <path d="M92 48h132a8 8 0 0 1 8 8v92a8 8 0 0 1-8 8H92a8 8 0 0 1-8-8V56a8 8 0 0 1 8-8Z" fill="#e2c79c" />
      <path d="M92 44h132a8 8 0 0 1 8 8v91a8 8 0 0 1-8 8H92a8 8 0 0 1-8-8V52a8 8 0 0 1 8-8Z" fill="#fff" />
      {rows.map((shape, i) => (
        <g key={i} transform={`translate(98 ${58 + i * 28})`} style={{ '--i': i } as React.CSSProperties}>
          {shape}
          <path className="written" d={`M27 8H${[88, 74, 82][i]}`} pathLength="1" />
          <path className="ticked" d="m103 8.5 5.5 5.5L119 3" pathLength="1" />
        </g>
      ))}
    </g>
    <g className="reply">
      <path d="M22 160h72a15 15 0 0 1 15 15v2a15 15 0 0 1-15 15H20l-12 7 3-13a15 15 0 0 1-4-10v-1a15 15 0 0 1 15-15Z" fill="#0866ff" />
      <text className="drawn-total" x="58" y="183" textAnchor="middle"><tspan>₱</tspan>{total}</text>
    </g>
  </Scene>
)

/** The packed bag, and a peso coin that rolls up to it. */
export const GetScene = () => (
  <Scene>
    <path d="M90 64c0-46 46-46 46 0" fill="none" stroke="#9c6a33" strokeWidth="6" />
    <g className="peek"><Stacker x={112} y={120} /></g>
    <g className="peek"><Cube x={27} y={73} letter="a" fill="#5fb3a5" size={42} /></g>
    <Slab x={22} y={62} w={150} h={148} r={5} fill="#e3bd84" edge={5} />
    <path d="M144 62h23a5 5 0 0 1 5 5v138a5 5 0 0 1-5 5h-23Z" fill="#c99a5b" />
    <path d="M76 80c0-52 46-52 46 0" fill="none" stroke="#b67f42" strokeWidth="6" strokeLinecap="round" />
    <g transform="translate(50 112) scale(.165)"><Mark /></g>
    <g className="coin-in"><g className="coin-roll">
      <circle cx="214" cy="180" r="30" fill="#e0a100" />
      <circle cx="214" cy="180" r="24" fill="#ffbf05" />
      <text className="drawn-total coin" x="214" y="192" textAnchor="middle">₱</text>
    </g></g>
  </Scene>
)

const SHAPES = [
  <rect key="1" x="1" y="1" width="34" height="34" rx="8" fill="#fa4b4d" />,
  <circle key="2" cx="18" cy="18" r="17.5" fill="#ffbf05" />,
  <path key="3" d="M14.8 3a3.7 3.7 0 0 1 6.4 0l14 25.3a4.2 4.2 0 0 1-3.7 6.2H4.5a4.2 4.2 0 0 1-3.7-6.2Z" fill="#02a5a2" />,
]
/** 1, 2 and 3 on the logo's square, circle and triangle. */
export const StepNumber = ({ n }: { n: 1 | 2 | 3 }) => (
  <svg viewBox="0 0 36 36" aria-hidden="true">{SHAPES[n - 1]}<text x="18" y={n === 3 ? 29 : 24.7}>{n}</text></svg>
)

/** The wooden clock from the 8-in-1 set, at closing time. */
export const ClockArt = ({ hour }: { hour: number }) => (
  <svg viewBox="0 0 56 56" aria-hidden="true">
    <circle cx="28" cy="29" r="26" fill="#b88743" />
    <circle cx="28" cy="27" r="26" fill="#e3bd84" />
    <circle cx="28" cy="27" r="19" fill="#fffdf8" />
    <path d="M28 27V14" stroke="#001d47" strokeWidth="4.5" strokeLinecap="round" />
    <path d="M28 27v-8.5" stroke="#fa4b4d" strokeWidth="4.5" strokeLinecap="round" transform={`rotate(${(hour % 12) * 30} 28 27)`} />
  </svg>
)
/** A toy truck made of the logo's shapes. */
export const TruckArt = () => (
  <svg viewBox="0 0 74 56" aria-hidden="true">
    <Slab x={2} y={8} w={42} h={36} r={7} fill="#fa4b4d" />
    <path d="M46 18h13.5a5 5 0 0 1 4.2 2.3l7 10.7a7 7 0 0 1 1.1 3.8V39a5 5 0 0 1-5 5H46Z" fill="#02a5a2" />
    <path d="M52 23.5h6.2a2 2 0 0 1 1.7 1l3.6 6.5H52Z" fill="#dff3f2" />
    {[17, 57].map((x) => <g key={x}><circle cx={x} cy="45" r="9" fill="#001d47" /><circle cx={x} cy="45" r="3.5" fill="#ffbf05" /></g>)}
  </svg>
)
/** A letter cube with a plaster on it. */
export const MendedArt = () => (
  <svg viewBox="0 0 56 56" aria-hidden="true">
    <Slab x={5} y={6} w={46} h={48} r={9} fill="#ffbf05" />
    <path d="M34 6 28 17l8 7-7 9" fill="none" stroke="#001d47" strokeWidth="2.5" strokeLinejoin="round" strokeLinecap="round" />
    <g transform="rotate(-28 28 31)">
      <rect x="3" y="23" width="50" height="16" rx="8" fill="#f3ddb6" />
      <rect x="19" y="23" width="18" height="16" fill="#fffdf8" />
      <path d="M24 28.5h.01M32 28.5h.01M24 33.5h.01M32 33.5h.01" stroke="#c99a5b" strokeWidth="3" strokeLinecap="round" />
    </g>
  </svg>
)
