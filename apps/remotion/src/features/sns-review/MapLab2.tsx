// 内部見本の画面 (都道府県版の立体人口・駅・県の対決・100人の村・空撮・地方別の廃線)。登録は MapMotion.tsx。
import React from 'react';
import { continueRender, delayRender } from 'remotion';
import { tone } from './MapLab';
import { blue, c, during, gold, pink, ramp, Source, Title } from './motion-kit';

/** cells は Float32 の [x, y, 2020年, 2050年]。原点は県の中心、県の長辺がおよそ 1。 */
export type LocalProps = { name: string; cells: string; size: [number, number]; borders: number[][][]; fit: number; now: number; next: number; share: number; omitted: string };
export type StationsProps = { area: string; where: string; years: number[]; totals: number[]; borders: number[][][]; stations: { x: number; y: number; v: number[] }[]; top: { name: string; i: number }[] };
export type VersusProps = { a: string; b: string; shapeA: string; shapeB: string; rounds: { label: string; year: string; a: number; b: number; show: [string, string] }[] };
export type VillageProps = { regions: { name: string; now: number; next: number }[] };
export type AerialProps = { levels: { z: number; image: string; width: number; height: number }[]; lines: [number, number][][]; from: number; to: number; year: number; gradual: boolean; km: number; name: string; where: string };
export type RegionProps = { name: string; prefs: string[]; rail: string; closed: string; labels: { text: string; x: number; y: number; px: number; py: number; anchor: 'start' | 'end' }[]; count: number; last: number };

const Note = ({ y, children }: { y: number; children: React.ReactNode }) => <text x={60} y={y} fontSize={30} fontWeight={400} fill={c.ink2}>{children}</text>;
const man = (v: number) => (v >= 1e6 ? Math.round(v / 1e4).toLocaleString() : (v / 1e4).toFixed(1)) + '万人';

/** 1枚の canvas に毎フレーム描く。 */
function Canvas({ draw }: { draw: (g: CanvasRenderingContext2D) => void }) {
  const ref = React.useRef<HTMLCanvasElement>(null);
  React.useLayoutEffect(() => {
    const handle = delayRender('canvas');
    const g = ref.current!.getContext('2d')!;
    g.clearRect(0, 0, 1080, 1920);
    draw(g);
    continueRender(handle);
  });
  return <foreignObject width={1080} height={1920}><canvas ref={ref} width={1080} height={1920} /></foreignObject>;
}
type Place = (x: number, y: number) => [number, number];
const tilt = (degrees: number, scale: number, cy: number, flat = 0.72): Place => {
  const a = (degrees * Math.PI) / 180;
  const cos = Math.cos(a);
  const sin = Math.sin(a);
  return (x, y) => [540 + (x * cos - y * sin) * scale, cy + (x * sin + y * cos) * scale * flat];
};
function outlines(g: CanvasRenderingContext2D, borders: number[][][], place: Place, fill: boolean) {
  g.beginPath();
  for (const ring of borders) ring.forEach(([x, y], i) => { const p = place(x, y); if (i) g.lineTo(...p); else g.moveTo(...p); });
  if (fill) { g.fillStyle = '#16263c'; g.fill('evenodd'); }
  g.strokeStyle = 'rgba(150,180,215,.32)';
  g.lineWidth = 1.5;
  g.stroke();
}

export function Local({ data, t }: { data: LocalProps; t: number }) {
  const cells = React.useMemo(() => new Float32Array(Uint8Array.from(atob(data.cells), (v) => v.charCodeAt(0)).buffer), [data.cells]);
  const n = cells.length / 4;
  const max = React.useMemo(() => { let m = 0; for (let i = 0; i < n; i++) m = Math.max(m, cells[i * 4 + 2], cells[i * 4 + 3]); return m; }, [cells, n]);
  const rise = ramp(t, 0.5, 2.2, 0.01, 1);
  const future = ramp(t, 4.4, 6);
  const lost = ramp(t, 7, 7.8);
  const place = tilt(ramp(t, 0, 11) * 36 - 18, data.fit, 1080);
  return (
    <>
      <Canvas draw={(g) => {
        outlines(g, data.borders, place, true);
        const w = data.size[0] * data.fit;
        const h0 = data.size[1] * data.fit * 0.72;
        const order = Array.from({ length: n }, (_, i) => [i, place(cells[i * 4], cells[i * 4 + 1])] as const).sort((a, b) => a[1][1] - b[1][1]);
        for (const [i, [x, y]] of order) {
          const now = cells[i * 4 + 2];
          const next = cells[i * 4 + 3];
          const people = now + (next - now) * future;
          if (next === 0 && lost > 0) {
            g.fillStyle = `rgba(255,95,150,${0.3 + 0.7 * lost})`;
            g.fillRect(x - w / 2, y - h0 / 2, w, h0);
            continue;
          }
          const h = (people / max) * 430 * rise;
          const v = Math.min(1, Math.log10(1 + people) / 4.4);
          g.fillStyle = tone(v, 1 - 0.55 * lost);
          g.fillRect(x - w / 2, y - h - h0 / 2, w, h + h0);
        }
      }} />
      <Title opacity={during(t, 0, 4.4)} lines={[<><tspan fill={gold}>{data.name}</tspan>の人口を</>, '山の高さにすると']} />
      <Title opacity={during(t, 4.4, 7)} lines={['2050年の推計では', <>人口が<tspan fill={data.next > data.now ? gold : blue}>{Math.abs((data.next / data.now - 1) * 100).toFixed(1)}%{data.next > data.now ? '増える' : '減る'}</tspan></>]} />
      <Title opacity={during(t, 7)} lines={data.share >= 5
        ? [<tspan key="a" fill={pink}>{data.share}%の区画から</tspan>, '人がいなくなる']
        : ['人がいなくなる区画は', <tspan key="a" fill={pink}>{data.share < 1 ? '1%未満' : data.share + '%だけ'}</tspan>]} />
      <text x={60} y={1525} fontSize={56} opacity={during(t, 0, 5.2)}>2020年　{man(data.now)}</text>
      <text x={60} y={1525} fontSize={56} opacity={during(t, 5.2)}>2050年　{man(data.next)}</text>
      <Source>高さ＝1km区画の人口（地域内の最大を基準）{data.omitted}</Source>
      <Note y={1636}>国土数値情報「将来推計人口」を加工</Note>
    </>
  );
}

export function Stations({ data, t }: { data: StationsProps; t: number }) {
  // 2019年までは速く、2020年でゆっくり止める。
  const last = data.years.length - 1;
  const at2019 = data.years.indexOf(2019);
  const at = t < 5 ? ramp(t, 1.8, 5, 0, at2019) : t < 7 ? ramp(t, 5.4, 6.6, at2019, at2019 + 1) : ramp(t, 8, 10.4, at2019 + 1, last);
  const i = Math.min(last - 1, Math.floor(at));
  const mix = (v: number[]) => v[i] + (v[i + 1] - v[i]) * (at - i);
  const year = data.years[Math.round(at)];
  const rise = ramp(t, 0.2, 1.6, 0.01, 1);
  const max = Math.max(...data.stations.flatMap((s) => s.v));
  const place = tilt(ramp(t, 0, 13) * 30 - 15, 1000, 1080);
  const drop = Math.round((1 - data.totals[at2019 + 1] / data.totals[at2019]) * 100);
  const back = Math.round((data.totals[last] / data.totals[at2019]) * 100);
  return (
    <>
      <Canvas draw={(g) => {
        outlines(g, data.borders, place, true);
        const all = data.stations.map((s) => ({ p: place(s.x, s.y), v: mix(s.v) })).sort((a, b) => a.p[1] - b.p[1]);
        for (const { p: [x, y], v } of all) {
          const h = (v / max) * 600 * rise;
          const light = g.createLinearGradient(0, y, 0, y - h - 6);
          light.addColorStop(0, 'rgba(67,160,230,.55)');
          light.addColorStop(1, v > max * 0.12 ? '#ffe2a8' : '#8fd4ff');
          g.fillStyle = light;
          g.fillRect(x - 2.5, y - h - 4, 5, h + 6);
        }
      }} />
      <Title opacity={during(t, 0, 1.8)} lines={[data.area + 'の駅を使う人を', <tspan key="a" fill={gold}>光の高さにすると</tspan>]} />
      <Title opacity={during(t, 1.8, 6.4)} size={150} lines={[<>{year}<tspan fontSize={70}>年</tspan></>]} />
      <Title opacity={during(t, 6.4, 8)} lines={['2020年、光は', <tspan key="a" fill={blue}>{drop}%縮んだ</tspan>]} />
      <Title opacity={during(t, 8, 10.6)} size={150} lines={[<>{year}<tspan fontSize={70}>年</tspan></>]} />
      <Title opacity={during(t, 10.6)} lines={[<>{data.years[last]}年の{data.area}は</>, <>2019年の<tspan fill={gold}>{back}%</tspan>{back < 100 ? 'まで回復' : 'に'}</>]} />
      <text x={60} y={1525} fontSize={52}>1日のべ {Math.round(mix(data.totals) / 1e4).toLocaleString()}万人</text>
      <Source>{data.where}の駅　毎年の値がある{data.stations.length.toLocaleString()}件（路線・会社ごと）</Source>
      <Note y={1636}>国土数値情報「駅別乗降客数」を加工</Note>
    </>
  );
}

export function Versus({ data, t }: { data: VersusProps; t: number }) {
  const START = 1.8;
  const EACH = 1.7;
  const colours = [gold, blue];
  const score = [0, 0];
  data.rounds.forEach((r, i) => { if (t >= START + i * EACH + 0.9) score[r.a > r.b ? 0 : 1]++; });
  const end = START + data.rounds.length * EACH + 0.2;
  return (
    <>
      {[data.shapeA, data.shapeB].map((d, k) => <path key={k} d={d} fill={colours[k]} />)}
      {[data.a, data.b].map((name, k) => (
        <g key={name}>
          <text x={k ? 885 : 195} y={820} fontSize={76} textAnchor="middle">{name}</text>
          <text x={k ? 640 : 440} y={680} fontSize={150} textAnchor="middle" fill={colours[k]} opacity={during(t, START)}>{score[k]}</text>
        </g>
      ))}
      <Title opacity={during(t, 0, end)} lines={[<><tspan fill={gold}>{data.a}</tspan>と<tspan fill={blue}>{data.b}</tspan></>, '数字で比べると？']} />
      <Title opacity={during(t, end)} lines={[score[0] === score[1] ? <>{score[0]}対{score[1]}で<tspan fill={pink}>引き分け</tspan></> : <>{score[0]}対{score[1]}で<tspan fill={colours[score[0] > score[1] ? 0 : 1]}>{score[0] > score[1] ? data.a : data.b}の勝ち</tspan></>, '次は何で比べる？']} />
      {data.rounds.map((r, i) => {
        const from = START + i * EACH;
        const y = 940 + i * 104;
        const grow = ramp(t, from + 0.2, from + 0.9);
        const top = Math.max(r.a, r.b);
        return (
          <g key={r.label} opacity={during(t, from)}>
            {[r.a, r.b].map((v, k) => {
              const w = (v / top) * 330 * grow;
              const win = v === top;
              return (
                <g key={k}>
                  <rect x={k ? 710 : 370 - w} y={y - 40} width={k ? Math.min(w, 330) : w} height={76} fill={colours[k]} rx={8} opacity={win ? 1 : 0.35} />
                  <text x={k ? 1024 : 56} y={y + 13} fontSize={38} textAnchor={k ? 'end' : 'start'} fill="#fff" stroke={c.sea} strokeWidth={8} paintOrder="stroke">{r.show[k]}</text>
                </g>
              );
            })}
            <text x={540} y={y + 13} fontSize={38} textAnchor="middle">{r.label}</text>
          </g>
        );
      })}
      <text x={60} y={1590} fontSize={30} fontWeight={400} fill={c.ink2}>{data.rounds.map((r) => r.label + r.year).slice(0, 3).join('　')}</text>
      <Note y={1632}>{data.rounds.map((r) => r.label + r.year).slice(3).join('　')}</Note>
      <Note y={1674}>e-Stat の各統計　日照は県を代表する気象台の観測値</Note>
    </>
  );
}

function Person({ x, y, fill, opacity }: { x: number; y: number; fill: string; opacity: number }) {
  return <g transform={`translate(${x} ${y})`} fill={fill} opacity={opacity}><circle cy={-34} r={13} /><path d="M-19 26V0a19 19 0 0 1 38 0V26Z" /></g>;
}
const REGION_COLOURS = ['#7fc8f8', '#5fa8e8', '#ffc467', '#8fe0c0', '#ff8fb3', '#c0a5f5', '#f5a97f', '#e6e27a'];
export function Village({ data, t }: { data: VillageProps; t: number }) {
  const people = data.regions.flatMap((r, k) => Array.from({ length: r.now }, (_, i) => ({ k, first: i === 0, stays: i < r.next })));
  const next = data.regions.reduce((s, r) => s + r.next, 0);
  const gone = people.filter((p) => !p.stays).length;
  let leaving = 0;
  const split = ramp(t, 3, 4.6);
  let y0 = 640;
  const rows = data.regions.map((r) => { const y = y0; y0 += Math.ceil(r.now / 18) * 74 + 26; return y; });
  const seen = data.regions.map(() => 0);
  return (
    <>
      {people.map((p, i) => {
        const j = seen[p.k]++;
        const a = { x: 108 + (i % 10) * 96, y: 600 + Math.floor(i / 10) * 88 };
        const b = { x: 262 + (j % 18) * 45, y: rows[p.k] + Math.floor(j / 18) * 74 };
        const out = p.stays ? 0 : ramp(t, 7 + (leaving++ / gone) * 2, 7.4 + (leaving / gone) * 2);
        return <Person key={i} x={a.x + (b.x - a.x) * split} y={a.y + (b.y - a.y) * split} fill={split > 0.5 ? REGION_COLOURS[p.k] : '#dfe9f5'} opacity={1 - 0.88 * out} />;
      })}
      {data.regions.map((r, k) => (
        <g key={r.name} opacity={during(t, 4.4)}>
          <text x={60} y={rows[k] + 2} fontSize={36} fill={REGION_COLOURS[k]}>{r.name}</text>
          <text x={60} y={rows[k] + 42} fontSize={32}>{t < 9.4 ? r.now : r.next}人</text>
        </g>
      ))}
      <Title opacity={during(t, 0, 3)} lines={['もし日本が', <><tspan fill={gold}>100人の村</tspan>だったら</>]} />
      <Title opacity={during(t, 3, 6.6)} lines={[<><tspan fill={REGION_COLOURS[2]}>{data.regions[2].now}人</tspan>が関東、</>, <>北海道は<tspan fill={REGION_COLOURS[0]}>{data.regions[0].now}人</tspan></>]} />
      <Title opacity={during(t, 6.6)} lines={['2050年、村は', <><tspan fill={pink}>{next}人</tspan>になる</>]} />
      <Source>2020年の人口を100人に換算　2050年は推計</Source>
      <Note y={1636}>国土数値情報「将来推計人口」を加工</Note>
    </>
  );
}

export function Aerial({ data, t }: { data: AerialProps; t: number }) {
  const zoom = data.from + (data.to - data.from) * ramp(t, 1.6, 9.4);
  const draw = ramp(t, 3.4, 5.6);
  const lower = data.levels.findLast((l) => l.z <= zoom) ?? data.levels[0];
  const upper = data.levels.find((l) => l.z === lower.z + 1);
  const blend = zoom - lower.z;
  const image = (l: AerialProps['levels'][number], opacity: number) => {
    const s = Math.pow(2, zoom - l.z);
    return <image key={l.z} href={l.image} x={540 - (l.width / 2) * s} y={960 - (l.height / 2) * s} width={l.width * s} height={l.height * s} opacity={opacity} preserveAspectRatio="none" />;
  };
  const size = 256 * Math.pow(2, zoom);
  const paths = data.lines.map((line) => 'M' + line.map(([x, y]) => (540 + x * size).toFixed(1) + ' ' + (960 + y * size).toFixed(1)).join('L'));
  return (
    <>
      {image(lower, 1)}
      {upper && image(upper, Math.max(0, (blend - 0.55) / 0.45))}
      {([['#fff', 13, 0.75], ['#ff2f7e', 8, 1]] as const).map(([stroke, width, opacity]) => paths.map((d, i) => (
        <path key={stroke + i} d={d} fill="none" stroke={stroke} strokeWidth={width} opacity={opacity * during(t, 3.4)} strokeLinejoin="round" pathLength={1} strokeDasharray={1} strokeDashoffset={1 - draw} />
      )))}
      <defs>
        <linearGradient id="shade" x1="0" x2="0" y1="0" y2="1">
          <stop offset="0" stopColor={c.sea} stopOpacity=".92" /><stop offset=".22" stopColor={c.sea} stopOpacity=".72" /><stop offset=".32" stopColor={c.sea} stopOpacity="0" />
          <stop offset=".72" stopColor={c.sea} stopOpacity="0" /><stop offset=".81" stopColor={c.sea} stopOpacity=".86" /><stop offset="1" stopColor={c.sea} stopOpacity=".94" />
        </linearGradient>
      </defs>
      <rect width={1080} height={1920} fill="url(#shade)" />
      <Title opacity={during(t, 0, 3.4)} lines={[data.where, <tspan key="a" fill="#ff7fae">もう無い線路</tspan>]} />
      <Title opacity={during(t, 3.4, 7.4)} lines={[data.name + 'の', <tspan key="a" fill="#ff7fae">約{data.km}km</tspan>]} />
      <Title opacity={during(t, 7.4)} lines={['ここに駅と線路があった', <tspan key="a" fill="#ff7fae">{data.year}年{data.gradual ? 'までに' : 'に'}廃止</tspan>]} />
      <Source>国土地理院「全国最新写真（シームレス）」に廃線を重ねて加工</Source>
      <Note y={1632}>国土数値情報「鉄道時系列データ」を加工</Note>
      <Note y={1674}>Landsat8画像（GSI,TSIC,GEO Grid/AIST）、（courtesy of the</Note>
      <Note y={1716}>U.S. Geological Survey）、海底地形（GEBCO）</Note>
    </>
  );
}

export function Region({ data }: { data: RegionProps }) {
  return (
    <>
      {data.prefs.map((d, i) => <path key={i} d={d} fill={c.land} stroke="#3d5a7d" strokeWidth={2} />)}
      <path d={data.rail} fill="none" stroke="#dfe9f5" strokeWidth={2.2} strokeLinejoin="round" opacity={0.8} />
      <path d={data.closed} fill="none" stroke="#ff5f96" strokeWidth={5.5} strokeLinecap="round" strokeLinejoin="round" />
      {data.labels.map((l) => (
        <g key={l.text}>
          <path d={`M${l.px} ${l.py}L${l.x} ${l.y - 10}`} stroke="#fff" strokeWidth={2} />
          <circle cx={l.px} cy={l.py} r={6} fill="#fff" />
          <text x={l.x} y={l.y} fontSize={30} textAnchor={l.anchor} stroke={c.sea} strokeWidth={9} paintOrder="stroke">{l.text}</text>
        </g>
      ))}
      <text x={56} y={118} fontSize={72}><tspan fill="#ff5f96">{data.name}</tspan>の</text>
      <text x={56} y={210} fontSize={72}>消えた線路</text>
      <Note y={1268}>ピンク＝1950年より後に廃止（付け替えを含む）　白＝{data.last}年の鉄道</Note>
      <Note y={1312}>国土数値情報「鉄道時系列データ」を加工</Note>
    </>
  );
}
