// 内部見本の画面 (立体の人口・人の流れ・鉄道と高速道路) と1枚画像。登録は MapMotion.tsx。
import React from 'react';
import { continueRender, delayRender } from 'remotion';
import { blue, c, during, gold, InsetFrame, pink, ramp, Source, Title } from './motion-kit';

/** cells は Float32 の [x, y, 2020年, 2050年] の並び。x・y は日本の中心を原点にした図法上の位置。 */
export type PeaksProps = { cells: string; count: number; emptied: number; inset: number[][] };
export type FlowProps = { name: string; perDot: number; prefs: string[]; year: number; inflow: number; outflow: number; partners: { name: string; x: number; y: number; inflow: number; outflow: number }[]; tokyo: { x: number; y: number } };
type Line = { d: string; s: number; e: number };
/** name があるときは1つの地方の図。 */
export type NetworksProps = { name?: string; prefs: string[]; rail: Line[]; closed: { d: string; y: number }[]; road: Line[]; km: { year: number; rail: number; road: number }[] };
export type HalfProps = { prefs: string[]; half: string; rest: string; areaShare: number };
export type SizesProps = { circles: { name: string; x: number; y: number; r: number; change: number }[]; theme?: { title: string; first: string; share: number; note: string; missing: number } };

const Note = ({ y, children }: { y: number; children: React.ReactNode }) => (
  <text x={60} y={y} fontSize={30} fontWeight={400} fill={c.ink2}>{children}</text>
);
const Land = ({ prefs }: { prefs: string[] }) => <>{prefs.map((d, i) => <path key={i} d={d} fill={c.land} stroke={c.sea} strokeWidth={1.8} />)}</>;

/** 紺から青、金、白へ。緑を通らないよう RGB で補間する。 */
const TONES = [[38, 66, 104], [58, 120, 180], [120, 190, 225], [255, 196, 103], [255, 246, 220]];
export const tone = (v: number, alpha: number) => {
  const at = Math.min(3.999, Math.pow(v, 1.7) * 4);
  const i = Math.floor(at);
  return `rgba(${TONES[i].map((a, k) => Math.round(a + (TONES[i + 1][k] - a) * (at - i))).join()},${alpha})`;
};
export function Peaks({ data, t }: { data: PeaksProps; t: number }) {
  const canvas = React.useRef<HTMLCanvasElement>(null);
  const cells = React.useMemo(() => new Float32Array(Uint8Array.from(atob(data.cells), (v) => v.charCodeAt(0)).buffer), [data.cells]);
  const rise = ramp(t, 0.6, 2.6, 0.02, 1);
  const future = ramp(t, 6.2, 8.4);
  const lost = ramp(t, 9.4, 10.4);
  const angle = ((ramp(t, 0, 14) * 30 - 22) * Math.PI) / 180;
  React.useLayoutEffect(() => {
    const handle = delayRender('peaks');
    const g = canvas.current!.getContext('2d')!;
    g.clearRect(0, 0, 1080, 1920);
    const cos = Math.cos(angle);
    const sin = Math.sin(angle);
    const place = (x: number, y: number) => [535 + (x * cos - y * sin) * 55, 990 + (x * sin + y * cos) * 55 * 0.72];
    g.strokeStyle = 'rgba(160,185,215,.5)';
    g.lineWidth = 3;
    g.beginPath();
    data.inset.forEach(([x, y], i) => { const [a, b] = place(x, y); if (i) g.lineTo(a, b); else g.moveTo(a, b); });
    g.stroke();
    // 奥から手前へ描く。
    const n = cells.length / 4;
    const depth = new Float32Array(n);
    for (let i = 0; i < n; i++) depth[i] = cells[i * 4] * sin + cells[i * 4 + 1] * cos;
    const order = Uint32Array.from({ length: n }, (_, i) => i).sort((a, b) => depth[a] - depth[b]);
    for (const i of order) {
      const now = cells[i * 4 + 2];
      const next = cells[i * 4 + 3];
      const people = now + (next - now) * future;
      const [x, y] = place(cells[i * 4], cells[i * 4 + 1]);
      const gone = next === 0;
      const level = Math.min(1, Math.log10(1 + people) / 4.4);
      const h = (people / 100) * rise;
      if (gone && lost > 0) {
        g.fillStyle = `rgba(255,95,150,${0.25 + 0.75 * lost})`;
        g.fillRect(x - 0.9, y - 1.4, 1.8, 2);
        continue;
      }
      const dim = 1 - 0.62 * lost;
      g.fillStyle = tone(level, dim);
      g.fillRect(x - 0.8, y - h, 1.6, h + 1.4);
    }
    continueRender(handle);
  }, [angle, cells, data.inset, future, lost, rise]);
  const share = Math.round((data.emptied / data.count) * 100);
  return (
    <>
      <foreignObject width={1080} height={1920}><canvas ref={canvas} width={1080} height={1920} /></foreignObject>
      <Title opacity={during(t, 0, 3)} lines={['日本の人口を', <tspan key="a" fill={gold}>山の高さにすると</tspan>]} />
      <Title opacity={during(t, 3, 6.2)} lines={['高い山は', <tspan key="a" fill={gold}>ごく一部だけ</tspan>]} />
      <Title opacity={during(t, 6.2, 9.4)} lines={['2050年の推計では', '山が低くなり…']} />
      <Title opacity={during(t, 9.4)} lines={[<tspan key="a" fill={pink}>{share}%の区画から</tspan>, '人がいなくなる']} />
      <text x={60} y={1525} fontSize={64}>{t < 7.3 ? '2020年' : '2050年'}</text>
      <Source>高さ＝1km区画の人口　沖縄県は位置を移動、小笠原は省略</Source>
      <Note y={1636}>国土数値情報「将来推計人口」を加工</Note>
    </>
  );
}

export function Flow({ data, t }: { data: FlowProps; t: number }) {
  const PER_DOT = data.perDot;
  const isTokyo = data.name === '東京都';
  const net = data.inflow - data.outflow;
  const top = data.partners.reduce((m, p) => (p.outflow > m.outflow ? p : m));
  const from = 1.8;
  const to = 8;
  const travel = 1.5;
  const dots: React.ReactNode[] = [];
  const losing = data.partners.filter((p) => p.outflow > p.inflow);
  const end = ramp(t, 9, 9.6);
  data.partners.forEach((p, k) => {
    for (const [people, into] of [[p.inflow, true], [p.outflow, false]] as const) {
      const n = Math.round(people / PER_DOT);
      for (let i = 0; i < n; i++) {
        // 1年分を一定の間隔で流し、県ごとに出る時刻をずらす。
        const start = from + ((i + ((k * 0.618) % 1)) / n) * (to - from);
        const u = (t - start) / travel;
        if (u <= 0 || u >= 1) continue;
        const a = into ? p : data.tokyo;
        const b = into ? data.tokyo : p;
        const dx = b.x - a.x;
        const dy = b.y - a.y;
        const spread = 0.16 + (((i * 0.618) % 1) - 0.5) * 0.12;
        const mx = (a.x + b.x) / 2 - dy * spread;
        const my = (a.y + b.y) / 2 + dx * spread;
        const e = u * u * (3 - 2 * u);
        const v = 1 - e;
        dots.push(<circle key={k + '-' + (into ? 1 : 0) + '-' + i} cx={v * v * a.x + 2 * v * e * mx + e * e * b.x} cy={v * v * a.y + 2 * v * e * my + e * e * b.y} r={3.6} fill={into ? gold : blue} opacity={0.9} />);
      }
    }
  });
  const done = Math.min(1, Math.max(0, (t - from - travel) / (to - from)));
  const man = (v: number) => (isTokyo ? (v / 10000).toFixed(1) + '万' : Math.round(v).toLocaleString());
  return (
    <>
      <InsetFrame />
      <Land prefs={data.prefs} />
      {dots}
      <circle cx={data.tokyo.x} cy={data.tokyo.y} r={16 + 4 * Math.sin(t * 6)} fill="#fff" />
      {(isTokyo ? losing : [top]).map((p) => <circle key={p.name} cx={p.x} cy={p.y} r={24} fill="none" stroke={blue} strokeWidth={7} opacity={end} />)}
      <Title opacity={during(t, 0, 9)} size={data.name.length > 3 ? 76 : 84} lines={[<>{data.year}年に<tspan fill={gold}>{isTokyo ? '東京' : data.name}へ来た人</tspan></>, <>と<tspan fill={blue}>出ていった人</tspan></>]} />
      <Title opacity={during(t, 9)} size={76} lines={isTokyo ? ['東京から出る方が多い', <>相手は<tspan fill={blue}>{losing.length}県だけ</tspan></>] : [data.name + (net < 0 ? 'は出た人のほうが' : 'は来た人のほうが'), <><tspan fill={net < 0 ? blue : gold}>{Math.abs(net).toLocaleString()}人</tspan>多い</>]} />
      <g opacity={during(t, 1.8, 9)} fontSize={50}>
        <text x={60} y={1536} fill={gold}>来た {man(data.inflow * done)}人</text>
        <text x={560} y={1536} fill={blue}>出た {man(data.outflow * done)}人</text>
      </g>
      <g opacity={during(t, 9)}><text x={60} y={1536} fontSize={50} fill={blue}>{!isTokyo ? '行き先の1位は' + top.name + '　' + top.outflow.toLocaleString() + '人' : losing.map((p) => p.name.replace(/県$/, '') + 'へ差引' + (p.outflow - p.inflow).toLocaleString() + '人').join('　')}</text></g>
      <Source>1つの点＝約{PER_DOT}人　都道府県をまたぐ引っ越し</Source>
      <Note y={1636}>総務省「住民基本台帳人口移動報告」{data.year}年</Note>
    </>
  );
}

const CLOSED = '#ff5f96';
export function Networks({ data, t }: { data: NetworksProps; t: number }) {
  const first = data.km[0].year;
  const last = data.km.at(-1)!.year;
  const at = ramp(t, 1.8, 10.6, 0, 1);
  // 一定の速さで年を進める。
  const linear = Math.min(1, Math.max(0, (t - 1.8) / 8.8));
  const year = Math.round(first + (last - first) * linear);
  const km = data.km[year - first];
  const n = (v: number) => Math.round(v / 100) / 10;
  const show = (v: number) => (data.name ? Math.round(v).toLocaleString() + 'km' : n(v).toFixed(1) + '千km');
  const change = Math.round((data.km.at(-1)!.rail / data.km[0].rail - 1) * 100);
  return (
    <>
      {!data.name && <InsetFrame />}
      <Land prefs={data.prefs} />
      <g fill="none" strokeLinecap="round">
        {data.closed.filter((l) => l.y <= year).map((l, i) => <path key={i} d={l.d} stroke={CLOSED} strokeWidth={year - l.y < 3 && at < 1 ? 7 : 2.4} opacity={year - l.y < 3 && at < 1 ? 1 : 0.6} />)}
        <path d={data.rail.filter((l) => l.s <= year && l.e >= year).map((l) => l.d).join('')} stroke="#fff" strokeWidth={2.4} opacity={0.9} />
        <path d={data.road.filter((l) => l.s <= year && l.e >= year).map((l) => l.d).join('')} stroke={gold} strokeWidth={3.4} />
      </g>
      <Title opacity={during(t, 0, 1.8)} lines={[(data.name ?? '日本') + 'の線路は', '増えた？　減った？']} />
      <Title opacity={during(t, 1.8, 11)} size={150} lines={[<>{year}<tspan fontSize={70}>年</tspan></>]} />
      <Title opacity={during(t, 11)} lines={data.name ? [Math.abs(change) < 3 ? data.name + 'の線路はほぼ同じ' : <>{data.name}の線路は<tspan fill={CLOSED}>{Math.abs(change)}%{change < 0 ? '短く' : '長く'}</tspan></>, <>高速道路は<tspan fill={gold}>{Math.round(km.road).toLocaleString()}km</tspan>に</>] : ['線路の長さはほぼ同じ', <>でも<tspan fill={CLOSED}>場所が入れ替わった</tspan></>]} />
      <g fontSize={46}>
        <text x={60} y={1532}>鉄道 {show(km.rail)}</text>
        <text x={560} y={1532} fill={gold}>高速道路 {show(km.road)}</text>
      </g>
      <Source>ピンクは{first}年より後に廃止された区間　長さは線データから計算</Source>
      <Note y={1636}>国土数値情報「鉄道時系列」「高速道路時系列」を加工</Note>
    </>
  );
}

const StillInset = () => <path d="M56 540H390L456 474V280" fill="none" stroke={c.ink2} strokeWidth={3} opacity={0.5} />;
const StillTitle = ({ lines }: { lines: React.ReactNode[] }) => <>{lines.map((l, i) => <text key={i} x={56} y={118 + i * 92} fontSize={72}>{l}</text>)}</>;
export function Half({ data }: { data: HalfProps }) {
  return (
    <>
      <StillInset />
      <Land prefs={data.prefs} />
      <path d={data.rest} fill="#4a6c93" />
      <path d={data.half} fill={gold} />
      <StillTitle lines={['日本の人口の半分は', <><tspan fill={gold}>この黄色</tspan>に住んでいる</>]} />
      <text x={56} y={1236} fontSize={52}>面積は国土の<tspan fill={gold}>約{data.areaShare}%</tspan></text>
      <Note y={1312}>2020年の1km区画　国土数値情報「将来推計人口」を加工</Note>
    </>
  );
}
export function Sizes({ data }: { data: SizesProps }) {
  const colour = (v: number) => (v > 0 ? gold : v > -15 ? '#6fb7d8' : v > -25 ? '#4a8fc0' : v > -35 ? '#3b66a8' : '#4b4590');
  const steps = [['増える', 1], ['〜15%減', -1], ['15〜25%減', -20], ['25〜35%減', -30], ['35%超の減', -40]] as const;
  return (
    <>
      {data.circles.map((p) => (
        <g key={p.name}>
          <circle cx={p.x} cy={p.y} r={p.r} fill={colour(p.change)} />
          {(!data.theme || p.r > (p.name.length > 2 ? 40 : 29)) && <text x={p.x} y={p.y + Math.min(34, Math.max(30, p.r * 0.5)) * 0.36} textAnchor="middle" fontSize={Math.min(44, Math.max(30, p.r * 0.5))} fill={p.change > -15 ? c.sea : '#fff'}>{p.name}</text>}
        </g>
      ))}
      {data.theme ? (
        <>
          <StillTitle lines={[data.theme.title + 'で描いた', <>日本　<tspan fill={gold}>1位は{data.theme.first}</tspan></>]} />
          <text x={56} y={330} fontSize={44}>全国の<tspan fill={gold}>約{data.theme.share}%</tspan></text>
          <Note y={1268}>円の面積＝{data.theme.title}　黄色＝上位5　小さい県は名前を省略</Note>
          <Note y={1312}>{data.theme.note}{data.theme.missing ? '　値が0の県は省略' : ''}</Note>
        </>
      ) : <>
      <StillTitle lines={['人口の大きさで描いた', <>日本　<tspan fill={gold}>増えるのは東京だけ</tspan></>]} />
      {steps.map(([label, v], i) => (
        <g key={label}><circle cx={74} cy={330 + i * 50} r={15} fill={colour(v)} /><text x={102} y={341 + i * 50} fontSize={32}>{label}</text></g>
      ))}
      <Note y={1268}>円の面積＝2020年の人口　色＝2050年までの増減（推計）</Note>
      <Note y={1312}>国土数値情報「将来推計人口」を加工</Note>
      </>}
    </>
  );
}
export function Gone({ data }: { data: NetworksProps }) {
  const last = data.km.at(-1)!.year;
  return (
    <>
      <StillInset />
      <Land prefs={data.prefs} />
      <g fill="none" strokeLinecap="round">
        <path d={data.closed.map((l) => l.d).join('')} stroke={CLOSED} strokeWidth={3.6} />
        <path d={data.rail.filter((l) => l.e >= last).map((l) => l.d).join('')} stroke="#dfe9f5" strokeWidth={1.8} />
      </g>
      <StillTitle lines={['あなたの街にも、', <><tspan fill={CLOSED}>消えた線路</tspan>はある？</>]} />
      <Note y={1268}>ピンク＝{data.km[0].year}年より後に廃止　白＝{last}年の鉄道</Note>
      <Note y={1312}>国土数値情報「鉄道時系列データ」を加工</Note>
    </>
  );
}
