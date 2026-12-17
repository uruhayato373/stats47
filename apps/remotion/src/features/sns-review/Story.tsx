import { mapTopics, type MapTopic, type CountRace } from './topics';
import { History, raceCaption, type Snapshot } from './History';
import React, { useRef, useLayoutEffect } from 'react';
import { labelDefects } from './legibility';
import {
  AbsoluteFill,
  cancelRender,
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
  revised?: boolean;
  publication?: boolean;
  focusValue?: number;
  highestShare?: number;
  headline?: string;
  topic?: MapTopic;
  detail?: string;
  countRace?: CountRace;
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
      {[0, 2, 1].map((i, row) => (
        <g
          key={cities[i]}
          transform={`translate(70 ${456 + row * 235})`}
          opacity={ease(t, row * 2.15 - 0.8, row * 2.15 - 0.4)}
        >
          {i === 1 && (
            <rect
              x={-15}
              y={-33}
              width={966}
              height={207}
              rx={14}
              fill={paper.land}
              opacity={ease(t, 5.8, 6.2)}
            />
          )}
          <path d="M0 -36H936" stroke={paper.landLine} strokeWidth={2} />
          <text y={62} fontSize={cities[i].length === 5 ? 42 : 51}>
            {cities[i]}
          </text>
          {[0, 1].map((j) => {
            const v = values[2 * i + j];
            const show = ease(
              t,
              -1.43 + row * 2.15 + j * 0.74,
              -0.8 + row * 2.15 + j * 0.74
            );
            return (
              <g key={j} transform={`translate(242 ${j * 79})`}>
                <rect
                  width={462}
                  height={49}
                  rx={7}
                  fill={paper.landLine}
                  opacity={show * 0.45}
                />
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
          さいたま市　パンが米より
          {(values[3] - values[2]).toLocaleString('ja-JP')}円多い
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

function MapFocus({ data }: { data: StoryData }) {
  const kids = data.topic === 'young-population-ratio';
  const value = data.focusValue;
  if (!value) throw Error('地図の比較値がありません');
  return (
    <g transform="translate(78 365)">
      <text fontSize={43}>
        {kids ? '沖縄県の該当数' : '千代田区の昼の人口'}
      </text>
      <text y={118} fontFamily={number} fontSize={119} fill={pink}>
        {kids ? value : value.toFixed(2)}
        <tspan fontFamily={BUZZ_MAP_FONT.family} fontSize={kids ? 51 : 63}>
          {kids ? ' 市町村' : ' 倍'}
        </tspan>
      </text>
      {kids ? (
        <>
          <text y={185} fontSize={38}>
            全国{data.count}市町村の{((value / data.count) * 100).toFixed(1)}%
          </text>
          {Array.from({ length: data.count }, (_, i) => (
            <circle
              key={i}
              cx={10 + (i % 11) * 25}
              cy={229 + Math.floor(i / 11) * 25}
              r={9}
              fill={i < value ? pink : dark.ink2}
            />
          ))}
        </>
      ) : (
        <>
          {['昼', '夜'].map((s, i) => (
            <g key={s} transform={'translate(0 ' + (185 + i * 58) + ')'}>
              <text fontSize={38}>{s}</text>
              <rect
                x={60}
                y={-29}
                width={i ? 248 / value : 248}
                height={31}
                rx={5}
                fill={i ? dark.ink2 : pink}
              />
            </g>
          ))}
          <text y={307} fontSize={36} fill={dark.ink2}>
            夜の人口を１とした比
          </text>
        </>
      )}
    </g>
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
  const childrenMap = data.topic === 'young-population-ratio';
  const zoom = map && video ? ease(t, 2.0, 4.8) : 0;
  const k = 1 + zoom * 10;
  const reveal = map ? ease(t, 4.7, 5.1) : ease(t, 5, 5.4);
  const colors = map ? [pink, dark.land, dark.ink2] : ramp;
  const labels = data.topic
    ? mapTopics[data.topic].legend
    : map
      ? ['増加', '横ばい・減少', '対象外']
      : ['70%未満', '70%台', '80%台', '90%以上'];
  const focus = map ? pink : dark.accentInfra;
  // Move the island inset and its border together, leaving Kyushu clear of the comparison.
  const island = data.revised ? 'translate(662 284) scale(.86)' : undefined;
  const islandPath = data.revised ? 'translate(761 322) scale(.86)' : undefined;
  return (
    <>
      <defs>
        {childrenMap && (
          <clipPath id="okinawa-main">
            <rect x={734} y={800} width={292} height={218} rx={12} />
          </clipPath>
        )}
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
              transform={inset ? islandPath : undefined}
              fill={fill}
              opacity={inset ? 1 - zoom : 1}
              stroke={map ? dark.ink2 : dark.sea}
              strokeWidth={map ? 0.46 : 1.9}
              strokeLinejoin="round"
            />
          ))}
          {childrenMap &&
            data.paths
              .filter((p) => p.fill === pink)
              .map(({ d, inset }, i) => (
                <path
                  key={'outline' + i}
                  transform={inset ? islandPath : undefined}
                  d={d}
                  fill={pink}
                  stroke={pink}
                  strokeWidth={1.5}
                  strokeLinejoin="round"
                />
              ))}
        </g>
        {childrenMap && (
          <g>
            <rect
              x={734}
              y={743}
              width={292}
              height={275}
              rx={12}
              fill={dark.sea}
              stroke={dark.landLine}
              strokeWidth={3}
            />
            <text x={880} y={790} fontSize={35} textAnchor="middle">
              沖縄本島周辺
            </text>
            <g clipPath="url(#okinawa-main)">
              <g transform="translate(880 904) scale(16) translate(-200.5 -358.5)">
                {data.paths
                  .filter((p) => p.inset)
                  .map(({ d, fill }, i) => (
                    <path
                      key={i}
                      d={d}
                      fill={fill}
                      stroke={dark.ink2}
                      strokeWidth={0.09}
                    />
                  ))}
              </g>
            </g>
          </g>
        )}
        {data.revised && data.topic === 'day-time-population-ratio' && (
          // Centre of ward 13101 on this fixed national projection (651.6, 871.4 before scaling).
          <g transform="translate(635.4 808.6)">
            <circle r={20} fill="none" stroke={dark.sea} strokeWidth={11} />
            <circle r={20} fill="none" stroke={dark.ink} strokeWidth={5} />
            <path
              d="M15 15l48 48h46"
              fill="none"
              stroke={dark.ink}
              strokeWidth={4}
            />
            <text x={123} y={80} fontSize={49}>
              千代田区
            </text>
          </g>
        )}
        <g opacity={1 - zoom} transform={island}>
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
          <text
            x={100}
            y={350}
            fill={dark.ink2}
            fontSize={data.revised ? 39 : 34}
          >
            {map ? '離島' : '沖縄'}
          </text>
        </g>
        {data.revised && <MapFocus data={data} />}
        {map && !data.revised && (
          <g opacity={1 - zoom}>
            <text x={83} y={607} fontSize={42}>
              {data.topic ? '該当する地域の割合' : '増加した地域の割合'}
            </text>
            <text x={78} y={740} fontFamily={number} fontSize={135} fill={pink}>
              {((100 * data.count) / data.total).toFixed(1)}
              <tspan fontSize={73}>%</tspan>
            </text>
          </g>
        )}
        {!map && (
          <g>
            <circle
              cx={246}
              cy={927}
              r={25 + (1 - ease(t, 0, 0.6)) * 50}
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
                opacity={ease(t, 4.7 + i * 1.45, 5.1 + i * 1.45)}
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
            transform={`translate(${map ? [0, 267, 704][i] : i * 248} 0)`}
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
              {data.topic ? '全国で' : '全国で増加'}{' '}
              <tspan fontFamily={number} fontSize={76} fill={focus}>
                {data.count}
              </tspan>{' '}
              地域{' '}
              <tspan fontSize={38}>
                ／ {data.total.toLocaleString('ja-JP')} 地域
              </tspan>
            </text>
            {data.revised ? (
              <text y={151} fontSize={childrenMap ? 40 : 45}>
                {childrenMap
                  ? '全国１位　鹿児島県三島村　' +
                    data.highestShare!.toFixed(2) +
                    '%'
                  : '昼の人口が多い地域　' +
                    ((100 * data.count) / data.total).toFixed(1) +
                    '%'}
              </text>
            ) : data.topic ? (
              <text y={163} fontSize={44}>
                {data.detail}
              </text>
            ) : (
              ['つくば市', '流山市'].map((city, i) => (
                <text
                  key={city}
                  x={i * 512}
                  y={165}
                  opacity={ease(t, 4.7 + i * 1.45, 5.1 + i * 1.45)}
                >
                  {city}{' '}
                  <tspan fill={focus} fontFamily={number} fontSize={59}>
                    +{data.values[i].toFixed(2)}%
                  </tspan>
                </text>
              ))
            )}
          </g>
        ) : (
          <>
            {video && t < 5 && (
              <g opacity={1 - ease(t, 4.65, 5)}>
                {['森林率', '舗装率', '持ち家率'].map((choice, i) => (
                  <g key={choice} transform={`translate(${i * 320} 32)`}>
                    <rect width={299} height={82} rx={14} fill={dark.land} />
                    <text x={150} y={56} textAnchor="middle" fontSize={43}>
                      <tspan fill={focus}>{'ABC'[i]}　</tspan>
                      {choice}
                    </text>
                  </g>
                ))}
                <text
                  y={174}
                  fontSize={39}
                  fill={dark.ink}
                  opacity={ease(t, 2.1, 2.5)}
                >
                  ヒント　市町村が管理する道路
                </text>
              </g>
            )}
            <g opacity={reveal} transform={`translate(0 ${(1 - reveal) * 12})`}>
              <text y={86} fontSize={72} fill={focus}>
                {video ? 'B　' : ''}市町村道の舗装率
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
  const caption = data.headline ? raceCaption(data, t) : undefined;
  const accent = life ? paper.accentInfra : map ? pink : dark.accentInfra;
  return (
    <svg
      data-image-template={data.series}
      viewBox="0 0 1080 1350"
      width={1080}
      height={1350}
      fontFamily={BUZZ_MAP_FONT.family}
      fontWeight={700}
      fill={theme.ink}
    >
      <rect width={1080} height={1350} fill={theme.sea} />
      <g
        transform={
          data.publication && map ? 'translate(28 0) scale(.948)' : undefined
        }
      >
        <rect x={68} y={46} width={51} height={12} fill={accent} />
        <text
          x={141}
          y={68}
          fontSize={data.revised && data.topic ? 39 : 36}
          fill={accent}
        >
          {data.topic
            ? data.revised && data.topic === 'young-population-ratio'
              ? data.year + '年　15歳未満の割合が15%以上　国勢調査'
              : `${data.year}年　${mapTopics[data.topic].title}　${mapTopics[data.topic].source}`
            : data.history
              ? data.revised
                ? `${data.history[0].year}〜${data.year}年度　３地域の全国順位${data.publication ? '（６時点）' : ''}`
                : `${data.history[0].year}年度 → ${data.year}年度　${data.series === 'race' ? '全国順位' : '地域の変化'}`
              : map
                ? `${data.year - 5}年 → ${data.year}年　国勢調査`
                : life
                  ? `${data.year}年　家計調査`
                  : `${data.year}年度　都道府県クイズ`}
        </text>
        <text
          x={66}
          y={163}
          fontSize={
            data.revised
              ? Math.min(78, Math.floor(940 / (caption?.length || 1)))
              : data.headline
                ? 68
                : data.series === 'timeline'
                  ? 69
                  : 78
          }
        >
          {data.headline
            ? caption
            : data.design === 'detail'
              ? '関東で人口が増えた街は？'
              : data.question}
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
        {data.revised && map && !data.publication && (
          <text x={68} y={1324} fontSize={31} fill={theme.ink2}>
            地図　国土交通省「国土数値情報」加工（2024・特別区2021）
          </text>
        )}
        <text
          x={68}
          y={data.revised && map ? 1276 : 1304}
          fontSize={34}
          fill={theme.ink2}
        >
          {data.topic
            ? mapTopics[data.topic].footer
            : map
              ? '特別区は区ごと・政令市は市単位　欠測等を除く'
              : life
                ? '出典　総務省統計局「家計調査」'
                : '出典　総務省統計局「社会・人口統計体系」'}
        </text>
      </g>
      {data.publication && map && (
        <>
          <text x={88} y={1261} fontSize={31} fill={theme.ink2}>
            地図加工　国土数値情報（2024） nlftp.mlit.go.jp/ksj/
          </text>
          <text x={88} y={1310} fontSize={31} fill={theme.ink2}>
            特別区（2021） github.com/smartnews-smri/japan-topography
          </text>
        </>
      )}
    </svg>
  );
}

export function Story({ data }: { data: StoryData }) {
  const frame = useCurrentFrame();
  const { fps, height } = useVideoConfig();
  const ready = useBuzzMapFonts();
  const video = height === 1920;
  const canvas = useRef<HTMLDivElement>(null);
  useLayoutEffect(() => {
    const svg = canvas.current?.querySelector('svg');
    if (!ready || !svg) return;
    const issues = labelDefects(svg);
    if (issues.length)
      cancelRender(
        new Error([data.series, data.design, frame, ...issues].join(' '))
      );
  }, [data, frame, ready]);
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
          ref={canvas}
          style={{
            transform: video ? 'translate(-27px,-35px) scale(.935)' : undefined,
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
