import { History, type Snapshot } from './History';
import React from 'react';
import {
  AbsoluteFill,
  Easing,
  interpolate,
  useCurrentFrame,
  useVideoConfig,
} from 'remotion';
import {
  BUZZ_MAP_FONT,
  BUZZ_MAP_THEMES,
  buzzMapRamp,
} from '../buzz-map/tokens';
import { useBuzzMapFonts } from '../buzz-map/useBuzzMapFonts';

export type StoryData = {
  series: string;
  question: string;
  year: number;
  design?: string;
  history?: Snapshot[];
  names?: Record<string, string>;
  paths: { code?: string; d: string; fill: string; inset: boolean }[];
  values: number[];
  count: number;
  total: number;
};
const { dark, paper } = BUZZ_MAP_THEMES;
const number = BUZZ_MAP_FONT.familyNum;
const pink = dark.accentSocial;
export const ramp = [1, 3, 4, 6].map((i) => buzzMapRamp('dark')[i]);
const ease = (time: number, from: number, to: number) =>
  interpolate(time, [from, to], [0, 1], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
    easing: Easing.inOut(Easing.cubic),
  });

function Food({ values, t }: { values: number[]; t: number }) {
  const cities = ['札幌市', 'さいたま市', '京都市'];
  const colors = [paper.accentInfra, paper.accentSocial];
  const max = Math.ceil(Math.max(...values) / 10000) * 10000;
  return (
    <>
      <g transform="translate(68 275)" fontSize={49}>
        <g stroke={colors[0]} strokeWidth={7} fill={paper.land}>
          <path d="M8 46Q5 24 25 21Q36 1 53 12Q77 7 83 23Q102 27 99 46Z" />
          <path d="M5 46H103Q100 84 64 90H44Q10 84 5 46Z" fill={colors[0]} />
          <path d="M32 95H76" />
        </g>
        <text x={130} y={72} fill={colors[0]}>
          米
        </text>
        <g
          transform="translate(325 0) rotate(9 50 52)"
          stroke={colors[1]}
          strokeWidth={8}
          fill={paper.land}
        >
          <path d="M12 46C-13 -6 115 -6 90 46V94H12Z" fill={colors[1]} />
          <path d="M25 45C5 11 98 11 77 45V81H25Z" stroke="none" />
        </g>
        <text x={460} y={72} fill={colors[1]}>
          パン
        </text>
        <text x={930} y={72} fontSize={37} textAnchor="end">
          年間・円
        </text>
      </g>
      {cities.map((city, i) => (
        <g key={city} transform={`translate(70 ${456 + i * 235})`}>
          <path d="M0 -36H936" stroke={paper.landLine} strokeWidth={2} />
          <text y={62} fontSize={city.length === 5 ? 42 : 51}>
            {city}
          </text>
          {[0, 1].map((j) => {
            const v = values[2 * i + j];
            const show = ease(
              t,
              -0.9 + i * 2.3 + j * 1.05,
              -0.1 + i * 2.3 + j * 1.05
            );
            return (
              <g key={j} transform={`translate(242 ${j * 79})`}>
                <rect width={462} height={49} rx={7} fill={paper.land} />
                <rect
                  width={((462 * v) / max) * show}
                  height={49}
                  rx={7}
                  fill={colors[j]}
                />
                <text
                  x={695}
                  y={43}
                  textAnchor="end"
                  fontFamily={number}
                  fontSize={55}
                  opacity={ease(show, 0.98, 1)}
                >
                  {v.toLocaleString('ja-JP')}
                </text>
              </g>
            );
          })}
        </g>
      ))}
      <g opacity={ease(t, 6, 6.65)}>
        <rect
          x={66}
          y={1135}
          width={948}
          height={103}
          rx={22}
          fill={paper.ink}
        />
        <text
          x={540}
          textAnchor="middle"
          y={1204}
          fill={paper.land}
          fontSize={42}
        >
          ３市でパンが米を上回るのは、さいたま市
        </text>
      </g>
    </>
  );
}

function Difference({ values }: { values: number[] }) {
  return (
    <>
      {['札幌市', 'さいたま市', '京都市'].map((city, i) => {
        const delta = values[2 * i] - values[2 * i + 1];
        const color = delta > 0 ? paper.accentInfra : paper.accentSocial;
        return (
          <g key={city} transform={`translate(68 ${402 + 255 * i})`}>
            <path d="M0 -88H940" stroke={paper.landLine} strokeWidth={3} />
            <text fontSize={56}>{city}</text>
            <text x={932} textAnchor="end" fontSize={59} fill={color}>
              {delta > 0 ? '米' : 'パン'}が多い
            </text>
            <text y={118} fill={color} fontFamily={number} fontSize={108}>
              {Math.abs(delta).toLocaleString('ja-JP')}
              <tspan fontSize={53} fontFamily={BUZZ_MAP_FONT.family}>
                {' '}
                円
              </tspan>
            </text>
          </g>
        );
      })}
      <text x={68} y={1198} fontSize={41}>
        米とパンの年間支出額の差
      </text>
    </>
  );
}

function Geography({
  data,
  t,
  video,
}: {
  data: StoryData;
  t: number;
  video: boolean;
}) {
  const map = data.series === 'map';
  const zoom = map && video ? ease(t, 2.6, 5.2) : 0;
  const k = 1 + zoom * 10;
  const reveal = map ? ease(t, 5.2, 5.7) : ease(t, 4.8, 5.35);
  const colors = map ? [pink, dark.land, dark.ink2] : ramp;
  const labels = map
    ? ['増加', '横ばい・減少', '対象外']
    : ['70%未満', '70%台', '80%台', '90%以上'];
  const focus = map ? pink : dark.accentInfra;
  return (
    <>
      <defs>
        <clipPath id="atlas">
          <rect x={46} y={271} width={988} height={769} rx={32} />
        </clipPath>
      </defs>
      <g clipPath="url(#atlas)">
        {Array.from({ length: 13 }, (_, i) => (
          <path
            key={i}
            d={`M46 ${271 + i * 64}h988 M${46 + i * 82} 271v769`}
            stroke={dark.landLine}
            opacity={0.24}
          />
        ))}
        <g
          transform={`translate(540 645) scale(${0.855 * k}) translate(${-540 - zoom * 123} ${-680 - zoom * 174})`}
        >
          {data.paths.map(({ d, fill, inset }, i) => (
            <path
              key={i}
              d={d}
              fill={fill}
              opacity={inset ? 1 - zoom : 1}
              stroke={map ? dark.ink2 : dark.sea}
              strokeWidth={map ? 0.46 : 1.9}
              strokeLinejoin="round"
            />
          ))}
        </g>
        <g opacity={1 - zoom}>
          <rect
            x={84}
            y={304}
            width={322}
            height={210}
            rx={16}
            stroke={dark.landLine}
            strokeWidth={2}
            fill="none"
          />
          <text x={100} y={350} fill={dark.ink2} fontSize={34}>
            {map ? '離島' : '沖縄'}
          </text>
        </g>
        {!map && (
          <g opacity={reveal}>
            <circle
              cx={246}
              cy={927}
              r={25 + (1 - reveal) * 50}
              fill="none"
              stroke={dark.ink}
              strokeWidth={5}
            />
            <path
              d="M222 913L141 795V736"
              stroke={dark.ink}
              strokeWidth={4}
              fill="none"
            />
            <text x={81} y={714} fontSize={44}>
              佐賀県
            </text>
          </g>
        )}
        {map && zoom > 0.98 && (
          <g fill={dark.ink} opacity={reveal}>
            {[
              [667, 848, 'つくば市'],
              [659, 860, '流山市'],
            ].map(([x, y, label], i) => (
              <g
                key={label}
                transform={`translate(${540 + (Number(x) - 663) * 0.855 * k} ${645 + (Number(y) - 854) * 0.855 * k})`}
              >
                <circle
                  r={11}
                  fill={dark.sea}
                  stroke={dark.ink}
                  strokeWidth={5}
                />
                <path
                  d={i ? 'M-12 0h-50' : 'M12 0h50'}
                  stroke={dark.ink}
                  strokeWidth={4}
                />
                <rect
                  x={i ? -282 : 62}
                  y={-38}
                  width={220}
                  height={76}
                  rx={12}
                  fill={dark.sea}
                />
                <text
                  x={i ? -172 : 172}
                  y={15}
                  textAnchor="middle"
                  fontSize={45}
                >
                  {label}
                </text>
              </g>
            ))}
          </g>
        )}
      </g>
      <g transform="translate(68 235)" fontSize={36}>
        {labels.map((text, i) => (
          <g
            key={text}
            transform={`translate(${map ? [0, 245, 635][i] : i * 248} 0)`}
          >
            <rect
              y={-30}
              width={32}
              height={32}
              rx={5}
              stroke={dark.ink2}
              fill={colors[i]}
            />
            <text x={47}>{text}</text>
          </g>
        ))}
      </g>
      <g transform="translate(66 1066)">
        <path d="M0 0H944" stroke={dark.landLine} strokeWidth={3} />
        {map ? (
          <g fontSize={49}>
            <text y={78}>
              全国で増加{' '}
              <tspan fontFamily={number} fontSize={76} fill={focus}>
                {data.count}
              </tspan>{' '}
              地域{' '}
              <tspan fontSize={38}>
                ／ {data.total.toLocaleString('ja-JP')} 地域
              </tspan>
            </text>
            <text y={157} opacity={reveal}>
              つくば市 <tspan fill={focus}>+{data.values[0].toFixed(2)}%</tspan>
              <tspan x={515}>流山市 </tspan>
              <tspan fill={focus}>+{data.values[1].toFixed(2)}%</tspan>
            </text>
          </g>
        ) : (
          <>
            <text
              fontSize={48}
              y={85}
              opacity={(1 - ease(t, 4.45, 4.8)) * ease(t, 1.7, 2.2)}
            >
              ヒント　市町村が管理する道路
            </text>
            <g opacity={reveal} transform={`translate(0 ${(1 - reveal) * 12})`}>
              <text y={86} fontSize={72} fill={focus}>
                市町村道の舗装率
              </text>
              <text y={164} fontSize={46}>
                全国１位　佐賀県{' '}
                <tspan fontSize={66} fontFamily={number}>
                  {data.values[0]}%
                </tspan>
              </text>
            </g>
          </>
        )}
      </g>
    </>
  );
}

export function Frame({
  data,
  t,
  video,
}: {
  data: StoryData;
  t: number;
  video: boolean;
}) {
  const life = data.series === 'life',
    map = data.series === 'map';
  const theme = life ? paper : dark;
  const accent = life ? paper.accentInfra : map ? pink : dark.accentInfra;
  return (
    <svg
      viewBox="0 0 1080 1350"
      width={1080}
      height={1350}
      fontFamily={BUZZ_MAP_FONT.family}
      fontWeight={700}
      fill={theme.ink}
    >
      <rect width={1080} height={1350} fill={theme.sea} />
      <rect x={68} y={46} width={51} height={12} fill={accent} />
      <text x={141} y={68} fontSize={36} fill={accent}>
        {data.history
          ? `${data.history[0].year}年度 → ${data.year}年度　${data.series === 'race' ? '全国順位' : '地域の変化'}`
          : map
            ? `${data.year - 5}年 → ${data.year}年　国勢調査`
            : life
              ? `${data.year}年　家計調査`
              : `${data.year}年度　都道府県クイズ`}
      </text>
      <text x={66} y={163} fontSize={life ? 66 : 73}>
        {data.design === 'detail' ? '関東で人口が増えた街は？' : data.question}
      </text>
      {data.history ? (
        <History data={data} t={t} />
      ) : life ? (
        <>
          <text x={70} y={237} fontSize={39}>
            二人以上世帯・１世帯あたり
          </text>
          {data.design === 'difference' ? (
            <Difference values={data.values} />
          ) : (
            <Food values={data.values} t={t} />
          )}
        </>
      ) : (
        <Geography
          data={data}
          t={t}
          video={video || data.design === 'detail'}
        />
      )}
      <text x={68} y={1304} fontSize={34} fill={theme.ink2}>
        {map
          ? '特別区は区ごと・政令市は市単位　欠測等を除く'
          : life
            ? '出典　総務省統計局「家計調査」'
            : '出典　総務省統計局「社会・人口統計体系」'}
      </text>
    </svg>
  );
}

export function Story({ data }: { data: StoryData }) {
  const frame = useCurrentFrame();
  const { fps, height } = useVideoConfig();
  const ready = useBuzzMapFonts();
  const video = height === 1920;
  return (
    <AbsoluteFill
      style={{
        background: data.series === 'life' ? paper.sea : dark.sea,
        justifyContent: 'center',
        alignItems: 'center',
      }}
    >
      {ready && (
        <div
          style={{
            transform: video ? 'translate(-28px,-35px) scale(.91)' : undefined,
          }}
        >
          <Frame data={data} video={video} t={video ? frame / fps : 10} />
        </div>
      )}
      {video && (
        <div
          style={{
            position: 'absolute',
            top: 1640,
            left: 74,
            width: (910 * frame) / (fps * 10 - 1),
            height: 7,
            background:
              data.series === 'life' ? paper.accentInfra : dark.accentInfra,
          }}
        />
      )}
    </AbsoluteFill>
  );
}
