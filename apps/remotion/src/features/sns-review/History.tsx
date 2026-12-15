import React from 'react';
import { Easing, interpolate } from 'remotion';
import { to2DigitPrefCode } from '@stats47/area/area-code';
import { BUZZ_MAP_FONT, BUZZ_MAP_THEMES } from '../buzz-map/tokens';
import { CHANGE_TILE_LAYOUT } from '../data-cards/tile-layout';
import type { StoryData } from './Story';

const { dark: c } = BUZZ_MAP_THEMES;
const numeric = BUZZ_MAP_FONT.familyNum;
const places = [
  { code: '13', name: '東京', color: c.ink },
  { code: '27', name: '大阪', color: c.accentInfra },
  { code: '41', name: '佐賀', color: c.accentSocial },
];
const saga = places[2];
export type Snapshot = { year: number; values: Record<string, number> };
function standings({ values }: Snapshot) {
  return places
    .map((p) => ({
      ...p,
      value: values[p.code],
      rank: 1 + Object.values(values).filter((n) => n > values[p.code]).length,
    }))
    .sort((a, b) => b.value - a.value);
}
function time(t: number, length: number) {
  // Hold observed years. Motion between them only moves bars, never invents values or ranks.
  const phase = (t * (length - 1)) / 8;
  const i = Math.min(length - 1, Math.floor(phase));
  const k = interpolate(phase - i, [0.65, 1], [0, 1], {
    extrapolateLeft: 'clamp',
    easing: Easing.inOut(Easing.cubic),
  });
  return { i, k: i === length - 1 ? 0 : k };
}

function Race({
  history,
  design,
  t,
}: {
  history: Snapshot[];
  design?: string;
  t: number;
}) {
  const { i, k } = time(t, history.length);
  const first = history[0],
    last = history[history.length - 1];
  const now = standings(history[i]),
    next = standings(history[Math.min(i + 1, history.length - 1)]);
  return (
    <>
      <text x={68} y={244} fontSize={39} fill={c.ink2}>
        市町村道の舗装率　全国順位と割合
      </text>
      {design === 'ends' ? (
        <>
          {[first, last].map((s, j) => (
            <g
              key={s.year}
              transform={`translate(${j ? 815 : 235} 0)`}
              textAnchor="middle"
            >
              <text y={390} fontSize={56}>
                {s.year}年度
              </text>
              {standings(s).map((p, m) => (
                <g
                  key={p.code}
                  fill={p.color}
                  transform={`translate(0 ${535 + m * 240})`}
                >
                  <text fontSize={57}>
                    {p.name}　{p.rank}位
                  </text>
                  <text fontSize={64} y={80} fontFamily={numeric}>
                    {p.value.toFixed(1)}%
                  </text>
                </g>
              ))}
            </g>
          ))}
          {standings(first).map((p, m) => {
            const a = 560 + m * 240,
              b =
                560 + standings(last).findIndex((q) => q.code === p.code) * 240;
            return (
              <g key={p.code} fill={p.color}>
                <path
                  d={`M406 ${a} C510 ${a} 563 ${b} 640 ${b}`}
                  fill="none"
                  stroke={p.color}
                  strokeWidth={12}
                />
                <circle cx={406} cy={a} r={13} />
                <circle cx={640} cy={b} r={13} />
              </g>
            );
          })}
        </>
      ) : design === 'bars' ? (
        <>
          <text x={68} y={403} fontSize={106} opacity={1 - k}>
            {history[i].year}年度
          </text>
          {now.map((p, m) => {
            const j = next.findIndex((q) => q.code === p.code);
            const v = p.value + (next[j].value - p.value) * k;
            return (
              <g
                key={p.code}
                transform={`translate(70 ${525 + 224 * (m + (j - m) * k)})`}
                fill={p.color}
                opacity={1 - 1.6 * k * (1 - k)}
              >
                <text fontSize={58}>
                  {p.name}
                  <tspan x={225} opacity={1 - k}>
                    {p.rank}位
                  </tspan>
                </text>
                <text
                  x={935}
                  textAnchor="end"
                  fontFamily={numeric}
                  fontSize={74}
                  opacity={1 - k}
                >
                  {p.value.toFixed(1)}%
                </text>
                <rect width={935} height={57} y={34} rx={9} fill={c.land} />
                <rect width={9.35 * v} height={57} y={34} rx={9} />
              </g>
            );
          })}
        </>
      ) : (
        <>
          {places.map((p, m) => (
            <text
              key={p.code}
              x={142 + 300 * m}
              y={374}
              fontSize={49}
              fill={p.color}
            >
              {p.name} {standings(last).find((q) => q.code === p.code)!.rank}位
            </text>
          ))}
          <text x={142} y={436} fontSize={34} fill={c.ink2}>
            順位は{last.year}年度
          </text>
          {[40, 60, 80, 100].map((v) => (
            <g key={v} transform={`translate(0 ${1340 - 8.5 * v})`}>
              <path d="M165 0H990" stroke={c.landLine} strokeWidth={3} />
              <text x={145} y={14} fill={c.ink2} fontSize={37} textAnchor="end">
                {v}%
              </text>
            </g>
          ))}
          {places.map((p) => {
            const points = history.map((s) => [
              172 + (803 * (s.year - first.year)) / (last.year - first.year),
              1340 - 8.5 * s.values[p.code],
            ]);
            return (
              <g key={p.code}>
                <polyline
                  points={points.join(' ')}
                  stroke={p.color}
                  strokeWidth={9}
                  fill="none"
                />
                {points.map(([x, y], m) => (
                  <circle
                    key={m}
                    cx={x}
                    cy={y}
                    r={13}
                    stroke={c.sea}
                    strokeWidth={4}
                    fill={p.color}
                  />
                ))}
              </g>
            );
          })}
          {history.map((s) => (
            <text
              key={s.year}
              x={172 + (803 * (s.year - first.year)) / (last.year - first.year)}
              y={1110}
              fontFamily={numeric}
              fontSize={40}
              textAnchor="middle"
            >
              {s.year}
            </text>
          ))}
        </>
      )}
      <text x={68} y={1210} fontSize={45} fill={c.accentSocial}>
        {design === 'bars' && i < history.length - 1
          ? '舗装率（０〜100%）'
          : `佐賀の全国順位　${standings(first).find((p) => p.code === saga.code)!.rank}位 → ${standings(last).find((p) => p.code === saga.code)!.rank}位`}
      </text>
    </>
  );
}

export function History({ data, t }: { data: StoryData; t: number }) {
  const history = data.history!;
  if (data.series === 'race')
    return <Race history={history} design={data.design} t={t} />;
  const { i } = time(t, history.length);
  const pair = data.design === 'pair';
  const high = c.accentInfra,
    low = c.land;
  return (
    <>
      <text x={68} y={249} fontSize={41}>
        市町村道
      </text>
      {[
        ['80%以上', high],
        ['80%未満', low],
      ].map(([label, color], m) => (
        <g key={label} transform={`translate(${375 + m * 317} 215)`}>
          <rect width={37} height={37} rx={6} fill={color} stroke={c.ink2} />
          <text x={56} y={34} fontSize={40}>
            {label}
          </text>
        </g>
      ))}
      {(pair ? [history[0], history.at(-1)!] : [history[i]]).map(
        ({ year, values }, m) => {
          const paint = (code: string) => (values[code] >= 80 ? high : low);
          return (
            <g
              key={year}
              transform={pair ? `translate(0 ${m * 455})` : undefined}
            >
              {data.design === 'tiles' ? (
                <g transform="translate(116 311)">
                  {CHANGE_TILE_LAYOUT.map(([code, x, y]) => {
                    const id = to2DigitPrefCode(code);
                    return (
                      <g key={id} transform={`translate(${70 * x} ${68 * y})`}>
                        <rect
                          width={66}
                          height={64}
                          rx={9}
                          fill={paint(id)}
                          stroke={c.ink2}
                        />
                        <text
                          x={33}
                          y={44}
                          fontSize={30}
                          textLength={
                            data.names![id].length > 2 ? 61 : undefined
                          }
                          lengthAdjust="spacingAndGlyphs"
                          textAnchor="middle"
                          fill={values[id] >= 80 ? c.sea : c.ink}
                        >
                          {data.names![id]}
                        </text>
                      </g>
                    );
                  })}
                </g>
              ) : (
                <g
                  transform={
                    pair
                      ? 'translate(505 201) scale(.47)'
                      : 'translate(55 84) scale(.89)'
                  }
                >
                  {data.paths.map((p, j) => (
                    <path
                      key={j}
                      transform={
                        p.inset && !pair ? 'translate(710 655)' : undefined
                      }
                      d={p.d}
                      stroke={c.ink2}
                      strokeWidth={pair ? 3 : 1.6}
                      fill={paint(p.code!)}
                    />
                  ))}
                </g>
              )}
              {data.design === 'shape' && (
                <g transform="translate(716 902)">
                  <rect
                    width={250}
                    height={173}
                    rx={12}
                    stroke={c.landLine}
                    fill="none"
                  />
                  <text x={16} y={43} fontSize={32}>
                    沖縄
                  </text>
                </g>
              )}
              <text x={68} y={pair ? 446 : 411} fontSize={pair ? 63 : 78}>
                {year}年度
              </text>
              <text x={68} y={pair ? 589 : 565} fontSize={51}>
                <tspan fill={high} fontFamily={numeric} fontSize={120}>
                  {Object.values(values).filter((v) => v >= 80).length}
                </tspan>{' '}
                ／ 47
              </text>
              <text x={70} y={pair ? 657 : 626} fontSize={38}>
                ８割以上の都道府県
              </text>
            </g>
          );
        }
      )}
      {pair ? (
        <path d="M68 763H1012" stroke={c.landLine} strokeWidth={3} />
      ) : (
        history.map((s, m) => (
          <g
            key={s.year}
            transform={`translate(${68 + m * 160} 1131)`}
            fill={m === i ? high : c.ink2}
          >
            <rect width={140} height={m === i ? 12 : 4} />
            <text
              x={70}
              y={72}
              fontFamily={numeric}
              fontSize={47}
              textAnchor="middle"
            >
              {s.year}
            </text>
          </g>
        ))
      )}
    </>
  );
}
