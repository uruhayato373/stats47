// 内部比較専用。見る人の関わり方が違う型の見本 (レシート・実物の数・二択・1日1県・予想と実際・季節・語り)。生成は scripts/pipeline/formats.ts。
import { PREFECTURE_COUNT } from '@stats47/area/area-code';
import React from 'react';
import { cancelRender, Composition, getInputProps, registerRoot, useCurrentFrame } from 'remotion';
import { useBuzzMapFonts } from '../buzz-map/useBuzzMapFonts';
import { COUNT_ICONS, type CountIcon } from './count-icons';
import { labelDefects } from './legibility';
import { during, FPS, ramp } from './motion-kit';
import { shortCount } from './short-count';

export type ReceiptProps = { back: string; totalRank: number; gap: number; city: string; year: string; items: { name: string; value: number; rank: number }[]; total: number };
export type PlatesProps = { year: string; icon: CountIcon; back: string; ink: string; accent: string; title: [string, string]; note: string; rows: { city: string; amount: string; count: number; rank: number }[] };
export type DuelProps = { answer: boolean; a: { pref: string; spot: string; hours: number }; b: { pref: string; spot: string; hours: number }; from: string; to: string };
export type DailyProps = { no: number; name: string; shape: string; facts: { big: string; unit: string; label: string }[]; sources: string[] };
export type GuessProps = {
  points: { year: number; value: number }[];
  /** ここまで見せて止める年。 */
  stop: number;
  title: [string, string]; result: [string, string]; unit: string; notes: string[];
  /** 目盛りの上限。続きが大きく増える題材は、答えが目盛りで分からないように before から after へ変える。 */
  scale: { before: Scale; after: Scale };
};
type Scale = { max: number; step: number };
export type SeasonProps = { prefs: { d: string; value: number }[]; top: { city: string; value: number }[]; year: string };
export type VoiceProps = {
  levels: { z: number; image: string }[];
  /** opened は開業した年 (1950 は 1950年以前)。座標は地図の中心を原点にした世界座標。 */
  parts: { opened: number; line: [number, number][] }[];
  lines: { text: string[]; from: number; to: number }[];
  seconds: number;
};
type Props =
  | { kind: 'receipt'; data: ReceiptProps } | { kind: 'plates'; data: PlatesProps } | { kind: 'duel'; data: DuelProps } | { kind: 'daily'; data: DailyProps }
  | { kind: 'guess'; data: GuessProps } | { kind: 'season'; data: SeasonProps } | { kind: 'voice'; data: VoiceProps };
const VIDEOS = ['receipt', 'guess', 'voice'];
const BACK: Record<Props['kind'], string> = { receipt: '#1f6f6b', plates: '#fbf1dc', duel: '#ffffff', daily: '#e9f3fb', guess: '#fffdf7', season: '#7d1d22', voice: '#101d31' };
const yen = (v: number) => v.toLocaleString('ja-JP');
const T = ({ x = 60, y, size, fill, w = 700, anchor, children, opacity }: { x?: number; y: number; size: number; fill: string; w?: number; anchor?: 'middle' | 'end'; children: React.ReactNode; opacity?: number }) => (
  <text x={x} y={y} fontSize={size} fill={fill} fontWeight={w} textAnchor={anchor} opacity={opacity}>{children}</text>
);

function Receipt({ data, t }: { data: ReceiptProps; t: number }) {
  const ink = '#2b2b2b';
  const start = 1.6;
  const step = 0.42;
  const mark = (rank: number) => (rank === 1 ? ['#c8322b', '47都市で1位'] : rank === PREFECTURE_COUNT ? ['#1f62b0', '47都市で最下位'] : rank <= 3 ? ['#a35a00', `47都市で${rank}位`] : [ink, '']);
  const shown = data.items.filter((_, i) => t >= start + i * step).length;
  const done = start + data.items.length * step;
  const total = t >= done + 0.5;
  // 紙が上から出てくるように、行が増えた分だけ伸ばす。
  const rows = shown + ramp(t, done, done + 0.5) * 2.4;
  const bottom = 660 + rows * 54;
  const teeth = Array.from({ length: 22 }, (_, i) => `L${960 - i * 38.2 - 19.1} ${bottom + 18}L${960 - (i + 1) * 38.2} ${bottom}`).join('');
  return (
    <>
      <T y={270} size={76} fill="#fff">{data.city}の1年分の食費を</T>
      <T y={372} size={76} fill="#ffe28a">レシートにしたら</T>
      <rect x={90} y={440} width={900} height={26} rx={13} fill="#000" fillOpacity={0.35} />
      <path d={`M120 453H960V${bottom}${teeth}Z`} fill="#fffefa" />
      <T x={540} y={540} size={46} fill={ink} anchor="middle">食費{data.year}年分</T>
      <T x={540} y={588} size={30} fill="#666" w={400} anchor="middle">2人以上の世帯の平均</T>
      <path d="M160 616H920" stroke="#999" strokeWidth={3} strokeDasharray="10 8" />
      {data.items.slice(0, shown).map((r, i) => {
        const [fill, label] = mark(r.rank);
        return (
          <g key={r.name}>
            <T x={160} y={676 + i * 54} size={42} fill={fill}>{r.name}</T>
            {label && <T x={745} y={674 + i * 54} size={32} fill={fill} anchor="end">{label}</T>}
            <T x={920} y={676 + i * 54} size={42} fill={fill} anchor="end">{yen(r.value)}</T>
          </g>
        );
      })}
      <g opacity={total ? 1 : 0}>
        <path d={`M160 ${676 + data.items.length * 54 - 34}H920`} stroke="#999" strokeWidth={3} strokeDasharray="10 8" />
        <T x={160} y={676 + data.items.length * 54 + 44} size={54} fill={ink}>合計</T>
        <T x={290} y={676 + data.items.length * 54 + 42} size={32} fill="#666">47都市で{data.totalRank}位</T>
        <T x={920} y={676 + data.items.length * 54 + 44} size={64} fill={ink} anchor="end">{yen(data.total)}円</T>
      </g>
      <T y={1530} size={52} fill="#ffe28a" opacity={during(t, done + 1.6)}>1日あたり約{yen(Math.round(data.total / 365))}円。あなたの家は？</T>
      <T y={1592} size={30} fill="#e6efee" w={400}>総務省「家計調査」{data.year}年　{data.city}の値</T>
      {data.gap > 0 && <T y={1636} size={30} fill="#e6efee" w={400}>端数の処理で内訳と合計は{data.gap}円ずれる</T>}
    </>
  );
}

const PLATE = { top: 250, bottom: 1215, head: 56, pad: 14, gap: 24, width: 948 };
function Plates({ data }: { data: PlatesProps }) {
  const [w, h, icon] = COUNT_ICONS[data.icon];
  const lines = (cols: number) => data.rows.map((r) => Math.max(1, Math.ceil(r.count / cols)));
  // 全部の皿が縦に収まる、いちばん大きい絵を選ぶ。
  const cols = Array.from({ length: 40 }, (_, i) => i + 9).find((n) => lines(n).reduce((sum, l) => sum + PLATE.head + PLATE.pad + PLATE.gap + (l * PLATE.width * h) / w / n, 0) <= PLATE.bottom - PLATE.top)!;
  const cw = PLATE.width / cols;
  const ch = (cw * h) / w;
  let y = PLATE.top;
  return (
    <>
      <T x={56} y={112} size={70} fill={data.ink}>{data.title[0]}</T>
      <T x={56} y={204} size={70} fill={data.accent}>{data.title[1]}</T>
      {data.rows.map((r, k) => {
        const top = y;
        const height = lines(cols)[k] * ch + PLATE.pad;
        y += PLATE.head + height + PLATE.gap;
        return (
          <g key={r.city}>
            <T x={56} y={top + 42} size={46} fill={data.ink}>{r.city}</T>
            <T x={56 + r.city.length * 46 + 24} y={top + 40} size={32} fill={data.ink} w={400}>47都市で{r.rank}位</T>
            <T x={1024} y={top + 42} size={46} fill={data.accent} anchor="end">{r.amount}</T>
            <rect x={50} y={top + PLATE.head} width={980} height={height} rx={Math.min(30, height / 3)} fill="#fff" stroke={data.ink} strokeOpacity={0.25} strokeWidth={3} />
            {Array.from({ length: Math.ceil(r.count) }, (_, i) => (
              // 1つに満たない分は、その割合だけ描く。
              <svg key={i} x={66 + (i % cols) * cw} y={top + PLATE.head + PLATE.pad / 2 + Math.floor(i / cols) * ch} width={cw * 0.95 * Math.min(1, r.count - i)} height={ch * 0.95} viewBox={`0 0 ${w * Math.min(1, r.count - i)} ${h}`}>{icon}</svg>
            ))}
          </g>
        );
      })}
      <T x={56} y={1262} size={32} fill={data.ink}>{data.note}</T>
      <T x={56} y={1310} size={30} fill={data.ink} w={400}>総務省「家計調査」{data.year}年　県庁所在市の2人以上の世帯</T>
    </>
  );
}

const Sun = ({ x, y, r, fill = '#ff9d1c' }: { x: number; y: number; r: number; fill?: string }) => (
  <g transform={`translate(${x} ${y})`}>
    <circle r={r} fill={fill} />
    {Array.from({ length: 12 }, (_, i) => <path key={i} d={`M0 ${-r * 1.25}V${-r * 1.6}`} stroke={fill} strokeWidth={r * 0.18} strokeLinecap="round" transform={`rotate(${i * 30})`} />)}
  </g>
);
function Duel({ data }: { data: DuelProps }) {
  const sides = [{ ...data.a, x: 270, bg: '#0a86b8', key: 'A' }, { ...data.b, x: 810, bg: '#d9480f', key: 'B' }];
  const max = Math.max(data.a.hours, data.b.hours);
  const lead = data.a.hours > data.b.hours ? data.a : data.b;
  const gap = Math.abs(data.a.hours - data.b.hours) / 365;
  return (
    <>
      {sides.map((s) => <rect key={s.key} x={s.x - 270} y={300} width={540} height={820} fill={s.bg} />)}
      <T x={56} y={118} size={64} fill="#16202c">{data.answer ? '答え合わせ' : '1年で、太陽が'}</T>
      <T x={56} y={216} size={72} fill="#d9480f">{data.answer ? lead.pref + 'のほうが長い' : '長く出ているのはどっち？'}</T>
      {sides.map((s) => {
        const h = (s.hours / max) * 420;
        return (
          <g key={s.key}>
            {data.answer ? (
              <>
                <rect x={s.x - 100} y={940 - h} width={200} height={h} rx={16} fill="#ffd34d" />
                <T x={s.x} y={940 - h - 30} size={66} fill="#fff" anchor="middle">{yen(Math.round(s.hours))}時間</T>
              </>
            ) : (
              <>
                <T x={s.x} y={440} size={110} fill="#fff" anchor="middle">{s.key}</T>
                <Sun x={s.x} y={700} r={95} fill="#ffd34d" />
              </>
            )}
            <T x={s.x} y={1030} size={88} fill="#fff" anchor="middle">{s.pref}</T>
            <T x={s.x} y={1084} size={32} fill="#fff" w={400} anchor="middle">{s.spot}で観測</T>
          </g>
        );
      })}
      {!data.answer && <><circle cx={540} cy={700} r={64} fill="#fff" /><T x={540} y={718} size={50} fill="#16202c" anchor="middle">VS</T></>}
      <T x={56} y={1208} size={46} fill="#16202c">{data.answer ? `1日あたり約${gap.toFixed(1)}時間の差` : 'AかBをコメントで。答えは明日'}</T>
      <T x={56} y={1262} size={27} fill="#5b6675" w={400}>{data.from}〜{data.to}年の年間日照時間の平均　県全体の平均ではない</T>
      <T x={56} y={1306} size={27} fill="#5b6675" w={400}>気象庁の観測値（e-Stat「社会・人口統計体系」）を加工</T>
    </>
  );
}

function Daily({ data }: { data: DailyProps }) {
  const navy = '#12395c';
  return (
    <>
      <rect width={1080} height={210} fill={navy} />
      <T x={56} y={70} size={42} fill="#a9d3f2">47都道府県、1日1県</T>
      <T x={56} y={176} size={74} fill="#fff">{data.name}</T>
      <T x={1024} y={150} size={96} fill="#fff" anchor="end">{data.no}<tspan fontSize={44} fill="#a9d3f2">/47</tspan></T>
      <path d={data.shape} fill="#5aa9dd" stroke="#fff" strokeWidth={2} />
      {data.facts.map((f, i) => {
        const x = 56 + (i % 2) * 494;
        const y = 850 + Math.floor(i / 2) * 176;
        return (
          <g key={f.label}>
            <rect x={x} y={y} width={474} height={160} rx={20} fill="#fff" />
            <T x={x + 28} y={y + 80} size={70} fill="#d9480f">{f.big}<tspan fontSize={36}>{f.unit}</tspan></T>
            <T x={x + 28} y={y + 140} size={31} fill={navy}>{f.label}</T>
          </g>
        );
      })}
      {Array.from({ length: PREFECTURE_COUNT }, (_, i) => <circle key={i} cx={66 + i * 20.6} cy={1226} r={7.5} fill={i < data.no ? '#d9480f' : '#b7cfe2'} />)}
      {data.sources.map((s, i) => <T key={s} x={56} y={1276 + i * 38} size={27} fill="#4c6076" w={400}>{s}</T>)}
    </>
  );
}

function Guess({ data, t }: { data: GuessProps; t: number }) {
  const ink = '#1c2733';
  const red = '#d2332c';
  const paper = BACK.guess;
  const { points, scale } = data;
  const first = points[0].year;
  const last = points.at(-1)!;
  const stop = points.find((p) => p.year === data.stop)!;
  const [ask, go, end] = [3, 6, 9.4];
  const grow = ramp(t, go, go + 1.2);
  const max = scale.before.max * Math.pow(scale.after.max / scale.before.max, grow);
  const X = (y: number) => 215 + ((y - first) / (last.year - first)) * 755;
  const Y = (v: number) => 1400 - (v / max) * 880;
  const path = (ps: GuessProps['points']) => 'M' + ps.map((p) => X(p.year).toFixed(1) + ' ' + Y(p.value).toFixed(1)).join('L');
  const px = X(stop.year);
  const py = Y(stop.value);
  const draw = (from: number, to: number) => ({ pathLength: 1, strokeDasharray: 1, strokeDashoffset: 1 - ramp(t, from, to) });
  const guesses = [[Math.max(500, py - 190), '増えた'], [py, '同じくらい'], [Math.min(1385, py + 210), '減った']] as const;
  // 最後の値は線に重ならない側へ置く。下に余白が無ければ、線より上に置く。
  // 下がってきた線では、左上に置くと線に重なる。
  const toRight = px < 420 || points[0].value > stop.value * 1.2;
  const ly = Y(last.value);
  const under = points.filter((p) => X(p.year) > 790).reduce((m, p) => Math.min(m, Y(p.value)), ly);
  const rising = points.at(-1)!.value >= stop.value;
  const below = Math.max(...points.filter((p) => X(p.year) > 790).map((p) => Y(p.value))) + 62;
  const labelY = !rising && below < 1398 ? below : under - 34;
  const grid = (s: Scale, opacity: number) => (
    <g opacity={opacity}>
      {Array.from({ length: Math.floor(s.max / s.step) }, (_, i) => (i + 1) * s.step).filter((v) => Y(v) > 480).map((v) => (
        <g key={v}><path d={`M215 ${Y(v)}H1000`} stroke="#d9d4c6" strokeWidth={2} /><T x={200} y={Y(v) + 10} size={30} fill="#7b7a70" w={400} anchor="end">{shortCount(v, data.unit)}</T></g>
      ))}
    </g>
  );
  const same = scale.before.max === scale.after.max;
  const years = [first, stop.year, last.year].filter((y, i, all) => i === 0 || i === 2 || (X(y) - X(all[0]) > 150 && X(all[2]) - X(y) > 150));
  return (
    <>
      <g opacity={during(t, 0, ask)}><T y={270} size={78} fill={ink}>{data.title[0]}</T><T y={376} size={82} fill={red}>{data.title[1]}</T></g>
      <g opacity={during(t, ask, go)}><T y={270} size={82} fill={ink}>では、このあとは</T><T y={376} size={82} fill={red}>どうなったと思う？</T></g>
      <g opacity={during(t, go, end)}><T y={270} size={82} fill={ink}>実際は…</T></g>
      <g opacity={during(t, end)}><T y={270} size={76} fill={ink}>{data.result[0]}</T><T y={368} size={56} fill={red}>{data.result[1]}</T></g>
      <path d="M215 1400H1000" stroke="#d9d4c6" strokeWidth={2} />
      {same ? grid(scale.after, 1) : <>{grid(scale.before, during(t, 0, go))}{grid(scale.after, during(t, go + 1.2))}</>}
      {years.map((y) => <T key={y} x={X(y)} y={1448} size={34} fill="#5b6675" anchor="middle">{y}年</T>)}
      <path d={path(points.filter((p) => p.year <= stop.year))} fill="none" stroke={ink} strokeWidth={9} strokeLinejoin="round" {...draw(0.3, 2.4)} />
      <g opacity={during(t, ask, go)}>
        {guesses.map(([y, label]) => (
          <g key={label}>
            <path d={`M${px} ${py}L${Math.max(px + 120, 900)} ${y}`} fill="none" stroke="#8d99a8" strokeWidth={6} strokeDasharray="6 16" strokeLinecap="round" />
            <T x={1030} y={y - 18} size={36} fill="#5b6675" anchor="end">{label}？</T>
          </g>
        ))}
      </g>
      <path d={path(points.filter((p) => p.year >= stop.year))} fill="none" stroke={red} strokeWidth={11} strokeLinejoin="round" opacity={t >= go ? 1 : 0} {...draw(go, 8.8)} />
      <g opacity={during(t, 2.3)} stroke={paper} strokeWidth={10} paintOrder="stroke" strokeLinejoin="round">
        <circle cx={px} cy={py} r={13} fill={ink} stroke="none" />
        <T x={toRight ? px + 14 : px - 24} y={py - 30} size={40} fill={ink} anchor={toRight ? undefined : 'end'}>{years.includes(stop.year) ? '' : stop.year + '年　'}{shortCount(stop.value, data.unit)}</T>
      </g>
      <g opacity={during(t, end - 0.5)} stroke={paper} strokeWidth={10} paintOrder="stroke" strokeLinejoin="round">
        <circle cx={X(last.year)} cy={ly} r={13} fill={red} stroke="none" />
        <T x={1004} y={labelY} size={44} fill={red} anchor="end">{shortCount(last.value, data.unit)}</T>
      </g>
      {data.notes.map((n, i) => <T key={n} y={1530 + i * 46} size={30} fill="#5b6675" w={400}>{n}</T>)}
    </>
  );
}

const HEAT = ['#a4474a', '#c46a4e', '#e09455', '#f3bd62', '#fff0b0'];
const LIMITS = [300, 450, 600, 850];
function Season({ data }: { data: SeasonProps }) {
  return (
    <>
      <path d="M56 560H396L456 500V300" fill="none" stroke="#e7b9a6" strokeWidth={3} opacity={0.6} />
      {data.prefs.map((p, i) => <path key={i} d={p.d} fill={HEAT[LIMITS.filter((l) => p.value >= l).length]} stroke="#7d1d22" strokeWidth={1.8} />)}
      <rect x={56} y={48} width={250} height={66} rx={33} fill="#ffe28a" />
      <T x={181} y={95} size={40} fill="#7d1d22" anchor="middle">2/3 節分</T>
      <T x={56} y={196} size={68} fill="#fff">節分といえば、いわし</T>
      <T x={56} y={274} size={52} fill="#ffe28a">1年で一番買うのは{data.top[0].city}</T>
      <g>
        {data.top.map((r, i) => <T key={r.city} x={690} y={970 + i * 54} size={42} fill={i ? '#fff' : '#ffe28a'}>{i + 1} {r.city}</T>)}
        {data.top.map((r, i) => <T key={r.city} x={1024} y={970 + i * 54} size={42} fill={i ? '#fff' : '#ffe28a'} anchor="end">{yen(r.value)}円</T>)}
      </g>
      {HEAT.map((h, i) => <g key={h}><rect x={56 + i * 118} y={1184} width={118} height={26} fill={h} />{i > 0 && <T x={56 + i * 118} y={1172} size={27} fill="#f4d9cf" w={400} anchor="middle">{LIMITS[i - 1]}</T>}</g>)}
      <T x={666} y={1208} size={28} fill="#f4d9cf" w={400}>円／年</T>
      <T x={56} y={1266} size={28} fill="#f4d9cf" w={400}>1年間に買った金額（節分だけの値ではない）　県庁所在市の2人以上の世帯</T>
      <T x={56} y={1308} size={28} fill="#f4d9cf" w={400}>総務省「家計調査」{data.year}年</T>
    </>
  );
}

function Voice({ data, t }: { data: VoiceProps; t: number }) {
  const at = (i: number) => data.lines[i].from;
  const zoom = 9.1 + 0.55 * ramp(t, 0, at(3)) + 3.1 * ramp(t, at(4), data.seconds - 1);
  const lower = data.levels.findLast((l) => l.z <= zoom) ?? data.levels[0];
  const upper = data.levels.find((l) => l.z === lower.z + 1);
  const image = (l: VoiceProps['levels'][number], opacity: number) => {
    const s = Math.pow(2, zoom - l.z);
    return <image key={l.z} href={l.image} x={540 - 540 * s} y={960 - 960 * s} width={1080 * s} height={1920 * s} opacity={opacity} preserveAspectRatio="none" />;
  };
  const size = 256 * Math.pow(2, zoom);
  const d = (line: [number, number][]) => 'M' + line.map(([x, y]) => (540 + x * size).toFixed(1) + ' ' + (960 + y * size).toFixed(1)).join('L');
  // 1文目と2文目は全線、3文目は開業した順、4文目で消える。
  const steps = [...new Set(data.parts.map((p) => p.opened))].sort((a, b) => a - b);
  const third = data.lines[2];
  const showing = steps.filter((_, i) => t >= third.from + (i * (third.to - third.from) * 0.8) / steps.length).at(-1) ?? steps[0];
  const during3 = t >= third.from && t < at(3);
  const closed = ramp(t, at(3) + 0.6, at(3) + 1.8);
  return (
    <>
      {image(lower, 1)}
      {upper && image(upper, Math.max(0, (zoom - lower.z - 0.55) / 0.45))}
      <rect width={1080} height={1920} fill="#0a1626" opacity={0.18 + 0.2 * closed} />
      {data.parts.filter((p) => !during3 || p.opened <= showing).map((p, i) => (
        <g key={i} fill="none" strokeLinejoin="round" strokeLinecap="round">
          <path d={d(p.line)} stroke="#fff" strokeWidth={15} opacity={0.75 * (1 - closed)} />
          <path d={d(p.line)} stroke="#ffb938" strokeWidth={9} opacity={1 - closed} />
          <path d={d(p.line)} stroke="#ff7fae" strokeWidth={7} strokeDasharray="4 16" opacity={closed} />
        </g>
      ))}
      <defs><linearGradient id="v" x1="0" x2="0" y1="0" y2="1">
        <stop offset="0" stopColor="#0a1626" stopOpacity=".9" /><stop offset=".25" stopColor="#0a1626" stopOpacity="0" /><stop offset=".62" stopColor="#0a1626" stopOpacity="0" /><stop offset=".72" stopColor="#0a1626" stopOpacity=".88" /><stop offset="1" stopColor="#0a1626" stopOpacity=".95" />
      </linearGradient></defs>
      <rect width={1080} height={1920} fill="url(#v)" />
      <T y={246} size={42} fill="#ffb938">消えた線路の話</T>
      <T y={372} size={86} fill="#fff" opacity={during(t, at(1))}>三江線</T>
      <T x={1020} y={372} size={86} fill="#ffb938" anchor="end" opacity={during(t, third.from, at(3))}>{showing <= 1950 ? '1950年' : showing + '年'}</T>
      <T x={1020} y={372} size={86} fill="#ff7fae" anchor="end" opacity={during(t, at(3), at(4))}>2018年</T>
      {data.lines.map((l, i) => (
        <g key={i} opacity={during(t, l.from, i + 1 < data.lines.length ? data.lines[i + 1].from : Infinity)}>
          {l.text.map((s, k) => <T key={k} x={540} y={1390 + k * 76} size={54} fill="#fff" anchor="middle">{s}</T>)}
        </g>
      ))}
      <T y={1560} size={26} fill="#c3d0de" w={400}>国土地理院「全国最新写真（シームレス）」に廃線を重ねて加工</T>
      <T y={1598} size={26} fill="#c3d0de" w={400}>国土数値情報「鉄道時系列データ」を加工　Landsat8画像（GSI,TSIC,</T>
      <T y={1636} size={26} fill="#c3d0de" w={400}>GEO Grid/AIST）、（courtesy of the U.S. Geological Survey）、海底地形（GEBCO）</T>
    </>
  );
}

function scene(p: Props, t: number) {
  switch (p.kind) {
    case 'receipt': return <Receipt data={p.data} t={t} />;
    case 'plates': return <Plates data={p.data} />;
    case 'duel': return <Duel data={p.data} />;
    case 'daily': return <Daily data={p.data} />;
    case 'guess': return <Guess data={p.data} t={t} />;
    case 'season': return <Season data={p.data} />;
    case 'voice': return <Voice data={p.data} t={t} />;
  }
}
function Formats(props: Props) {
  const t = useCurrentFrame() / FPS;
  const ready = useBuzzMapFonts();
  const svg = React.useRef<SVGSVGElement>(null);
  React.useLayoutEffect(() => {
    if (!ready || !svg.current) return;
    const moving = [...svg.current.querySelectorAll('g[opacity], text[opacity]')].some((g) => {
      const o = Number(g.getAttribute('opacity'));
      return o > 0 && o < 1;
    });
    const issues = labelDefects(svg.current);
    if (issues.length && !moving) cancelRender(new Error(t.toFixed(2) + '秒 ' + issues.join(' ')));
  }, [ready, t]);
  if (!ready) return null;
  return (
    <svg ref={svg} width={1080} height={VIDEOS.includes(props.kind) ? 1920 : 1350} style={{ background: props.kind === 'receipt' || props.kind === 'plates' ? props.data.back : BACK[props.kind], fontFamily: 'BuzzMapSans', fontWeight: 700 }}>
      {scene(props, t)}
    </svg>
  );
}
registerRoot(() => {
  const p = getInputProps<Props>();
  const seconds = p.kind === 'voice' ? p.data.seconds : p.kind === 'receipt' ? 12 : p.kind === 'guess' ? 13 : 0;
  return <Composition id="Formats" component={Formats} defaultProps={p} width={1080} height={VIDEOS.includes(p.kind) ? 1920 : 1350} fps={FPS} durationInFrames={Math.max(1, Math.round(seconds * FPS))} />;
});
