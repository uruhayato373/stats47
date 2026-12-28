// 「実物の量」の型で並べる絵。1つ分の絵と、その幅・高さ。
import React from 'react';

const line = { strokeWidth: 2.5, strokeLinejoin: 'round', strokeLinecap: 'round' } as const;
export const COUNT_ICONS = {
  gyoza: [70, 48, <><path d="M2 36C6 10 24 2 35 2S64 10 68 36C56 46 14 46 2 36Z" fill="#f3d9a4" stroke="#a86a2c" {...line} /><path d="M8 38C20 45 50 45 62 38C52 32 18 32 8 38Z" fill="#c9833a" /><path d="M17 12L21 22M28 5L30 17M42 5L40 17M53 12L49 22" stroke="#a86a2c" {...line} /></>],
  tank: [52, 64, <><path d="M6 20Q6 14 12 14H40Q46 14 46 20V56Q46 62 40 62H12Q6 62 6 56Z" fill="#d8342c" stroke="#8f1d18" {...line} /><path d="M14 14V8H30V14" fill="none" stroke="#8f1d18" {...line} strokeWidth={4} /><rect x={34} y={5} width={10} height={9} rx={2} fill="#fff" stroke="#8f1d18" {...line} /><path d="M14 28L38 52M38 28L14 52" stroke="#8f1d18" {...line} /></>],
  shumai: [56, 48, <><path d="M8 18Q4 44 14 45H42Q52 44 48 18Z" fill="#f7e3b4" stroke="#b08038" {...line} /><path d="M8 18Q12 8 28 8T48 18Q40 25 28 25T8 18Z" fill="#dca06a" stroke="#b08038" {...line} /><path d="M16 28V40M28 30V42M40 28V40" stroke="#b08038" {...line} /><circle cx={28} cy={15} r={6} fill="#58a13c" /></>],
  castella: [58, 48, <><path d="M5 8H53V43H5Z" fill="#f8cf55" stroke="#8a4a16" {...line} /><path d="M5 5H53V15H5Z" fill="#8a4a16" /><path d="M5 40H53V45H5Z" fill="#b8692a" /></>],
  udon: [66, 48, <><ellipse cx={33} cy={25} rx={29} ry={19} fill="#fff" stroke="#9a8a6a" {...line} /><path d="M10 22Q22 8 40 13T56 28M14 32Q24 18 40 22T50 34M22 38Q30 28 42 32" fill="none" stroke="#9a8a6a" {...line} /></>],
  peach: [54, 54, <><path d="M27 12C44 4 52 20 48 32C44 44 34 50 27 51C20 50 10 44 6 32C2 20 10 4 27 12Z" fill="#ffab9f" stroke="#c9545a" {...line} /><path d="M27 12C22 24 23 36 27 47" fill="none" stroke="#c9545a" {...line} /><path d="M28 11C32 1 42 1 46 5C42 13 34 13 28 11Z" fill="#5aa04a" /></>],
  clam: [56, 48, <><path d="M4 32C6 12 20 4 28 4S50 12 52 32C44 45 12 45 4 32Z" fill="#4b4a3a" stroke="#201f18" {...line} /><path d="M12 32C14 20 22 13 28 13S42 20 44 32M20 34C21 27 25 23 28 23S35 27 36 34" fill="none" stroke="#a9a57e" {...line} /></>],
  bonito: [64, 44, <><path d="M4 30L20 8H60L46 38H8Q3 36 4 30Z" fill="#a3202e" stroke="#5d0f18" {...line} /><path d="M20 8H60L57 15H15Z" fill="#3b3f4a" /><path d="M16 24H46M13 31H42" stroke="#d8606a" {...line} /></>],
  pear: [54, 54, <><circle cx={27} cy={31} r={21} fill="#d9c25a" stroke="#8f7826" {...line} /><path d="M27 11V3" stroke="#6b4a1f" {...line} strokeWidth={4} /><path d="M18 26h1M34 23h1M26 35h1M37 36h1M17 39h1" stroke="#8f7826" {...line} strokeWidth={3.5} /></>],
  apple: [54, 54, <><path d="M27 15C38 7 51 14 49 30C47 43 37 52 27 48C17 52 7 43 5 30C3 14 16 7 27 15Z" fill="#d8322c" stroke="#8a1a17" {...line} /><path d="M27 15Q27 7 31 3" fill="none" stroke="#6b4a1f" {...line} strokeWidth={4} /><path d="M13 24Q14 19 18 18" fill="none" stroke="#ffb5ab" {...line} strokeWidth={4} /></>],
  mandarin: [62, 60, <><path d="M22 10L31 16L40 10L38 18Q58 24 56 44Q54 57 31 57T6 44Q4 24 24 18Z" fill="#ffe3bd" stroke="#c26a12" {...line} />{[[20, 32], [36, 31], [28, 45], [44, 44], [14, 45]].map(([x, y]) => <circle key={x} cx={x} cy={y} r={8} fill="#f58a1f" stroke="#c26a12" strokeWidth={1.5} />)}</>],
  milk: [42, 60, <><path d="M6 22L12 8H30L36 22V57H6Z" fill="#fff" stroke="#2a62a8" {...line} /><path d="M6 34H36V48H6Z" fill="#3f86d6" /><path d="M6 22H36M12 8V3H30V8" fill="none" stroke="#2a62a8" {...line} /></>],
  bread: [54, 48, <><path d="M9 44V24C-1 16 6 4 18 4H36C48 4 55 16 45 24V44Z" fill="#fbe7bf" stroke="#a8652a" {...line} strokeWidth={4.5} /></>],
  tofu: [58, 44, <><path d="M4 16L18 5H54L42 16Z" fill="#fff" stroke="#8d99a3" {...line} /><path d="M4 16H42V40H4Z" fill="#f7f9fa" stroke="#8d99a3" {...line} /><path d="M42 16L54 5V29L42 40Z" fill="#dfe6ea" stroke="#8d99a3" {...line} /></>],
  rice: [52, 62, <><path d="M8 8H44L46 58H6Z" fill="#f4ead0" stroke="#8b6b2e" {...line} /><path d="M8 16H44" stroke="#8b6b2e" {...line} /><circle cx={26} cy={37} r={13} fill="#c8322b" /><path d="M26 29V45M18 37H34M20 31L32 43M32 31L20 43" stroke="#fff" {...line} /></>],
  bottle: [36, 84, <><path d="M13 4H23V24Q31 30 31 40V80H5V40Q5 30 13 24Z" fill="#7a4a22" stroke="#3f230c" {...line} /><rect x={6} y={46} width={24} height={22} fill="#f7ecd2" /><rect x={12} y={3} width={12} height={7} fill="#d9b04a" /></>],
  pump: [58, 62, <><rect x={6} y={6} width={30} height={52} rx={4} fill="#e8502a" stroke="#8c2a10" {...line} /><rect x={12} y={13} width={18} height={14} fill="#fff" /><path d="M36 34H42V46Q42 52 47 52T52 46V22L44 13" fill="none" stroke="#333" {...line} strokeWidth={3.5} /></>],
} as const satisfies Record<string, readonly [number, number, React.ReactNode]>;
export type CountIcon = keyof typeof COUNT_ICONS;
