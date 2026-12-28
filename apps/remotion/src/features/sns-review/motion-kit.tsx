// 内部見本の共通部品 (色・時間の区切り・見出し・出典)。
import React from 'react';
import { Easing, interpolate } from 'remotion';
import { BUZZ_MAP_THEMES } from '../buzz-map/tokens';
import { INSET } from './inset';

export const FPS = 30;
export const c = BUZZ_MAP_THEMES.dark;
export const gold = '#ffc467';
export const pink = c.accentSocial;
export const blue = c.accentInfra;
export const ramp = (t: number, from: number, to: number, a = 0, b = 1) =>
  interpolate(t, [from, to], [a, b], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: Easing.inOut(Easing.cubic) });
/** from〜to の間だけ見せる。前後は 0.2 秒で切り替える。 */
export const during = (t: number, from: number, to = Infinity) => Math.min(from <= 0 ? 1 : ramp(t, from, from + 0.2), to === Infinity ? 1 : 1 - ramp(t, to - 0.2, to));

export function Title({ lines, opacity = 1, size = 84 }: { lines: React.ReactNode[]; opacity?: number; size?: number }) {
  return (
    <g opacity={opacity}>
      {lines.map((line, i) => (
        <text key={i} x={60} y={270 + i * (size + 24)} fontSize={size}>{line}</text>
      ))}
    </g>
  );
}
export const InsetFrame = ({ opacity = 1 }: { opacity?: number }) => (
  <path d={`M${INSET.x} ${INSET.y + INSET.height}H${INSET.x + INSET.width - 90}L${INSET.x + INSET.width} ${INSET.y + INSET.height - 90}V${INSET.y}`}
    fill="none" stroke={c.ink2} strokeWidth={3} opacity={0.5 * opacity} />
);
export const Source = ({ children }: { children: React.ReactNode }) => (
  <text x={60} y={1590} fontSize={30} fontWeight={400} fill={c.ink2}>{children}</text>
);
