import React from 'react';
import { Easing, interpolate } from 'remotion';
import { to2DigitPrefCode } from '@stats47/area/area-code';
import { BUZZ_MAP_FONT, BUZZ_MAP_THEMES } from '../buzz-map/tokens';
import { CHANGE_TILE_LAYOUT } from '../data-cards/tile-layout';
import { races, type CountRace } from './topics';
import type { StoryData } from './Story';

const { dark: c } = BUZZ_MAP_THEMES;
const numeric = BUZZ_MAP_FONT.familyNum;
const places = [
  { code: '13', name: '東京', color: c.ink },
  { code: '27', name: '大阪', color: c.accentInfra },
  { code: '41', name: '佐賀', color: c.accentSocial },
];

export type Snapshot = { year: number; values: Record<string, number> };
function standings({ values }: Snapshot, selection = places) {
  return selection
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

// Hold the third observation through the 5s review stop. Original trials retain their timing.
const raceTime = (t: number, revised?: boolean) =>
  revised
    ? interpolate(t, [0.55, 3.75, 5.95, 7.35, 8.75], [0, 3.2, 4.8, 6.4, 8], {
        extrapolateLeft: 'clamp',
        extrapolateRight: 'clamp',
      })
    : Math.max(0, t - 0.55);
export function raceCaption(data: StoryData, t: number) {
  if (!data.countRace || !data.history || t < 1.6) return data.headline;
  const history = data.history;
  const { i, k } = time(raceTime(t, data.revised), history.length);
  const current = k < 0.5 ? i : i + 1;
  const areas = races[data.countRace].areas;
  const leader = (s: Snapshot) =>
    areas.reduce((best, p) =>
      s.values[p[0]] > s.values[best[0]] ? p : best
    )[1];
  const name = leader(history[current]);
  if (data.revised) {
    if (!current) return data.headline;
    if (data.countRace === 'number-of-simple-lodging-facilities') {
      if (current === 2) return '沖縄・京都に続き長野３位';
      if (current === 3) return '長野が３位から首位に復帰';
    }
    if (current === history.length - 1)
      return history[current].year + '年度の首位は' + name;
  }
  if (!current) return data.question;
  const previous = leader(history[current - 1]);
  if (previous !== name) return name + 'が' + previous + 'を逆転';
  if (current === history.length - 1)
    return history[current].year + '年度は' + name + 'が１位';
  const [code, place] = areas[0];
  const values = history[current].values;
  const rank = 1 + Object.values(values).filter((v) => v > values[code]).length;
  return place + 'の全国順位は' + rank + '位';
}

// Only bars move across rows. Hide the affected labels before a bar enters the next label's space.
function MovingBars({
  history,
  t,
  countRace,
  revised,
}: {
  revised?: boolean;
  history: Snapshot[];
  t: number;
  countRace?: CountRace;
}) {
  const profile = countRace ? races[countRace] : null;
  const selection = profile
    ? profile.areas.map(([code, name], i) => ({
        code,
        name,
        color: places[i].color,
      }))
    : places;
  const max = profile
    ? Math.ceil(
        Math.max(...history.flatMap((s) => Object.values(s.values))) / 500
      ) * 500
    : 100;
  const { i, k } = time(t, history.length);
  const j = Math.min(i + 1, history.length - 1);
  const now = standings(history[i], selection),
    next = standings(history[j], selection);
  const active = k < 0.5 ? i : j;
  const fixed = k < 0.5 ? now : next;
  const alpha = revised ? 1 : Math.max(0, 1 - Math.min(k, 1 - k) / 0.15);
  // Keep regions on fixed rows in the revised edition. Ranks and values change with the year.
  const lanes = (rows: typeof fixed) =>
    revised
      ? selection.map((area) => rows.find((p) => p.code === area.code)!)
      : rows;
  const from = lanes(now),
    to = lanes(next);
  const focus = fixed.find((p) => p.code === selection[0].code)!;
  const rival = focus.rank === 1 ? fixed[1] : focus;
  const gap = (fixed[0].value - rival.value).toLocaleString('ja-JP');
  const lane = (m: number) => 525 + 224 * m;
  return (
    <>
      <text x={68} y={403} fontSize={106}>
        {history[active].year}年度
      </text>
      {revised && profile ? (
        <g opacity={alpha}>
          <rect
            x={612}
            y={298}
            width={388}
            height={122}
            rx={22}
            fill={c.accentInfra}
          />
          <text x={806} y={378} textAnchor="middle" fontSize={57} fill={c.sea}>
            {gap}
            {profile.displayUnit}差
          </text>
        </g>
      ) : (
        <g transform="translate(690 367)">
          <path d="M0 0H285" stroke={c.landLine} strokeWidth={5} />
          {history.map((s, m) => (
            <circle
              key={s.year}
              cx={(285 * m) / (history.length - 1)}
              r={m === active ? 16 : 8}
              fill={m === active ? c.accentInfra : m < active ? c.ink : c.ink2}
            />
          ))}
        </g>
      )}
      {profile && (
        <>
          <text x={68} y={244} fontSize={41} fill={c.ink2}>
            {profile.title}（{profile.displayUnit}）
            {revised
              ? '　' + fixed[0].name + '・' + rival.name + 'の差'
              : 'と全国順位'}
          </text>
          <path d="M68 1146H1012" stroke={c.landLine} strokeWidth={3} />
          {revised ? (
            <g>
              <text x={68} y={1224} fontSize={43}>
                {focus.name}の順位
              </text>
              {history.map((s, n) => {
                const rank = standings(s, selection).find(
                  (p) => p.code === focus.code
                )!.rank;
                return (
                  <g
                    key={s.year}
                    transform={'translate(' + (352 + 118 * n) + ' 1208)'}
                  >
                    <rect
                      x={-51}
                      y={-43}
                      width={102}
                      height={78}
                      rx={14}
                      fill={n === active ? c.accentInfra : c.land}
                    />
                    <text
                      textAnchor="middle"
                      y={13}
                      fontSize={40}
                      fill={n === active ? c.sea : c.ink}
                    >
                      {n <= active ? rank + '位' : '？'}
                    </text>
                  </g>
                );
              })}
            </g>
          ) : (
            <text x={68} y={1227} fontSize={50} opacity={alpha}>
              {fixed[0].name}が首位　２位と
              <tspan fill={c.accentInfra}>
                {(fixed[0].value - fixed[1].value).toLocaleString('ja-JP')}
                {profile.displayUnit}差
              </tspan>
            </text>
          )}
        </>
      )}
      {lanes(fixed).map((p, m) => {
        const swap = now[m].code !== next[m].code;
        return (
          <g key={m} transform={`translate(70 ${lane(m)})`} fill={p.color}>
            <rect width={935} height={57} y={34} rx={9} fill={c.land} />
            {revised && p.rank === 1 && (
              <rect
                x={195}
                y={-64}
                width={157}
                height={85}
                rx={16}
                fill={p.color}
              />
            )}
            <text fontSize={62} opacity={swap ? alpha : 1}>
              {p.name}
              <tspan
                x={208}
                opacity={alpha}
                fill={revised && p.rank === 1 ? c.sea : undefined}
              >
                {p.rank}位
              </tspan>
            </text>
            <text
              x={935}
              textAnchor="end"
              fontFamily={numeric}
              fontSize={76}
              opacity={alpha}
            >
              {profile
                ? p.value.toLocaleString('ja-JP')
                : p.value.toFixed(1) + '%'}
            </text>
          </g>
        );
      })}
      {from.map((p, m) => {
        const dest = to.findIndex((q) => q.code === p.code);
        const v = p.value + (to[dest].value - p.value) * k;
        return (
          <rect
            key={p.code}
            x={70}
            y={lane(m + (dest - m) * k) + 34}
            rx={9}
            width={(935 * v) / max}
            height={57}
            fill={p.color}
            stroke={c.sea}
            strokeWidth={3}
          />
        );
      })}
    </>
  );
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
  const { i } = time(t, history.length);
  const first = history[0],
    last = history[history.length - 1];
  const start = standings(first),
    finish = standings(last);
  const tokyo = places[0];
  const tokyoRank = finish.find((p) => p.code === tokyo.code)!.rank;
  const delta = last.values[tokyo.code] - first.values[tokyo.code];
  return (
    <>
      <text x={68} y={244} fontSize={39} fill={c.ink2}>
        市町村道の舗装率と全国順位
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
          {start.map((p, m) => {
            const a = 560 + m * 240,
              b = 560 + finish.findIndex((q) => q.code === p.code) * 240;
            return (
              <g key={p.code} fill={p.color}>
                <path
                  d={`M406 ${a} C510 ${a} 563 ${b} 640 ${b}`}
                  fill="none"
                  stroke={c.sea}
                  strokeWidth={28}
                />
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
        <MovingBars history={history} t={t} />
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
              {p.name} {finish.find((q) => q.code === p.code)!.rank}位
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
      <path d="M68 1146H1012" stroke={c.landLine} strokeWidth={3} />
      {design === 'bars' && i < history.length - 1 ? (
        <text x={68} y={1227} fontSize={46} fill={c.ink2}>
          東京の舗装率　{first.year}年度 {first.values[tokyo.code].toFixed(1)}%
        </text>
      ) : (
        <text x={68} y={1227} fontSize={52}>
          東京　
          <tspan fill={c.accentInfra}>
            {delta >= 0 ? '+' : ''}
            {delta.toFixed(1)}ポイント
          </tspan>
          <tspan x={715}>
            {start.find((p) => p.code === tokyo.code)!.rank}位 → {tokyoRank}位
          </tspan>
        </text>
      )}
    </>
  );
}

export function History({ data, t }: { data: StoryData; t: number }) {
  const history = data.history!;
  if (data.countRace)
    return (
      <MovingBars
        history={history}
        t={raceTime(t, data.revised)}
        countRace={data.countRace}
        revised={data.revised}
      />
    );
  if (data.series === 'race')
    return <Race history={history} design={data.design} t={t} />;
  const { i } = time(t, history.length);
  const pair = data.design === 'pair';
  const high = c.accentInfra,
    low = c.land;
  return (
    <>
      <text x={68} y={249} fontSize={38}>
        市町村道の舗装率
      </text>
      {[
        ['80%以上', high],
        ['80%未満', low],
      ].map(([label, color], m) => (
        <g key={label} transform={`translate(${466 + m * 285} 215)`}>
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
              <text x={68} y={pair ? 446 : 411} fontSize={pair ? 68 : 84}>
                {year}年度
              </text>
              <text x={68} y={pair ? 589 : 565} fontSize={51}>
                <tspan fill={high} fontFamily={numeric} fontSize={142}>
                  {Object.values(values).filter((v) => v >= 80).length}
                </tspan>{' '}
                ／ 47
              </text>
              <text x={70} y={pair ? 681 : 654} fontSize={38}>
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
            <rect
              width={140}
              height={10}
              rx={5}
              fill={m <= i ? high : c.land}
            />
            {m === i && (
              <circle cx={70} cy={5} r={13} stroke={c.sea} strokeWidth={3} />
            )}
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
