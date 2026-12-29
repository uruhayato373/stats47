// 内部比較専用。配信用の Root には登録しない。生成は scripts/pipeline/map-motion.ts。
import React from 'react';
import { cancelRender, Composition, getInputProps, registerRoot, useCurrentFrame } from 'remotion';
import { useBuzzMapFonts } from '../buzz-map/useBuzzMapFonts';
import { labelDefects } from './legibility';
import { Dense, Hundred, Terrain } from './MapExpand';
import type { DenseProps, HundredProps, TerrainProps } from './MapExpand';
import { Flow, Gone, Half, Networks, Peaks, Sizes } from './MapLab';
import type { FlowProps, HalfProps, NetworksProps, PeaksProps, SizesProps } from './MapLab';
import { Aerial, Local, Region, Stations, Versus, Village } from './MapLab2';
import type { AerialProps, LocalProps, RegionProps, StationsProps, VersusProps, VillageProps } from './MapLab2';
import { Ages, Cargo, Hubs, Morning, Paths, Swarm } from './Moves';
import type { AgesProps, CargoProps, HubsProps, MorningProps, PathsProps, SwarmProps } from './Moves';
import { blue, c, during, FPS, gold, InsetFrame, pink, ramp, Source, Title } from './motion-kit';

export type FloodProps = { name: string; omitted: string; land: string[]; zone: string; points: { x: number; y: number; hit: boolean; shown: boolean }[]; nationalShare: number };
export type ZoomProps = {
  code: string;
  name: string;
  omitted: string;
  prefs: { code: string; d: string }[];
  cells: { up: string; down: string };
  count: { up: number; down: number };
  /** 増減のない区画の数。 */
  same: number;
  borders: string;
  focus: { x: number; y: number; width: number; height: number };
  rate: number;
};
export type QuizProps = { prefs: string[]; points: { x: number; y: number; code: string }[]; hints: { code: string; name: string }[]; total: number; hits: number; answer: [string, string]; stat: string; source: string; omitted: number };
type Props = { kind: 'flood'; data: FloodProps } | { kind: 'zoom'; data: ZoomProps } | { kind: 'quiz'; data: QuizProps }
  | { kind: 'peaks'; data: PeaksProps } | { kind: 'flow'; data: FlowProps } | { kind: 'networks'; data: NetworksProps }
  | { kind: 'half'; data: HalfProps } | { kind: 'sizes'; data: SizesProps } | { kind: 'gone'; data: NetworksProps }
  | { kind: 'local'; data: LocalProps } | { kind: 'stations'; data: StationsProps } | { kind: 'versus'; data: VersusProps }
  | { kind: 'dense'; data: DenseProps } | { kind: 'hundred'; data: HundredProps } | { kind: 'terrain'; data: TerrainProps }
  | { kind: 'village'; data: VillageProps } | { kind: 'aerial'; data: AerialProps } | { kind: 'region'; data: RegionProps }
  | { kind: 'swarm'; data: SwarmProps } | { kind: 'hubs'; data: HubsProps } | { kind: 'ages'; data: AgesProps }
  | { kind: 'morning'; data: MorningProps } | { kind: 'cargo'; data: CargoProps } | { kind: 'paths'; data: PathsProps };
/** 1枚画像は 4:5。X と Instagram の両方で切れずに出る。 */
export const STILLS = ['half', 'sizes', 'gone', 'region', 'dense'];

function Flood({ data, t }: { data: FloodProps; t: number }) {
  const total = data.points.length;
  const hits = data.points.filter((p) => p.hit).length;
  // 西から東へ数える。
  const order = data.points.map((p, i) => ({ ...p, i })).sort((a, b) => a.x - b.x);
  let seen = 0;
  const dots = order.map((p) => ({ ...p, turn: p.hit ? 4.6 + (2.6 * seen++) / hits : 4.6 }));
  const counted = dots.filter((p) => p.hit && t >= p.turn).length;
  const wipe = ramp(t, 2.2, 4, 480, 1420);
  return (
    <>
      <defs>
        <clipPath id="land"><path d={data.land.join('')} /></clipPath>
        <clipPath id="wipe"><rect width={1080} height={wipe} /></clipPath>
      </defs>
      {data.land.map((d, i) => <path key={i} d={d} fill={c.land} stroke={c.landLine} strokeWidth={2} />)}
      <g clipPath="url(#land)"><g clipPath="url(#wipe)"><image href={data.zone} width={1080} height={1920} opacity={0.62} /></g></g>
      {t > 2.2 && t < 4 && <rect x={40} y={wipe - 3} width={1000} height={5} fill={blue} />}
      {dots.filter((p) => p.shown).map((p) => {
        const on = p.hit && t >= p.turn;
        const pop = on ? 1 + 0.9 * (1 - ramp(t, p.turn, p.turn + 0.35)) : 1;
        const show = ramp(t, -0.5 + (p.i % 20) / 20, (p.i % 20) / 20);
        return (
          <circle key={p.i} cx={p.x} cy={p.y} r={10 * pop * show} fill={on ? pink : '#fff'} stroke={c.sea} strokeWidth={2.5}
            opacity={p.hit ? 1 : ramp(t, 4.6, 5.2, 1, 0.45)} />
        );
      })}
      <Title opacity={during(t, 0, 2.2)} lines={[data.name + 'にある', <><tspan fill={gold}>{total}</tspan>の病院</>]} />
      <Title opacity={during(t, 2.2, 4.6)} lines={['洪水の浸水想定区域を', <tspan key="a" fill={blue}>重ねると…</tspan>]} />
      <Title opacity={during(t, 4.6, 7.8)} lines={['区域の中にある病院は', <tspan key="a" fill={pink}>{counted}</tspan>]} />
      <Title opacity={during(t, 7.8)} lines={hits / total > 0.745 && hits / total < 0.765 ? ['4つに3つの病院が', <tspan key="a" fill={pink}>区域の中</tspan>] : [<>病院の<tspan fill={pink}>{((hits / total) * 100).toFixed(1)}%</tspan>が</>, '区域の中']} />
      <g opacity={during(t, 7.8)}>
        <text x={60} y={1490} fontSize={44}>{data.name} {hits}/{total}</text>
        <text x={440} y={1490} fontSize={72} fill={pink}>{((hits / total) * 100).toFixed(1)}%</text>
        <text x={740} y={1490} fontSize={44} fill={c.ink2}>全国 {data.nationalShare}%</text>
      </g>
      <Source>想定最大規模の洪水（2025年度）・病院（2020年度）</Source>
      <text x={60} y={1636} fontSize={30} fontWeight={400} fill={c.ink2}>国土数値情報を加工{data.omitted}</text>
    </>
  );
}

const TOKYO = '13';
function Zoom({ data, t }: { data: ZoomProps; t: number }) {
  const { focus, count } = data;
  const end = Math.min(960 / focus.width, 860 / focus.height);
  const isTokyo = data.code === TOKYO;
  // 拡大率を等比で変えると、寄る速さが一定に見える。
  const p = ramp(t, 2.8, 5.4);
  const scale = Math.pow(end, p);
  // 注目点が、全国図での位置から画面中央へまっすぐ動くようにする。
  const x = focus.x + (540 - focus.x) * p;
  const y = focus.y + (960 - focus.y) * p;
  const reveal = ramp(t, 0.9, 1.5);
  const cells = ramp(t, 4.6, 5.4);
  const share = Math.round((count.down / (count.up + count.down + data.same)) * 100);
  return (
    <>
      <g transform={`translate(${x} ${y}) scale(${scale}) translate(${-focus.x} ${-focus.y})`}>
        <InsetFrame opacity={1 - ramp(t, 2.8, 3.2)} />
        {data.prefs.map(({ code, d }, i) => {
          const tokyo = code === data.code;
          return (
            <React.Fragment key={i}>
              <path d={d} fill={c.land} stroke={c.sea} strokeWidth={1.6} vectorEffect="non-scaling-stroke" />
              <path d={d} fill={tokyo ? gold : '#3a6ea5'} opacity={reveal * (tokyo ? 1 - cells : 1 - 0.75 * cells)} stroke={c.sea} strokeWidth={1.6} vectorEffect="non-scaling-stroke" />
            </React.Fragment>
          );
        })}
        <g opacity={cells}>
          <path d={data.borders} fill={c.land} />
          <path d={data.cells.up} fill={gold} />
          <path d={data.cells.down} fill={blue} opacity={ramp(t, 6.4, 7, 0.55, 1)} />
          <path d={data.borders} fill="none" stroke={c.sea} strokeWidth={2.2} vectorEffect="non-scaling-stroke" />
        </g>
      </g>
      <circle cx={x} cy={y} r={38 + 10 * Math.sin(t * 7)} fill="none" stroke={gold} strokeWidth={6} opacity={during(t, 1.4, 3.2)} />
      <defs>
        <linearGradient id="fade" x1="0" x2="0" y1="0" y2="1">
          <stop offset="0.21" stopColor={c.sea} />
          <stop offset="0.29" stopColor={c.sea} stopOpacity="0" />
          <stop offset="0.68" stopColor={c.sea} stopOpacity="0" />
          <stop offset="0.745" stopColor={c.sea} />
        </linearGradient>
      </defs>
      <rect width={1080} height={1920} fill="url(#fade)" opacity={ramp(t, 2.8, 3.4)} />
      <Title opacity={during(t, 0, 1.4)} lines={isTokyo ? ['2050年、人口が増える', '都道府県は？'] : [<><tspan fill={gold}>{data.name}</tspan>の人口は</>, '2050年にどうなる？']} />
      <Title opacity={during(t, 1.4, 3.4)} lines={isTokyo ? ['増えるのは', <><tspan fill={gold}>東京だけ</tspan>　+{data.rate}%</>] : ['全体では', <><tspan fill={blue}>{Math.abs(data.rate)}%</tspan>減る推計</>]} />
      <Title opacity={during(t, 3.4, 6.4)} lines={[isTokyo ? 'その東京を' : 'それを細かく', '1km区画で見ると…']} />
      <Title opacity={during(t, 6.4)} lines={isTokyo ? ['増える東京でも', <tspan key="a" fill={blue}>{share}%の区画は減る</tspan>] : [data.name + 'で増えるのは', <><tspan fill={gold}>{count.up.toLocaleString()}区画</tspan></>]} />
      <g opacity={during(t, 5.6)} fontSize={50}>
        <rect x={60} y={1452} width={40} height={40} fill={gold} />
        <text x={118} y={1490}>増える {count.up.toLocaleString()}</text>
        <rect x={560} y={1452} width={40} height={40} fill={blue} />
        <text x={618} y={1490}>減る {count.down.toLocaleString()}</text>
      </g>
      <Source>2020年と2050年推計を比較　{data.name}の1km区画{data.omitted}</Source>
      <text x={60} y={1636} fontSize={30} fontWeight={400} fill={c.ink2}>国土数値情報「将来推計人口」を加工</text>
    </>
  );
}

function Quiz({ data, t }: { data: QuizProps; t: number }) {
  const answer = 8;
  const hintAt = (i: number) => 2.6 + i * 1.1;
  const left = Math.ceil(answer - t);
  return (
    <>
      <InsetFrame />
      {data.prefs.map((d, i) => <path key={i} d={d} fill={c.land} stroke={c.sea} strokeWidth={1.8} />)}
      {data.points.map((p) => (
        <g key={p.code}>
          <circle cx={p.x} cy={p.y} r={18 + 5 * Math.sin(t * 5 + p.y / 40)} fill={gold} opacity={0.2} />
          <circle cx={p.x} cy={p.y} r={8} fill={gold} stroke={c.sea} strokeWidth={2} />
        </g>
      ))}
      {data.hints.map(({ code, name }, i) => {
        const p = data.points.find((v) => v.code === code)!;
        // 点の密集する太平洋側を避け、海の上に名前を置く。
        const label = [{ x: 330, y: 890 }, { x: 420, y: 1390 }, { x: 640, y: 610 }][i];
        const width = name.length * 50 + 40;
        return (
          <g key={code} opacity={during(t, hintAt(i))}>
            <path d={`M${label.x} ${label.y}L${p.x} ${p.y}`} stroke="#fff" strokeWidth={4} />
            <circle cx={p.x} cy={p.y} r={14} fill={pink} stroke="#fff" strokeWidth={4} />
            <rect x={label.x - width / 2} y={label.y - 40} width={width} height={80} rx={14} fill="#fff" />
            <text x={label.x} y={label.y + 18} fontSize={50} textAnchor="middle" fill={c.sea}>{name}</text>
          </g>
        );
      })}
      <Title opacity={during(t, 0, answer)} lines={[<>この<tspan fill={gold}>{data.hits}市町村</tspan>の</>, '共通点は何？']} />
      <g opacity={during(t, 6, answer)}>
        <circle cx={900} cy={1400} r={90} fill="none" stroke={gold} strokeWidth={10} strokeDasharray={565} strokeDashoffset={565 * (1 - (left - (answer - t)))} transform="rotate(-90 900 1400)" />
        <text x={900} y={1436} fontSize={100} textAnchor="middle">{Math.max(1, left)}</text>
      </g>
      <Title opacity={during(t, answer)} lines={[data.answer[0], <tspan key="a" fill={gold}>{data.answer[1]}</tspan>]} />
      <g opacity={during(t, answer)}>
        <text x={60} y={1530} fontSize={50} stroke={c.sea} strokeWidth={12} paintOrder="stroke">{data.stat}　{data.total.toLocaleString()}市町村中<tspan fill={gold}>{data.hits}</tspan></text>
        <Source>{data.source}</Source>
      </g>
    </>
  );
}

const seconds: Record<string, number> = { flood: 11, zoom: 10, quiz: 12, peaks: 14, flow: 12, networks: 14, local: 10, stations: 13, versus: 15, village: 12, aerial: 12, hundred: 11, terrain: 11, swarm: 12.5, hubs: 11.5, ages: 15.5, morning: 14, cargo: 12.5, paths: 13.5 };
function scene(props: Props, t: number) {
  switch (props.kind) {
    case 'swarm': return <Swarm data={props.data} t={t} />;
    case 'hubs': return <Hubs data={props.data} t={t} />;
    case 'ages': return <Ages data={props.data} t={t} />;
    case 'morning': return <Morning data={props.data} t={t} />;
    case 'cargo': return <Cargo data={props.data} t={t} />;
    case 'paths': return <Paths data={props.data} t={t} />;
    case 'flood': return <Flood data={props.data} t={t} />;
    case 'zoom': return <Zoom data={props.data} t={t} />;
    case 'quiz': return <Quiz data={props.data} t={t} />;
    case 'peaks': return <Peaks data={props.data} t={t} />;
    case 'flow': return <Flow data={props.data} t={t} />;
    case 'networks': return <Networks data={props.data} t={t} />;
    case 'local': return <Local data={props.data} t={t} />;
    case 'stations': return <Stations data={props.data} t={t} />;
    case 'versus': return <Versus data={props.data} t={t} />;
    case 'village': return <Village data={props.data} t={t} />;
    case 'dense': return <Dense data={props.data} />;
    case 'hundred': return <Hundred data={props.data} t={t} />;
    case 'terrain': return <Terrain data={props.data} t={t} />;
    case 'aerial': return <Aerial data={props.data} t={t} />;
    case 'region': return <Region data={props.data} />;
    case 'half': return <Half data={props.data} />;
    case 'sizes': return <Sizes data={props.data} />;
    case 'gone': return <Gone data={props.data} />;
  }
}
function MapMotion(props: Props) {
  const t = useCurrentFrame() / FPS;
  const ready = useBuzzMapFonts();
  const svg = React.useRef<SVGSVGElement>(null);
  React.useLayoutEffect(() => {
    if (!ready || !svg.current) return;
    const issues = labelDefects(svg.current);
    // 見出しの切り替え中 (0.2秒) は前後の文字が同じ位置に重なる。止まっている文字だけを調べる。
    const moving = [...svg.current.querySelectorAll('g[opacity]')].some((g) => {
      const o = Number(g.getAttribute('opacity'));
      return g.querySelector('text') && o > 0 && o < 1;
    });
    if (issues.length && !moving) cancelRender(new Error(t.toFixed(2) + '秒 ' + issues.join(' ')));
  }, [ready, t]);
  if (!ready) return null;
  return (
    <svg ref={svg} width={1080} height={STILLS.includes(props.kind) ? 1350 : 1920} style={{ background: c.sea, fontFamily: 'BuzzMapSans', fontWeight: 700 }} fill={c.ink}>
      {scene(props, t)}
    </svg>
  );
}
registerRoot(() => {
  const props = getInputProps<Props>();
  return <Composition id="MapMotion" component={MapMotion} defaultProps={props} width={1080} height={STILLS.includes(props.kind) ? 1350 : 1920} fps={FPS} durationInFrames={Math.max(1, (seconds[props.kind] ?? 0) * FPS)} />;
});
