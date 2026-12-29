// 内部見本の画面 (人や物が動く型)。登録は MapMotion.tsx。
import React from 'react';
import { blue, c, during, gold, InsetFrame, pink, ramp, Source, Title } from './motion-kit';

type Spot = { x: number; y: number; name: string };
type Land = { code: string; d: string }[];
export type SwarmProps = { land: Land; spots: Spot[]; flows: [number, number, number][]; total: number; perDot: number; year: number; gain: string[]; gainNames: string[] };
export type HubsProps = { land: Land; spots: Spot[]; links: { from: number; to: number; n: number }[]; ranks: { name: string; n: number }[]; year: number };
export type AgesProps = { land: Land; spots: Spot[]; home: number; code: string; headline: [string, string]; up: boolean; perDot: number; year: string; ages: { label: string; net: number; partners: number[] }[] };
export type MorningProps = { land: Land; focus: string; scale: number; origin: [number, number]; into: number[][]; out: number[][]; inflow: number; outflow: number; perDot: number; year: number };
export type CargoProps = { land: Land; spots: Spot[]; flows: [number, number, number][]; perDot: number; year: string };
export type PathsProps = { labels: string[]; stages: { name: string; counts: number[] }[]; year: number; versus?: { group: number; rank: number } };

const Note = ({ children }: { children: React.ReactNode }) => <text x={60} y={1636} fontSize={30} fontWeight={400} fill={c.ink2}>{children}</text>;
const Shapes = ({ land, lit = [], glow = 0 }: { land: Land; lit?: string[]; glow?: number }) => (
  <>
    {land.map((p, i) => <path key={i} d={p.d} fill={c.land} stroke={c.sea} strokeWidth={1.8} />)}
    {glow > 0 && land.filter((p) => lit.includes(p.code)).map((p, i) => <path key={'l' + i} d={p.d} fill={gold} opacity={glow} />)}
  </>
);
const Below = ({ children, opacity, fill = c.ink, size = 50 }: { children: React.ReactNode; opacity: number; fill?: string; size?: number }) => (
  <text x={60} y={1530} fontSize={size} fill={fill} opacity={opacity} stroke={c.sea} strokeWidth={12} paintOrder="stroke">{children}</text>
);
const GOLDEN = 0.618034;
/** a から b へ、少しふくらんだ弧の上の位置。k で弧の太さを散らす。 */
function along(a: { x: number; y: number }, b: { x: number; y: number }, u: number, bend: number) {
  const mx = (a.x + b.x) / 2 - (b.y - a.y) * bend;
  const my = (a.y + b.y) / 2 + (b.x - a.x) * bend;
  const v = 1 - u;
  return [v * v * a.x + 2 * v * u * mx + u * u * b.x, v * v * a.y + 2 * v * u * my + u * u * b.y];
}
const smooth = (u: number) => u * u * (3 - 2 * u);
const dot = ([x, y]: number[]) => `M${x.toFixed(1)} ${y.toFixed(1)}h.01`;
const Dots = ({ d, color, size, opacity = 0.9 }: { d: string; color: string; size: number; opacity?: number }) => (
  d ? <path d={d} stroke={color} strokeWidth={size} strokeLinecap="round" fill="none" opacity={opacity} /> : null
);
const arc = (a: Spot, b: Spot, bend: number) => {
  const mx = (a.x + b.x) / 2 - (b.y - a.y) * bend;
  const my = (a.y + b.y) / 2 + (b.x - a.x) * bend;
  return `M${a.x} ${a.y}Q${mx} ${my} ${b.x} ${b.y}`;
};
const man = (v: number) => (v / 10000).toFixed(1) + '万';

/** 流れごとの点の数。端数は次の流れへ繰り越し、全体の人数と点の数をそろえる。 */
function dotCounts(flows: [number, number, number][], perDot: number) {
  let rest = 0;
  return flows.map(([, , n]) => {
    rest += n / perDot;
    const k = Math.floor(rest);
    rest -= k;
    return k;
  });
}
function stream(spots: Spot[], flows: [number, number, number][], counts: number[], t: number, from: number, to: number, travel: number, pick: (to: number) => boolean) {
  let d = '';
  flows.forEach(([a, b], k) => {
    if (!pick(b)) return;
    for (let i = 0; i < counts[k]; i++) {
      const u = (t - from - ((i + ((k * GOLDEN) % 1)) / counts[k]) * (to - from)) / travel;
      if (u > 0 && u < 1) d += dot(along(spots[a], spots[b], smooth(u), 0.14 + (((i * GOLDEN) % 1) - 0.5) * 0.14));
    }
  });
  return d;
}

export function Swarm({ data, t }: { data: SwarmProps; t: number }) {
  const counts = React.useMemo(() => dotCounts(data.flows, data.perDot), [data]);
  const gains = React.useMemo(() => data.spots.map((s) => data.gainNames.includes(s.name)), [data]);
  const [from, to, travel, end] = [1.4, 7.4, 1.5, 8.9];
  const done = Math.min(1, Math.max(0, (t - from - travel / 2) / (to - from)));
  return (
    <>
      <InsetFrame />
      <Shapes land={data.land} lit={data.gain} glow={ramp(t, end, end + 0.6) * 0.9} />
      <Dots d={stream(data.spots, data.flows, counts, t, from, to, travel, (b) => !gains[b])} color={blue} size={5} opacity={0.75} />
      <Dots d={stream(data.spots, data.flows, counts, t, from, to, travel, (b) => gains[b])} color={gold} size={5} opacity={0.8} />
      <Title opacity={during(t, 0, end)} lines={['1年分の引っ越しを', <tspan key="a" fill={gold}>ぜんぶ流すと</tspan>]} />
      <Title opacity={during(t, end)} lines={['来た人のほうが多いのは', <tspan key="a" fill={gold}>{data.gain.length}都府県だけ</tspan>]} size={80} />
      <Below opacity={during(t, from, end)} size={64}>{man(data.total * done)}人</Below>
      <Below opacity={during(t, end)} fill={gold} size={46}>{data.gainNames.join('・')}</Below>
      <Source>1つの点＝{data.perDot}人　金＝来た人のほうが多い都府県へ</Source>
      <Note>総務省「住民基本台帳人口移動報告」{data.year}年　都道府県をまたぐ移動</Note>
    </>
  );
}

const HUB: Record<string, string> = { 東京: gold, 大阪: pink, 福岡: blue };
export function Hubs({ data, t }: { data: HubsProps; t: number }) {
  const end = 7.6;
  const last = ramp(t, end, end + 0.5);
  return (
    <>
      <InsetFrame />
      <Shapes land={data.land} />
      {data.links.map((l, i) => {
        const a = data.spots[l.from];
        const b = data.spots[l.to];
        const color = HUB[b.name] ?? c.ink;
        const draw = ramp(t, 1.6 + i * 0.09, 2.5 + i * 0.09);
        const u = (((t * 0.55 + i * GOLDEN) % 1) + 1) % 1;
        return (
          <g key={i} opacity={HUB[b.name] ? 1 : 1 - 0.65 * last}>
            <path d={arc(a, b, 0.18)} pathLength={1} strokeDasharray={1} strokeDashoffset={1 - draw} stroke={color} strokeWidth={5} fill="none" opacity={draw > 0 ? 0.65 : 0} />
            <circle cx={a.x} cy={a.y} r={6} fill={c.ink} opacity={draw} />
            {draw === 1 && <Dots d={dot(along(a, b, u, 0.18)) + dot(along(a, b, (u + 0.5) % 1, 0.18))} color={color} size={13} />}
          </g>
        );
      })}
      {data.ranks.map((r) => {
        const s = data.spots.find((v) => v.name === r.name)!;
        return <circle key={r.name} cx={s.x} cy={s.y} r={(12 + r.n * 1.5) * last} fill={HUB[r.name]} stroke={c.sea} strokeWidth={5} />;
      })}
      <Title opacity={during(t, 0, end)} lines={['県を出る人の', <tspan key="a" fill={gold}>行き先1位をつなぐと</tspan>]} />
      <Title opacity={during(t, end)} lines={[`47のうち${data.ranks.reduce((n, r) => n + r.n, 0)}が`, <tspan key="a" fill={gold}>東京・大阪・福岡へ</tspan>]} />
      <g opacity={during(t, end)}>
        {data.ranks.map((r, i) => <text key={r.name} x={60 + i * 330} y={1530} fontSize={54} fill={HUB[r.name]} stroke={c.sea} strokeWidth={12} paintOrder="stroke">{r.name} {r.n}</text>)}
      </g>
      <Source>数字＝そこが行き先1位になった都道府県の数</Source>
      <Note>総務省「住民基本台帳人口移動報告」{data.year}年</Note>
    </>
  );
}

export function Ages({ data, t }: { data: AgesProps; t: number }) {
  const [from, step] = [1.6, 1.3];
  const end = from + step * data.ages.length + 0.3;
  const now = Math.max(0, Math.min(data.ages.length - 1, Math.floor((t - from) / step)));
  const home = data.spots[data.home];
  const flows = { into: '', out: '' };
  const counts = React.useMemo(() => data.ages.map((a) => dotCounts(a.partners.map((net, p) => [p, p, Math.abs(net)]), data.perDot)), [data]);
  data.ages.forEach((age, g) => {
    age.partners.forEach((net, p) => {
      const n = counts[g][p];
      for (let i = 0; i < n; i++) {
        const u = (t - from - g * step - ((i + ((p * GOLDEN) % 1)) / n) * step * 0.6) / 0.75;
        if (u <= 0 || u >= 1) continue;
        const bend = 0.14 + (((i * GOLDEN) % 1) - 0.5) * 0.14;
        if (net > 0) flows.into += dot(along(data.spots[p], home, smooth(u), bend));
        else flows.out += dot(along(home, data.spots[p], smooth(u), bend));
      }
    });
  });
  const age = data.ages[now];
  const above = Math.max(0, ...data.ages.map((a) => a.net));
  const span = above + Math.max(0, ...data.ages.map((a) => -a.net));
  const most = data.ages.reduce((m, a) => (Math.abs(a.net) > Math.abs(m.net) ? a : m));
  const signed = (v: number) => (v > 0 ? '＋' : '−') + Math.abs(v).toLocaleString();
  const zero = 1270 + (above / span) * 160;
  return (
    <>
      <InsetFrame />
      <Shapes land={data.land} />
      {data.land.filter((p) => p.code === data.code).map((p, i) => <path key={i} d={p.d} fill="#4a6f9c" stroke="#fff" strokeWidth={1.2} />)}
      <Dots d={flows.into} color={gold} size={7} />
      <Dots d={flows.out} color={blue} size={9} />
      <circle cx={home.x} cy={home.y} r={10} fill="#fff" />
      <Title opacity={during(t, 0, from)} lines={[`${home.name}に来る人、出る人`, <tspan key="a" fill={gold}>年代で分けると？</tspan>]} />
      <g opacity={during(t, from, end)}>
        <text x={60} y={300} fontSize={130}>{age.label}</text>
        <text x={60} y={420} fontSize={84} fill={age.net > 0 ? gold : blue}>{signed(age.net)}人</text>
      </g>
      <Title opacity={during(t, end)} lines={data.headline.map((line, i) => <tspan key={i} fill={/^ほか/.test(line) === data.up ? blue : gold}>{line}</tspan>)} size={80} />
      <text x={60} y={462} fontSize={44} opacity={during(t, end)} stroke={c.sea} strokeWidth={12} paintOrder="stroke">差が一番大きいのは{most.label}　{signed(most.net)}人</text>
      <g>
        {data.ages.map((a, i) => {
          const grow = ramp(t, from + i * step + 0.3, from + i * step + 1);
          const h = (Math.abs(a.net) / span) * 160 * grow;
          const x = 560 + i * 60;
          return (
            <g key={a.label}>
              <rect x={x} y={a.net > 0 ? zero - h : zero} width={44} height={h} fill={a.net > 0 ? gold : blue} />
              <text x={x + 22} y={1486} fontSize={30} textAnchor="middle" opacity={grow}>{a.label.replace(/代|以上/g, '').replace('10歳未満', '0')}</text>
            </g>
          );
        })}
        <path d={`M548 ${zero}H1036`} stroke={c.ink2} strokeWidth={2} opacity={ramp(t, from, from + 0.3)} />
      </g>
      <Source>1つの点＝差し引き{data.perDot}人　金＝{home.name}へ　青＝{home.name}から</Source>
      <Note>総務省「住民基本台帳人口移動報告」{data.year}年　都道府県をまたぐ移動</Note>
    </>
  );
}

export function Morning({ data, t }: { data: MorningProps; t: number }) {
  const [inFrom, inTo, back, backTo, end] = [1.6, 5.2, 7, 10.4, 10.6];
  const travel = 1.3;
  const night = ramp(t, back - 0.4, back + 0.6);
  const day = ramp(t, inFrom, inTo) * (1 - night);
  const move = (list: number[][]) => {
    let d = '';
    list.forEach(([ax, ay, bx, by], i) => {
      const k = (i * GOLDEN) % 1;
      const go = smooth(Math.min(1, Math.max(0, (t - inFrom - k * (inTo - inFrom)) / travel)));
      const home = smooth(Math.min(1, Math.max(0, (t - back - k * (backTo - back - travel)) / travel)));
      const u = go - home;
      d += dot([ax + (bx - ax) * u, ay + (by - ay) * u]);
    });
    return d;
  };
  const [ox, oy] = data.origin;
  const share = Math.min(1, Math.max(0, (t - inFrom - travel / 2) / (inTo - inFrom)));
  return (
    <>
      <rect width={1080} height={1920} fill="#1d4468" opacity={day * 0.55} />
      <g transform={`translate(540 1000) scale(${data.scale}) translate(${-ox} ${-oy})`}>
        {data.land.map((p, i) => <path key={i} d={p.d} fill={p.code === data.focus ? '#34557c' : c.land} stroke={c.sea} strokeWidth={2.4 / data.scale} />)}
      </g>
      <Dots d={move(data.out)} color={blue} size={6} />
      <Dots d={move(data.into)} color={gold} size={6} opacity={0.75} />
      <rect y={0} width={1080} height={440} fill={c.sea} opacity={0.85} />
      <rect y={1450} width={1080} height={470} fill={c.sea} opacity={0.85} />
      <Title opacity={during(t, 0, back)} lines={['朝、東京へ', <tspan key="a" fill={gold}>県境をこえて通う人</tspan>]} />
      <Title opacity={during(t, back, end)} lines={['そして夜、', <tspan key="a" fill={gold}>みんな帰っていく</tspan>]} />
      <Title opacity={during(t, end)} lines={['東京へ通う人は', <><tspan fill={gold}>出ていく人の{(data.inflow / data.outflow).toFixed(1)}倍</tspan></>]} />
      <Below opacity={during(t, inFrom, end)} size={64} fill={gold}>{man(data.inflow * share)}人</Below>
      <g opacity={during(t, end)} fontSize={50}>
        <text x={60} y={1530} fill={gold}>入る {man(data.inflow)}人</text>
        <text x={560} y={1530} fill={blue}>出る {man(data.outflow)}人</text>
      </g>
      <Source>1つの点＝{data.perDot}人　動きと到着の位置はイメージ</Source>
      <Note>総務省「国勢調査」{data.year}年　都道府県をまたぐ通勤</Note>
    </>
  );
}

export function Cargo({ data, t }: { data: CargoProps; t: number }) {
  const counts = React.useMemo(() => dotCounts(data.flows, data.perDot), [data]);
  const [from, to, travel, end] = [1.6, 7, 1.6, 7.6];
  let d = '';
  data.flows.forEach(([a, b], k) => {
    for (let i = 0; i < counts[k]; i++) {
      const u = (t - from - ((i + ((k * GOLDEN) % 1)) / counts[k]) * (to - from)) / travel;
      if (u <= 0.02 || u >= 1) continue;
      const bend = 0.2 + (((i * GOLDEN) % 1) - 0.5) * 0.08;
      const p = along(data.spots[a], data.spots[b], u, bend);
      const q = along(data.spots[a], data.spots[b], Math.max(0, u - 0.05), bend);
      d += `M${q.map((v) => v.toFixed(1)).join(' ')}L${p.map((v) => v.toFixed(1)).join(' ')}`;
    }
  });
  const [first, second] = data.flows;
  const [a, b] = [data.spots[first[0]], data.spots[first[1]]];
  const last = ramp(t, end, end + 0.8);
  const u = Math.max(0, ((t - end - 0.8) / 1.6) % 1);
  const plane = along(a, b, u, 0.2);
  const ahead = along(a, b, u + 0.01, 0.2);
  const heading = (Math.atan2(ahead[1] - plane[1], ahead[0] - plane[0]) * 180) / Math.PI;
  return (
    <>
      <InsetFrame />
      <Shapes land={data.land} />
      <path d={d} stroke={gold} strokeWidth={4.5} strokeLinecap="round" fill="none" opacity={0.85 * (1 - 0.8 * last)} />
      <path d={arc(a, b, 0.2)} pathLength={1} strokeDasharray={1} strokeDashoffset={1 - last} stroke={pink} strokeWidth={12} fill="none" opacity={last > 0 ? 1 : 0} />
      <g opacity={last === 1 ? 1 : 0} transform={`translate(${plane.join(' ')}) rotate(${heading}) scale(1.5)`}>
        <path d="M26 0C26-4 20-5 14-5L4-5L-8-24L-14-24L-7-5L-17-5L-22-12L-26-12L-23 0L-26 12L-22 12L-17 5L-7 5L-14 24L-8 24L4 5L14 5C20 5 26 4 26 0Z" fill="#fff" />
      </g>
      <Title opacity={during(t, 0, 3.6)} lines={['空を飛んでいるのは', <tspan key="a" fill={gold}>人だけじゃない</tspan>]} />
      <Title opacity={during(t, 3.6, end)} lines={['飛行機の荷物が', <tspan key="a" fill={gold}>一番多い区間は？</tspan>]} />
      <Title opacity={during(t, end)} lines={[<tspan key="a" fill={pink}>{a.name}から{b.name}へ</tspan>, `1年で${man(first[2])}トン`]} />
      <Below opacity={during(t, end)} size={46}>2位は{data.spots[second[0]].name}から{data.spots[second[1]].name}へ　{man(second[2])}トン</Below>
      <Source>1本の光＝{data.perDot}トン　都道府県をまたぐ国内の航空貨物</Source>
      <Note>国土交通省「貨物・旅客地域流動調査」{data.year}年度</Note>
    </>
  );
}

const PATH_COLORS = [gold, pink, blue, '#9fb3c8'];
/** 県別の版の見出し。県 → 全国 → 県の順に並べ替え、全国との差が一番大きい進路を言う。 */
function Versus({ data, versus, t, starts }: { data: PathsProps; versus: NonNullable<PathsProps['versus']>; t: number; starts: number[] }) {
  const label = data.labels[versus.group];
  const [mine, all] = data.stages.map((s) => s.counts[versus.group]);
  const color = PATH_COLORS[versus.group];
  return (
    <>
      <Title opacity={during(t, starts[1], starts[2])} lines={['全国だと', <tspan key="a" fill={color}>{label}は{all}人</tspan>]} />
      <Title opacity={during(t, starts[2])} lines={[`${data.stages[0].name}は${label}が`, <tspan key="a" fill={color}>全国より{Math.abs(mine - all)}人{mine > all ? '多い' : '少ない'}</tspan>]} />
      <text x={60} y={480} fontSize={44} opacity={during(t, starts[2])}>{label}の割合は高い順で47都道府県中{versus.rank}位</text>
    </>
  );
}
export function Paths({ data, t }: { data: PathsProps; t: number }) {
  const starts = [1.8, 6, 9.6];
  // 前の場面と同じ列に残れる点は動かさず、増減の分だけを隣へ動かす。
  const plan = React.useMemo(() => {
    const rows: number[][] = [];
    data.stages.forEach((stage, s) => {
      const left = [...stage.counts];
      const before = rows[s - 1];
      const row = Array<number>(100).fill(-1);
      if (before) before.forEach((g, i) => { if (left[g] > 0) { row[i] = g; left[g]--; } });
      row.forEach((g, i) => { if (g < 0) { const k = left.findIndex((v) => v > 0); row[i] = k; left[k]--; } });
      rows.push(row);
    });
    return rows.map((row) => {
      const seen = [0, 0, 0, 0];
      return row.map((g) => {
        const n = seen[g]++;
        return { g, x: 82 + g * 245 + (n % 5) * 42, y: 1350 - Math.floor(n / 5) * 42 };
      });
    });
  }, [data]);
  const stage = t < starts[1] ? 0 : t < starts[2] ? 1 : 2;
  return (
    <>
      {Array.from({ length: 100 }, (_, i) => {
        let at = { x: 141 + (i % 20) * 42, y: 540 + Math.floor(i / 20) * 42 };
        let color: string = c.ink;
        starts.forEach((s, k) => {
          const p = plan[k][i];
          const u = ramp(t, s + ((i * GOLDEN) % 1) * 0.9, s + ((i * GOLDEN) % 1) * 0.9 + 0.9);
          if (u > 0) color = u > 0.5 ? PATH_COLORS[p.g] : color;
          at = { x: at.x + (p.x - at.x) * u, y: at.y + (p.y - at.y) * u };
        });
        return <g key={i} transform={`translate(${at.x.toFixed(1)} ${at.y.toFixed(1)})`} fill={color}><circle cy={-9} r={8} /><path d="M-12 18V9A12 9 0 0 1 12 9V18Z" /></g>;
      })}
      {data.labels.map((label, g) => (
        <g key={label} opacity={ramp(t, 2.4, 3)} textAnchor="middle">
          <text x={166 + g * 245} y={1430} fontSize={42}>{label}</text>
          <text x={166 + g * 245} y={1522} fontSize={66} fill={PATH_COLORS[g]}>{data.stages[stage].counts[g]}</text>
        </g>
      ))}
      <Title opacity={during(t, 0, starts[1])} lines={[data.versus ? data.stages[0].name + 'の高校を出た人が' : '高校を卒業した人が', <tspan key="a" fill={gold}>100人だとしたら</tspan>]} />
      {data.versus && <Versus data={data} versus={data.versus} t={t} starts={starts} />}
      {!data.versus && data.stages.slice(1).map((s, i) => (
        <Title key={s.name} opacity={i ? during(t, starts[2]) : during(t, starts[1], starts[2])} lines={[i ? <tspan key="a" fill={blue}>{s.name}だと</tspan> : <tspan key="a" fill={gold}>{s.name}だと</tspan>, i ? `就職が${s.counts[2]}人` : `${s.counts[0]}人が大学などへ`]} />
      ))}
      <Source>全日制・定時制の高校を卒業した直後の進路</Source>
      <Note>文部科学省「学校基本調査」{data.year}年3月卒業</Note>
    </>
  );
}
