import React from 'react';
import {
  Composition,
  getInputProps,
  registerRoot,
  cancelRender,
} from 'remotion';
import { BUZZ_MAP_THEMES } from '../buzz-map/tokens';
import { useBuzzMapFonts } from '../buzz-map/useBuzzMapFonts';
import { labelDefects } from './legibility';
import { computeBuzzMapGeo } from '../buzz-map/geo';
import { PREFECTURE_COUNT } from '@stats47/area';
// 地図と統計は同じ都道府県コードで照合する。
const c = BUZZ_MAP_THEMES.dark;
export type MapInput = {
  japan: Parameters<typeof computeBuzzMapGeo>[0];
  title: string;
  period: string;
  source: string;
  ranks: Record<string, number>;
  top: { name: string; value: string }[];
};
function NextMap({ japan, title, period, source, ranks, top }: MapInput) {
  const geo = computeBuzzMapGeo(japan, null, {
    level: 'pref',
    ratio: '45',
    type: 'A',
    insetBox: { x: 64, y: 674, width: 275, height: 162 },
  });
  const shapes = [...geo.mainland, ...(geo.inset ?? [])];
  const ready = useBuzzMapFonts();
  const ref = React.useRef<SVGSVGElement>(null);
  React.useLayoutEffect(() => {
    if (!ready || !ref.current) return;
    const issues = labelDefects(ref.current);
    if (issues.length) cancelRender(new Error(issues.join(' ')));
  }, [ready]);
  if (!ready) return null;
  if (
    new Set(shapes.map((s) => s.code)).size !== PREFECTURE_COUNT ||
    shapes.some((s) => !s.d || !ranks[s.code])
  )
    throw Error('県境と統計の対応を確認');
  const colors = ['#ffc467', '#67dbbc', '#5082b6', '#344a65'];
  return (
    <svg
      ref={ref}
      width={1080}
      height={1350}
      style={{ background: c.sea, fontFamily: 'BuzzMapSans', fontWeight: 700 }}
      fill={c.ink}
    >
      <rect width={1080} height={12} fill={colors[1]} />
      <text x={56} y={84} fontSize={38} fill={colors[1]}>
        {period}　／　47都道府県
      </text>
      <text
        x={50}
        y={188}
        fontSize={Math.min(79, Math.floor(967 / title.length))}
      >
        {title}
      </text>
      {shapes.map(({ d, code }, i) => (
        <path
          key={i}
          d={d}
          stroke={c.sea}
          strokeWidth={1.7}
          fill={
            colors[
              ranks[code] === 1
                ? 0
                : ranks[code] <= 10
                  ? 1
                  : ranks[code] <= 25
                    ? 2
                    : 3
            ]
          }
        />
      ))}
      {top.map(({ name, value }, i) => (
        <g key={name} transform={'translate(60 ' + (290 + i * 125) + ')'}>
          <text fontSize={38} fill={colors[Number(i > 0)]}>
            {i + 1}位　{name}
          </text>
          <text y={61} fontSize={52}>
            {value}
          </text>
        </g>
      ))}
      {['1位', '2〜10位', '11〜25位', '26位以下'].map((name, i) => (
        <g key={name} transform={'translate(' + (54 + i * 239) + ' 1197)'}>
          <rect width={33} height={33} rx={5} y={-29} fill={colors[i]} />
          <text x={46} fontSize={33}>
            {name}
          </text>
        </g>
      ))}
      <text x={54} y={1264} fontSize={32} fill={c.ink2}>
        {source}　／　地図　国土数値情報を加工
      </text>
      <text x={54} y={1314} fontSize={31} fill={c.ink2}>
        統計で見る都道府県　 @stats47jp373
      </text>
    </svg>
  );
}
registerRoot(() => (
  <Composition
    id="NextMap"
    component={NextMap}
    width={1080}
    height={1350}
    fps={30}
    durationInFrames={1}
    defaultProps={getInputProps<MapInput>()}
  />
));
