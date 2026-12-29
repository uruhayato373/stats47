// 内部比較専用。地方財政の解説動画 (横長 1920x1080)。語りの1文ごとに画面が1段階進む。生成は scripts/pipeline/finance-explainer.ts。
import React from 'react';
import { cancelRender, Composition, getInputProps, registerRoot, useCurrentFrame } from 'remotion';
import { useBuzzMapFonts } from '../buzz-map/useBuzzMapFonts';
import { CHANGE_TILE_LAYOUT } from '../data-cards/tile-layout';
import { labelDefects } from './legibility';
import { FPS, ramp } from './motion-kit';

export type FinanceData = {
  total: number; median: number; full: number;
  bins: { label: string; n: number; hot: boolean }[];
  byPref: { code: number; name: string; n: number; of: number; share: number }[];
  tight: { year: string; n: number }[];
  /** 億円と%。 */
  chiba: { year: string; balance: number; ratio: number; fund: number }[];
};
type SceneId = 'quiz' | 'black' | 'home' | 'ratio' | 'spread' | 'map' | 'chiba' | 'why' | 'myth' | 'close';
export type FinanceProps = { data: FinanceData; seconds: number; credit: string; scenes: { id: SceneId; from: number; to: number; lines: { text: string; from: number; to: number }[] }[] };

const W = 1920;
const H = 1080;
const ink = '#1c2b3f';
const sub = '#5c6777';
const paper = '#faf6ec';
const card = '#ffffff';
const line = '#d9d2c1';
const green = '#1e8a6b';
const red = '#d0432f';
const gold = '#e0a32a';
const blue = '#2f6fb3';
const CHAPTER: Record<SceneId, string> = {
  quiz: '', black: '1　黒字の中身', home: '2　貯金でつくる黒字', ratio: '3　余裕をはかる物差し', spread: '4　全国のまちを並べる', map: '5　どこに多いのか',
  chiba: '6　千葉市の5年', why: '7　比率が上がる2つの道', myth: '8　よくある3つの誤解', close: '9　あなたのまちの見方',
};
const SOURCE: Record<SceneId, string> = {
  quiz: '総務省「市町村決算カード」「都道府県決算カード」2024年度。普通会計の実質収支。特別区を含む',
  black: '越前市「令和6年度 決算審査意見書」一般会計。1万円未満は切り捨て', home: '家計は説明用の例', ratio: '100円は説明用の例。真ん中のまち＝中央値。総務省「市町村決算カード」2024年度',
  spread: '総務省「市町村決算カード」から集計。交付税・税収の増加は「令和5年版 地方財政白書」', map: '総務省「市町村決算カード」2024年度から集計。東京は特別区を含む',
  chiba: '千葉市の決算カード（普通会計）、令和6年度決算資料、決算審査意見の概要。横軸は年度', why: '金額は架空の例', myth: '総務省「令和6年度決算に基づく健全化判断比率・資金不足比率の概要（確報）」',
  close: '',
};
const T = ({ x, y, size, fill = ink, w = 700, a, o, children }: { x: number; y: number; size: number; fill?: string; w?: number; a?: 'middle' | 'end'; o?: number; children: React.ReactNode }) => (
  <text x={x} y={y} fontSize={size} fill={fill} fontWeight={w} textAnchor={a} opacity={o}>{children}</text>
);
const Box = ({ x, y, w, h, fill = card, stroke = line, sw = 3 }: { x: number; y: number; w: number; h: number; fill?: string; stroke?: string; sw?: number }) => (
  <rect x={x} y={y} width={w} height={h} rx={18} fill={fill} stroke={stroke} strokeWidth={sw} />
);
/** 語りの段階。on(k) は k 文目が始まってから見える度合い、only(a, b) は a 文目から b 文目の間だけ見える度合い。 */
type Step = { i: number; on: (k: number, delay?: number) => number; only: (a: number, b: number) => number; since: (k: number) => number };
type P = { d: FinanceData; s: Step };
const num = (v: number) => v.toLocaleString('ja-JP');

function Quiz({ d, s }: P) {
  const cols = 67;
  const wave = ramp(s.since(2), 0, 1.6) * (cols + 8);
  const quiet = s.on(4);
  return (
    <>
      <g opacity={1 - s.on(5)}>
        <g opacity={1 - quiet * 0.8}>
          {Array.from({ length: d.total }, (_, k) => {
            const col = k % cols;
            return <circle key={k} cx={132 + col * 25} cy={250 + Math.floor(k / cols) * 25} r={8.5} fill={col < wave - 4 ? green : '#c9c3b5'} />;
          })}
        </g>
        <T x={W / 2} y={190} size={64} a="middle" o={1 - s.on(4)}>赤字のまちは、いくつ？</T>
        <g opacity={s.only(0, 1)}>
          <Box x={610} y={420} w={700} h={210} />
          <T x={W / 2} y={565} size={120} a="middle">{num(d.total)}<tspan fontSize={56}> のまち</tspan></T>
        </g>
        <g opacity={s.only(1, 2)}>
          <Box x={510} y={420} w={900} h={210} />
          <T x={W / 2} y={565} size={110} a="middle">100？　300？</T>
        </g>
        <g opacity={s.only(2, 4)}>
          <Box x={610} y={330} w={700} h={400} stroke={green} sw={8} />
          <T x={W / 2} y={560} size={240} a="middle" fill={green}>0</T>
          <T x={W / 2} y={698} size={46} a="middle">市区町村{s.i >= 3 ? '　47都道府県も0' : ''}</T>
        </g>
        <g opacity={quiet}>
          <path d="M380 330H1540a30 30 0 0 1 30 30V600a30 30 0 0 1-30 30H700L600 740V630H380a30 30 0 0 1-30-30V360a30 30 0 0 1 30-30Z" fill={card} stroke={ink} strokeWidth={5} />
          <T x={960} y={512} size={84} a="middle">「うちのまちは財政が厳しい」</T>
        </g>
      </g>
      <g opacity={s.only(5, 6)}>
        <Box x={170} y={300} w={720} h={420} stroke={green} sw={8} />
        <T x={530} y={455} size={56} a="middle" fill={sub}>決算は</T>
        <T x={530} y={610} size={120} a="middle" fill={green}>すべて黒字</T>
        <T x={960} y={545} size={90} a="middle">？</T>
        <Box x={1030} y={300} w={720} h={420} stroke={red} sw={8} />
        <T x={1390} y={455} size={56} a="middle" fill={sub}>でも</T>
        <T x={1390} y={610} size={120} a="middle" fill={red}>お金がない</T>
      </g>
      <g opacity={s.only(6, 7)}>
        <T x={W / 2} y={440} size={130} a="middle">決算が<tspan fill={green}>黒字</tspan>でも</T>
        <T x={W / 2} y={630} size={150} a="middle"><tspan fill={red}>財政難</tspan>？</T>
      </g>
      <g opacity={s.on(7)}>
        <T x={W / 2} y={230} size={72} a="middle">まちの財政を読む、3つの数字</T>
        {['収支', '余裕', '備え'].map((name, k) => (
          <g key={name} opacity={s.on(7, 0.5 + k * 0.4)}>
            <Box x={180 + k * 540} y={320} w={480} h={400} stroke={[green, red, gold][k]} sw={8} />
            <T x={420 + k * 540} y={480} size={110} a="middle" fill={[green, red, gold][k]}>{k + 1}</T>
            <T x={420 + k * 540} y={640} size={96} a="middle">{name}</T>
          </g>
        ))}
      </g>
    </>
  );
}

function Black({ s }: P) {
  const w = (oku: number) => (oku / 420) * 1500;
  const left = 210;
  const spare = 1300;
  const keep = spare * (6050 / 70051);
  return (
    <>
      <g opacity={s.only(0, 1)}>
        <T x={W / 2} y={470} size={120} a="middle">「<tspan fill={green}>黒字</tspan>」って、何が残った？</T>
      </g>
      <g opacity={s.on(1)}>
        <T x={left} y={200} size={48}>入ったお金　<tspan fontSize={62} fill={blue}>405億7,281万円</tspan></T>
        <rect x={left} y={225} width={w(405.7) * ramp(s.since(1), 0.2, 1.4)} height={90} rx={8} fill={blue} />
        <g opacity={s.on(2)}>
          <T x={left} y={395} size={48}>出たお金　<tspan fontSize={62} fill={sub}>398億7,230万円</tspan></T>
          <rect x={left} y={420} width={w(398.7) * ramp(s.since(2), 0.1, 1.2)} height={90} rx={8} fill="#98a1ad" />
        </g>
        <g opacity={s.on(3)}>
          <path d={`M${left + w(398.7)} 516L${left} 640M${left + w(405.7)} 321V516L${left + spare} 640`} stroke={green} strokeWidth={3} strokeDasharray="10 8" fill="none" />
          <rect x={left} y={640} width={spare} height={110} rx={8} fill={green} />
          <T x={left + 30} y={712} size={52} fill="#fff" o={1 - s.on(5)}>差し引き　7億51万円</T>
          <T x={left + 30} y={712} size={52} fill="#fff" o={s.on(5)}>実質収支　6億4,001万円の黒字</T>
        </g>
        <g opacity={s.on(4)}>
          <rect x={left + spare - keep} y={640} width={keep} height={110} rx={8} fill={gold} />
          <T x={left + spare} y={812} size={44} a="end" fill="#9a6a00">来年度の支払いに残す　6,050万円</T>
        </g>
        <T x={left} y={812} size={44} fill={green} o={s.on(6)}>ここで黒字か赤字かを判断</T>
      </g>
    </>
  );
}

function Home({ s }: P) {
  const town = s.on(4);
  const x = 520;
  const w = (man: number) => man * 2.2;
  const add = ramp(s.since(2), 0.2, 1.3);
  const label = (home: string, city: string, y: number) => (
    <>
      <T x={480} y={y} size={52} a="end" o={1 - town}>{home}</T>
      <T x={480} y={y} size={52} a="end" o={town}>{city}</T>
    </>
  );
  return (
    <>
      <g opacity={s.only(0, 1)}><T x={W / 2} y={470} size={120} a="middle">もし、家計だったら</T></g>
      <g opacity={s.on(1) * (1 - s.on(7))}>
        {label('1年の支払い', '1年の支出', 262)}
        <rect x={x} y={190} width={w(500)} height={110} rx={8} fill="#98a1ad" />
        <T x={x + 30} y={264} size={52} fill="#fff" o={1 - town}>500万円</T>
        {label('使えるお金', 'まちの収入', 442)}
        <rect x={x} y={370} width={w(470)} height={110} rx={8} fill={blue} />
        <T x={x + 30} y={444} size={52} fill="#fff" o={1 - town}>給料 470万円</T>
        <T x={x + 30} y={444} size={52} fill="#fff" o={town}>税金など</T>
        <g opacity={s.only(1, 2)}>
          <rect x={x + w(470)} y={370} width={w(30)} height={110} fill="none" stroke={red} strokeWidth={5} strokeDasharray="10 7" />
          <T x={x + w(500)} y={545} size={52} a="end" fill={red}>30万円 足りない</T>
        </g>
        <g opacity={s.on(2)}>
          <rect x={x + w(470)} y={370 + (1 - add) * 170} width={w(40)} height={110} rx={4} fill={gold} />
          <T x={x + w(510)} y={545} size={52} a="end" fill="#9a6a00" o={s.only(2, 4)}>貯金から 40万円</T>
        </g>
        <g opacity={s.only(3, 4)}>
          <Box x={300} y={610} w={600} h={210} stroke={green} sw={8} />
          <T x={600} y={690} size={48} a="middle">家計簿</T>
          <T x={600} y={785} size={76} a="middle" fill={green}>＋10万円</T>
          <Box x={1020} y={610} w={600} h={210} stroke={red} sw={8} />
          <T x={1320} y={690} size={48} a="middle">貯金</T>
          <T x={1320} y={785} size={76} a="middle" fill={red}>−40万円</T>
        </g>
        <g opacity={s.on(5)}>
          <Box x={300} y={610} w={1320} h={210} stroke={gold} sw={8} />
          <T x={960} y={700} size={64} a="middle" fill="#9a6a00">財政調整基金 ＝ まちの貯金</T>
          <T x={960} y={780} size={46} a="middle" o={s.only(5, 6)}>税収が落ちた年や、災害への備え</T>
          <T x={960} y={780} size={46} a="middle" o={s.on(6)}>取り崩すと「収入」に入る</T>
        </g>
      </g>
      <g opacity={s.on(7)}>
        <T x={W / 2} y={400} size={110} a="middle"><tspan fill={green}>黒字</tspan>かどうか</T>
        <T x={W / 2} y={530} size={90} a="middle" fill={sub}>だけでは、</T>
        <T x={W / 2} y={680} size={110} a="middle"><tspan fill={red}>余裕</tspan>は分からない</T>
      </g>
    </>
  );
}

function Ratio({ d, s }: P) {
  // 1枚=1円。90円ぶん、続いて中央値ぶんを「決まった支払い」の色にする。
  const paid = s.i >= 7 ? 90 + (d.median - 90) * ramp(s.since(7), 0.2, 1) : 90 * ramp(s.since(3), 0.3, 2.4);
  return (
    <>
      <g opacity={s.only(0, 2)}>
        <T x={W / 2} y={390} size={64} a="middle" fill={sub}>余裕をはかる物差し</T>
        <T x={W / 2} y={600} size={150} a="middle">経常収支比率</T>
      </g>
      <g opacity={s.on(2)}>
        {Array.from({ length: 100 }, (_, k) => {
          const f = Math.max(0, Math.min(1, paid - k));
          const cx = 215 + (k % 10) * 72;
          const cy = 180 + Math.floor(k / 10) * 72;
          return (
            <g key={k} opacity={ramp(s.since(2), k * 0.012, k * 0.012 + 0.2)}>
              <circle cx={cx} cy={cy} r={31} fill={gold} />
              <circle cx={cx} cy={cy} r={31} fill={red} opacity={f} />
              <circle cx={cx} cy={cy} r={22} fill="none" stroke="#fff" strokeWidth={3} opacity={0.7} />
            </g>
          );
        })}
        <g opacity={s.only(2, 3)}>
          <T x={1010} y={380} size={56}>毎年入る、自由なお金</T>
          <T x={1010} y={560} size={140} fill="#9a6a00">100円</T>
        </g>
        <g opacity={s.only(3, 4)}>
          <T x={1010} y={290} size={56} fill={red}>毎年決まった支払い</T>
          {['職員の給料', '福祉の給付', '借金の返済', 'など'].map((v, k) => <T key={v} x={1050} y={410 + k * 100} size={64} o={s.on(3, 1 + k * 0.7)}>{v}</T>)}
        </g>
        <g opacity={s.only(4, 5)}>
          <T x={1010} y={300} size={72}>経常収支比率 ＝</T>
          <T x={1400} y={450} size={60} a="middle" fill={red}>毎年決まった支払い</T>
          <path d="M1070 490H1730" stroke={ink} strokeWidth={6} />
          <T x={1400} y={580} size={60} a="middle" fill="#9a6a00">毎年入る、自由なお金</T>
        </g>
        <g opacity={s.only(5, 6)}>
          <T x={1010} y={350} size={130} fill={red}>90%</T>
          <T x={1010} y={510} size={64}>残りは</T>
          <T x={1010} y={690} size={140} fill="#9a6a00">10円</T>
        </g>
        <g opacity={s.only(6, 7)}>
          <T x={1010} y={370} size={64}>全国の真ん中のまちは</T>
          <T x={1010} y={600} size={180}>？ %</T>
        </g>
        <g opacity={s.on(7)}>
          <T x={1010} y={285} size={64}>全国の真ん中のまちは</T>
          <T x={1010} y={530} size={190} fill={red}>{d.median}%</T>
          <T x={1010} y={680} size={64}>自由なのは <tspan fill="#9a6a00">9円未満</tspan></T>
        </g>
      </g>
    </>
  );
}

function Bars({ rows, max, x, y, w, h, grow, tone, unit = '', size = 56 }: { rows: { label: string; v: number; text?: string }[]; max: number; x: number; y: number; w: number; h: number; grow: number; tone: (k: number) => string; unit?: string; size?: number }) {
  const step = w / rows.length;
  return (
    <>
      {rows.map((r, k) => {
        const bh = (r.v / max) * h * grow;
        return (
          <g key={r.label}>
            <rect x={x + k * step + step * 0.13} y={y + h - bh} width={step * 0.74} height={bh} rx={6} fill={tone(k)} />
            <T x={x + (k + 0.5) * step} y={y + h - bh - 16} size={size} a="middle" fill={tone(k)} o={ramp(grow, 0.7, 1)}>{r.text ?? num(r.v)}{unit}</T>
            <T x={x + (k + 0.5) * step} y={y + h + 52} size={Math.min(40, size)} a="middle">{r.label}</T>
          </g>
        );
      })}
      <path d={`M${x} ${y + h}H${x + w}`} stroke={ink} strokeWidth={4} />
    </>
  );
}
function Spread({ d, s }: P) {
  const top = d.bins.reduce((m, b, k) => (b.n > d.bins[m].n ? k : m), 0);
  const tone = (k: number) => {
    const last = d.bins.length - 1;
    if (s.i === 1) return k === top ? blue : '#c9c3b5';
    if (s.i === 2) return d.bins[k].hot ? red : '#c9c3b5';
    if (s.i >= 3) return k === last ? red : '#c9c3b5';
    return blue;
  };
  return (
    <>
      <g opacity={1 - s.on(5)}>
        <T x={150} y={190} size={58}>経常収支比率ごとの市区町村の数</T>
        <Bars rows={d.bins.map((b) => ({ label: b.label, v: b.n }))} max={680} x={150} y={280} w={1620} h={480} grow={ramp(s.since(0), 0.3, 1.8)} tone={tone} />
        <g opacity={s.only(2, 3)}>
          <T x={1770} y={300} size={64} a="end" fill={red}>95%以上は {d.tight[4].n}</T>
          <T x={1770} y={375} size={50} a="end">およそ4つに1つ</T>
        </g>
        <g opacity={s.only(3, 4)}><T x={1770} y={300} size={64} a="end" fill={red}>100%以上は {d.full}</T></g>
        <g opacity={s.only(4, 5)}>
          <T x={1770} y={300} size={64} a="end" fill={red}>100%以上の {d.full} も</T>
          <T x={1770} y={385} size={60} a="end" fill={green}>決算はすべて黒字</T>
        </g>
      </g>
      <g opacity={s.on(5)}>
        <T x={150} y={190} size={58}>95%以上の市区町村の数</T>
        <Bars rows={d.tight.map((r) => ({ label: r.year + '年度', v: r.n }))} max={440} x={150} y={290} w={1620} h={470} grow={ramp(s.since(5), 0.2, 1.4)} tone={(k) => (s.i === 5 ? (k === 1 ? blue : '#c9c3b5') : k === 4 ? red : k === 1 ? blue : '#c9c3b5')} size={68} />
        <T x={636} y={550} size={40} a="middle" fill={blue} o={s.on(5, 1.5)}>交付税・税収が</T>
        <T x={636} y={604} size={40} a="middle" fill={blue} o={s.on(5, 1.5)}>増えた年</T>
      </g>
    </>
  );
}

const STOPS = [[0.5, '#e9edf0'], [15, '#f6d9b8'], [30, '#eda870'], [45, '#dc6b45'], [101, '#b32c22']] as const;
const shade = (v: number) => STOPS.find(([to]) => v < to)![1];
function MapScene({ d, s }: P) {
  const size = 65;
  const focus = s.i === 2 ? ['大阪', '神奈川'] : s.i === 3 ? ['長野', '鹿児島'] : [];
  const of = (n: string) => d.byPref.find((p) => p.name === n)!;
  const pct = (n: string) => Math.round(of(n).share) + '%';
  return (
    <>
      {CHANGE_TILE_LAYOUT.map(([code, col, row]) => {
        const p = d.byPref.find((r) => r.code === code)!;
        const x = 130 + col * (size + 4);
        const y = 105 + row * (size + 4);
        const shown = ramp(s.since(1), 0.3 + col * 0.06, 0.6 + col * 0.06);
        const dim = focus.length && !focus.includes(p.name) ? 0.3 : 1;
        const dark = shown > 0.5 && p.share >= 30;
        return (
          <g key={code}>
            <g opacity={dim}>
              <rect x={x} y={y} width={size} height={size} rx={8} fill="#d6d0c2" />
              <rect x={x} y={y} width={size} height={size} rx={8} fill={shade(p.share)} opacity={shown} />
            </g>
            {focus.includes(p.name) && <rect x={x - 4} y={y - 4} width={size + 8} height={size + 8} rx={10} fill="none" stroke={ink} strokeWidth={7} />}
            <T x={x + size / 2} y={y + 43} size={30} a="middle" fill={dark ? '#fff' : ink} o={dim}>{p.name.slice(0, 2)}</T>
          </g>
        );
      })}
      <g opacity={s.only(0, 1)}>
        <T x={1130} y={330} size={64}>余裕が少ないのは</T>
        <T x={1130} y={460} size={84}>地方？　都会？</T>
      </g>
      <g opacity={s.on(1)}>
        <T x={1130} y={180} size={46}>95%以上のまちの割合</T>
        {['0', '15%未満', '30%未満', '45%未満', '45%以上'].map((v, k) => (
          <g key={v}>
            <rect x={1130 + k * 140} y={205} width={134} height={34} fill={STOPS[k][1]} />
            <T x={1197 + k * 140} y={280} size={30} a="middle">{v}</T>
          </g>
        ))}
      </g>
      <g opacity={s.only(2, 3)}>
        {['大阪', '神奈川'].map((n, k) => (
          <g key={n}>
            <T x={1130} y={430 + k * 190} size={64}>{n}</T>
            <T x={1780} y={440 + k * 190} size={120} a="end" fill={red}>{pct(n)}</T>
            <T x={1130} y={490 + k * 190} size={40} fill={sub}>{of(n).of}のうち{of(n).n}</T>
          </g>
        ))}
      </g>
      <g opacity={s.only(3, 4)}>
        {['長野', '鹿児島'].map((n, k) => (
          <g key={n}>
            <T x={1130} y={430 + k * 190} size={64}>{n}</T>
            <T x={1780} y={440 + k * 190} size={120} a="end" fill={green}>{of(n).n}<tspan fontSize={54}> / {of(n).of}</tspan></T>
          </g>
        ))}
      </g>
      <g opacity={s.only(4, 5)}>
        <T x={1130} y={460} size={76}>都会ほど余裕がある</T>
        <T x={1130} y={580} size={76} fill={red}>とは言えない</T>
      </g>
      <g opacity={s.on(5)}>
        <T x={1130} y={400} size={60}>理由は、まちごとに違う</T>
        {['税収', '国からの交付税', '福祉の支払い'].map((v, k) => (
          <g key={v} opacity={s.on(6, k * 0.9)}>
            <Box x={1130} y={450 + k * 118} w={640} h={98} />
            <T x={1170} y={517 + k * 118} size={52}>{v}</T>
          </g>
        ))}
      </g>
    </>
  );
}

function Chiba({ d, s }: P) {
  const rows = d.chiba;
  const small = (r: { year: string }) => r.year;
  return (
    <>
      <g opacity={s.only(0, 1)}>
        <T x={W / 2} y={395} size={64} a="middle" fill={sub}>実際のまちで見る</T>
        <T x={W / 2} y={620} size={170} a="middle">千葉市</T>
      </g>
      <g opacity={s.on(1) * (1 - s.on(4))}>
        <Box x={110} y={130} w={530} h={720} />
        <T x={150} y={210} size={44} fill={green}>実質収支（億円）</T>
        <Bars rows={rows.map((r) => ({ label: small(r), v: r.balance, text: r.balance.toFixed(0) }))} max={62} x={135} y={330} w={480} h={420} grow={ramp(s.since(1), 0.2, 1.4)} tone={() => green} size={34} />
        <g opacity={s.on(2)}>
          <Box x={695} y={130} w={530} h={720} />
          <T x={735} y={210} size={44} fill={red}>経常収支比率</T>
          <T x={960} y={490} size={150} a="middle" fill={red}>{rows[4].ratio}<tspan fontSize={80}>%</tspan></T>
          <rect x={745} y={580} width={430} height={60} rx={8} fill={gold} />
          <rect x={745} y={580} width={430 * (rows[4].ratio / 100) * ramp(s.since(2), 0.3, 1.6)} height={60} rx={8} fill={red} />
          <T x={960} y={730} size={46} a="middle">自由なのは1円ほど</T>
        </g>
        <g opacity={s.on(3)}>
          <Box x={1280} y={130} w={530} h={720} />
          <T x={1320} y={210} size={44} fill="#9a6a00">財政調整基金（億円）</T>
          <Bars rows={rows.map((r) => ({ label: small(r), v: r.fund, text: r.fund.toFixed(0) }))} max={200} x={1305} y={330} w={480} h={420} grow={ramp(s.since(3), 0.2, 1.4)} tone={(k) => (k === 4 ? red : '#c08a1c')} size={34} />
        </g>
      </g>
      <g opacity={s.only(4, 5)}>
        <Box x={230} y={230} w={1460} h={520} stroke={ink} sw={5} />
        <T x={310} y={340} size={48} fill={sub}>千葉市監査委員の意見（2024年度決算）</T>
        <T x={310} y={490} size={80}>黒字は「<tspan fill={red}>財政調整基金の</tspan></T>
        <T x={310} y={620} size={80}><tspan fill={red}>取り崩し等の結果</tspan>、生じたもの」</T>
      </g>
      <g opacity={s.only(5, 6)}>
        <T x={210} y={190} size={58}>貯金が減った主な理由（2021〜24年度・市の説明）</T>
        {([['コロナ対策', 48], ['障害のある人への給付など', 45], ['介護保険への繰り出し', 29], ['子ども医療費の助成など', 26], ['物価高騰対策', 14]] as const).map(([name, v], k) => (
          <g key={name} opacity={s.on(5, 0.4 + k * 0.7)}>
            <T x={800} y={302 + k * 118} size={50} a="end">{name}</T>
            <rect x={830} y={245 + k * 118} width={v * 15 * ramp(s.since(5), 0.4 + k * 0.7, 1.2 + k * 0.7)} height={80} rx={6} fill={gold} />
            <T x={850 + v * 15} y={304 + k * 118} size={56}>{v}億円</T>
          </g>
        ))}
      </g>
      <g opacity={s.on(6)}>
        <Box x={210} y={280} w={700} h={440} stroke={green} sw={8} />
        <T x={560} y={430} size={64} a="middle">決算</T>
        <T x={560} y={600} size={120} a="middle" fill={green}>黒字が続く</T>
        <Box x={1010} y={280} w={700} h={440} stroke={red} sw={8} />
        <T x={1360} y={430} size={64} a="middle">余裕</T>
        <T x={1360} y={600} size={120} a="middle" fill={red}>減っている</T>
      </g>
    </>
  );
}

function Why({ s }: P) {
  const t2 = ramp(s.since(2), 0.3, 1.3);
  const t3 = ramp(s.since(3), 0.2, 1.2);
  const pay = 57 + 2 * t2 * (1 - t3);
  const income = 60 - 5 * ramp(s.since(3), 1.4, 2.6);
  const w = (v: number) => (v - 40) * 48;
  const show = s.i >= 3 ? (income < 55.01 ? '103.6' : '95.0') : s.i === 2 && t2 > 0.99 ? '98.3' : '95.0';
  return (
    <>
      <g opacity={s.only(0, 1)}>
        <T x={W / 2} y={360} size={80} a="middle">比率が上がる道は、2つ</T>
        <T x={W / 2} y={530} size={100} a="middle" fill={red}>1　支払いが増える</T>
        <T x={W / 2} y={690} size={100} a="middle" fill={blue}>2　入るお金が減る</T>
      </g>
      <g opacity={s.only(1, 5)}>
        <T x={150} y={210} size={50} fill={red}>決まった支払い　{pay.toFixed(0)}億円</T>
        <rect x={150} y={235} width={w(pay)} height={120} rx={8} fill={red} />
        <T x={150} y={450} size={50} fill={blue}>毎年の自由なお金　{income.toFixed(0)}億円</T>
        <rect x={150} y={475} width={w(income)} height={120} rx={8} fill={blue} />
        <path d={`M${150 + w(income)} 215V615`} stroke={ink} strokeWidth={4} strokeDasharray="12 8" />
        <T x={150} y={650} size={34} fill={sub}>棒は40億円から先を拡大</T>
        <T x={1770} y={315} size={56} a="end">経常収支比率</T>
        <T x={1770} y={560} size={190} a="end" fill={Number(show) > 100 ? red : ink}>{show === '95.0' ? '95' : show}<tspan fontSize={90}>%</tspan></T>
        <T x={1770} y={790} size={68} a="end" o={s.only(2, 3)}>1　支払いが2億円増えた</T>
        <T x={1770} y={790} size={68} a="end" o={s.only(3, 4)}>2　入るお金が5億円減った</T>
        <T x={1770} y={790} size={68} a="end" fill={red} o={s.on(4)}>支払いは増えていないのに、100%超え</T>
      </g>
      <g opacity={s.only(5, 6)}>
        <T x={W / 2} y={240} size={72} a="middle">すぐには減らせない支払い</T>
        {['給料', '福祉', '借金の返済'].map((v, k) => (
          <g key={v} opacity={s.on(5, 1.5 + k * 0.7)}>
            <Box x={180 + k * 540} y={340} w={480} h={340} stroke={red} sw={8} />
            <T x={420 + k * 540} y={540} size={84} a="middle">{v}</T>
          </g>
        ))}
      </g>
      <g opacity={s.on(6)}>
        <T x={W / 2} y={330} size={84} a="middle">「財政が厳しい」とは</T>
        <T x={W / 2} y={510} size={100} a="middle" fill={sub}>赤字ではなく</T>
        <T x={W / 2} y={700} size={130} a="middle" fill={red}>身動きの取りにくさ</T>
      </g>
    </>
  );
}

function Myth({ s }: P) {
  const list = [['100%を超えたら', '破綻する'], ['比率は', '低いほどよい'], ['貯金は', '多いほどよい']];
  const at = s.i >= 7 ? 2 : s.i >= 5 ? 1 : 0;
  return (
    <>
      <g opacity={s.only(0, 1)}><T x={W / 2} y={490} size={140} a="middle">3つの誤解</T></g>
      <g opacity={s.on(1)}>
        {list.map(([a, b], k) => (
          <g key={a} opacity={k === at ? 1 : 0.35}>
            <Box x={110} y={140 + k * 240} w={690} h={215} stroke={k === at ? red : line} sw={k === at ? 8 : 3} />
            <T x={150} y={278 + k * 240} size={90} fill={red}>{k + 1}</T>
            <T x={250} y={230 + k * 240} size={52}>{a}</T>
            <T x={250} y={310 + k * 240} size={64}>{b}？</T>
          </g>
        ))}
      </g>
      <g opacity={s.only(1, 2)}><T x={1330} y={540} size={150} a="middle" fill={red}>ちがう</T></g>
      <g opacity={s.only(2, 3)}>
        <T x={890} y={360} size={64}>毎年のお金で足りない分を</T>
        <T x={890} y={490} size={76} fill="#9a6a00">臨時の収入　貯金</T>
        <T x={890} y={620} size={64}>で払えれば、決算は<tspan fill={green}>黒字</tspan></T>
      </g>
      <g opacity={s.only(3, 5)}>
        <T x={890} y={200} size={56}>国が見る、危険信号の4つ</T>
        {[['実質赤字比率', '一般会計などの赤字'], ['連結実質赤字比率', '水道なども含めた赤字'], ['実質公債費比率', '借金の返済の重さ'], ['将来負担比率', '将来に残る負担']].map(([a, b], k) => (
          <g key={a} opacity={s.on(3, 1 + k * 0.8)}>
            <Box x={890} y={235 + k * 120} w={920} h={104} />
            <T x={925} y={302 + k * 120} size={46}>{a}</T>
            <T x={1780} y={300 + k * 120} size={36} a="end" fill={sub}>{b}</T>
          </g>
        ))}
        <T x={890} y={795} size={56} fill={red} o={s.on(4, 3)}>基準以上の市区町村：夕張市だけ</T>
      </g>
      <g opacity={s.only(5, 7)}>
        <T x={890} y={400} size={72}>決まった支払いの中には</T>
        <T x={890} y={560} size={100} fill={green} o={s.on(6)}>保育　介護</T>
        <T x={890} y={700} size={60} o={s.on(6, 1.5)}>暮らしを支えるお金も入っている</T>
      </g>
      <g opacity={s.on(7)}>
        <T x={890} y={420} size={84} fill="#9a6a00">何のために</T>
        <T x={890} y={560} size={84} fill="#9a6a00">いくら備えるか</T>
      </g>
    </>
  );
}

function Close({ d, s, credit }: P & { credit: string }) {
  const three = [['実質収支', '年度の終わりに', 'お金が足りたか', green], ['経常収支比率', '毎年のお金に', '余裕があるか', red], ['財政調整基金', 'もしもの備えは', '増えたか減ったか', '#9a6a00']];
  const r = d.chiba;
  const pt = (k: number) => [330 + k * 315, 700 - (r[k].ratio - 95) * 95] as const;
  return (
    <>
      <g opacity={1 - s.on(4)}>
        <T x={W / 2} y={200} size={68} a="middle">まちを見る、3つの数字</T>
        {three.map(([name, a, b, tone], k) => (
          <g key={name} opacity={s.i === k + 1 || s.i === 0 ? 1 : 0.4}>
            <Box x={130 + k * 560} y={280} w={520} h={480} stroke={tone} sw={8} />
            <T x={390 + k * 560} y={410} size={90} a="middle" fill={tone}>{k + 1}</T>
            <T x={390 + k * 560} y={530} size={68} a="middle">{name}</T>
            <T x={390 + k * 560} y={630} size={48} a="middle" fill={sub}>{a}</T>
            <T x={390 + k * 560} y={700} size={48} a="middle" fill={sub}>{b}</T>
          </g>
        ))}
      </g>
      <g opacity={s.only(4, 5)}>
        <T x={W / 2} y={200} size={68} a="middle">1年だけで決めず、5年を並べる</T>
        <path d={`M${pt(0).join(' ')}` + [1, 2, 3, 4].map((k) => `L${pt(k).join(' ')}`).join('')} pathLength={1} strokeDasharray={1} strokeDashoffset={1 - ramp(s.since(4), 0.3, 2.4)} fill="none" stroke={red} strokeWidth={10} strokeLinejoin="round" />
        {r.map((v, k) => (
          <g key={v.year} opacity={s.on(4, 0.3 + k * 0.5)}>
            <circle cx={pt(k)[0]} cy={pt(k)[1]} r={16} fill={red} />
            <T x={pt(k)[0]} y={pt(k)[1] + (k === 1 ? 72 : -36)} size={54} a="middle" fill={red}>{v.ratio}%</T>
            <T x={pt(k)[0]} y={800} size={44} a="middle">{v.year}年度</T>
          </g>
        ))}
        <T x={330} y={300} size={44} fill={sub}>千葉市の経常収支比率</T>
      </g>
      <g opacity={s.only(5, 6)}>
        <Box x={300} y={160} w={560} h={690} stroke={ink} sw={5} />
        <T x={580} y={250} size={56} a="middle">決算カード</T>
        {['実質収支', '経常収支比率', '財政調整基金'].map((v, k) => (
          <g key={v}>
            <rect x={340} y={310 + k * 170} width={480} height={130} rx={10} fill={['#dff1ea', '#f9e0db', '#f8ecd0'][k]} />
            <T x={580} y={392 + k * 170} size={48} a="middle" fill={[green, red, '#9a6a00'][k]}>{v}</T>
          </g>
        ))}
        <T x={960} y={420} size={76}>まちごとに1枚</T>
        <T x={960} y={550} size={76}>総務省が公開</T>
      </g>
      <g opacity={s.only(6, 7)}>
        <T x={W / 2} y={360} size={100} a="middle">{num(d.total)}のまちは<tspan fill={green}>すべて黒字</tspan></T>
        <T x={W / 2} y={580} size={100} a="middle">それでも<tspan fill={red}>4つに1つ</tspan>は</T>
        <T x={W / 2} y={740} size={76} a="middle">毎年の余裕がほとんどない</T>
      </g>
      <g opacity={s.only(7, 9)}>
        <T x={W / 2} y={330} size={84} a="middle"><tspan fill={green}>黒字</tspan>だから安心、でもなく</T>
        <T x={W / 2} y={470} size={84} a="middle"><tspan fill={red}>厳しい</tspan>から破綻、でもない</T>
        <T x={W / 2} y={690} size={120} a="middle" o={s.on(8)}>数字の向きを見る</T>
      </g>
      <g opacity={s.on(9)}>
        <T x={W / 2} y={420} size={130} a="middle">あなたのまちは、何%？</T>
        <T x={W / 2} y={600} size={38} a="middle" fill={sub}>出典：総務省「市町村決算カード」「都道府県決算カード」「地方財政白書」「健全化判断比率の概要」</T>
        <T x={W / 2} y={660} size={38} a="middle" fill={sub}>越前市・千葉市の決算資料。割合・件数は決算カードから集計</T>
        <T x={W / 2} y={740} size={38} a="middle" fill={sub}>音声：{credit}</T>
      </g>
    </>
  );
}

/** 1行に入らない字幕を、まん中に近い句読点で2行に分ける。 */
function caption(text: string) {
  if (text.length <= 38) return text;
  const cuts = [...text.matchAll(/[。、？]/g)].map((m) => m.index + 1).filter((at) => at < text.length);
  const at = cuts.reduce((a, b) => (Math.abs(b - text.length / 2) < Math.abs(a - text.length / 2) ? b : a));
  return text.slice(0, at) + '\n' + text.slice(at);
}
function FinanceExplainer(props: FinanceProps) {
  const t = useCurrentFrame() / FPS;
  const ready = useBuzzMapFonts();
  const svg = React.useRef<SVGSVGElement>(null);
  const scene = props.scenes.find((v) => t < v.to) ?? props.scenes[props.scenes.length - 1];
  const i = Math.max(0, scene.lines.filter((l) => t >= l.from - 0.15).length - 1);
  const since = (k: number) => (k < scene.lines.length ? t - (scene.lines[k].from - 0.15) : -1);
  const on = (k: number, delay = 0) => (k === 0 && delay === 0 ? 1 : ramp(since(k), delay, delay + 0.3));
  const s: Step = { i, since, on, only: (a, b) => on(a) * (1 - ramp(since(b), 0, 0.15)) };
  const spoken = scene.lines[i];
  React.useLayoutEffect(() => {
    if (!ready || !svg.current) return;
    // 切り替わりの途中は重なって見えるので、動きが落ち着いた語りの終わりだけを調べる。
    if (t < spoken.to - 0.2) return;
    const issues = labelDefects(svg.current);
    if (issues.length) cancelRender(new Error(`${scene.id}-${i + 1} ` + issues.join(' ')));
  }, [ready, t]);
  if (!ready) return null;
  const p = { d: props.data, s };
  const fade = Math.min(ramp(t, scene.from, scene.from + 0.35), 1 - ramp(t, scene.to - 0.25, scene.to));
  return (
    <div style={{ width: W, height: H, background: paper, fontFamily: 'BuzzMapSans', fontWeight: 700, position: 'relative' }}>
      <svg ref={svg} width={W} height={H} style={{ position: 'absolute' }}>
        <T x={60} y={72} size={38} fill={sub}>{CHAPTER[scene.id]}</T>
        <rect x={0} y={0} width={W * (t / props.seconds)} height={10} fill={green} />
        <g opacity={fade}>
          {scene.id === 'quiz' && <Quiz {...p} />}
          {scene.id === 'black' && <Black {...p} />}
          {scene.id === 'home' && <Home {...p} />}
          {scene.id === 'ratio' && <Ratio {...p} />}
          {scene.id === 'spread' && <Spread {...p} />}
          {scene.id === 'map' && <MapScene {...p} />}
          {scene.id === 'chiba' && <Chiba {...p} />}
          {scene.id === 'why' && <Why {...p} />}
          {scene.id === 'myth' && <Myth {...p} />}
          {scene.id === 'close' && <Close {...p} credit={props.credit} />}
        </g>
      </svg>
      <div lang="ja" style={{ position: 'absolute', left: 0, right: 0, bottom: 50, height: 136, background: ink, color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
        {t < spoken.to + 0.4 && <div style={{ fontSize: 44, lineHeight: 1.35, maxWidth: 1740, textAlign: 'center', whiteSpace: 'pre-line' }}>{caption(spoken.text)}</div>}
      </div>
      <div style={{ position: 'absolute', left: 60, bottom: 6, fontSize: 30, fontWeight: 400, color: sub }}>{SOURCE[scene.id]}</div>
    </div>
  );
}
/** 一覧で小さく見えるサムネイル (1280x720)。a = 赤字ゼロの意外さ、b = 黒字と財政難の対比。右下は再生時間が重なるので空ける。 */
function FinanceThumbnail({ data, variant }: { data: FinanceData; variant: 'a' | 'b' }) {
  if (!useBuzzMapFonts()) return null;
  return (
    <svg viewBox="0 0 1280 720" width={1280} height={720} fontFamily="BuzzMapSans" fontWeight={700}>
      <rect width={1280} height={720} fill={ink} />
      {variant === 'a' ? (
        <>
          {Array.from({ length: data.total }, (_, k) => <circle key={k} cx={17 + (k % 58) * 21.5} cy={18 + Math.floor(k / 58) * 23.5} r={6} fill={green} opacity={0.5} />)}
          <rect x={50} y={50} width={1180} height={380} rx={28} fill={paper} />
          <T x={100} y={205} size={118}>赤字のまち</T>
          <T x={100} y={365} size={88} fill={sub}>全国{num(data.total)}のうち</T>
          <T x={1060} y={378} size={400} a="middle" fill={green}>0</T>
          <rect x={50} y={466} width={930} height={204} rx={28} fill={red} />
          <T x={515} y={612} size={122} a="middle" fill="#fff">なのに財政難？</T>
        </>
      ) : (
        <>
          <path d="M0 0H720L560 720H0Z" fill={green} />
          <path d="M740 0H1280V720H580Z" fill={red} />
          <T x={320} y={250} size={92} a="middle" fill="#fff">決算は</T>
          <T x={315} y={480} size={220} a="middle" fill="#fff">黒字</T>
          <T x={965} y={250} size={92} a="middle" fill="#fff">なのに</T>
          <T x={950} y={455} size={165} a="middle" fill="#fff">お金が</T>
          <T x={915} y={630} size={165} a="middle" fill="#fff">ない？</T>
        </>
      )}
    </svg>
  );
}
registerRoot(() => {
  const p = getInputProps<FinanceProps>();
  return (
    <>
      <Composition id="FinanceThumbnail" component={FinanceThumbnail} defaultProps={{ data: p.data, variant: 'a' as const }} width={1280} height={720} fps={FPS} durationInFrames={1} />
      <Composition id="FinanceExplainer" component={FinanceExplainer} defaultProps={p} width={W} height={H} fps={FPS} durationInFrames={Math.max(1, Math.round((p.seconds ?? 1) * FPS))} />
    </>
  );
});
