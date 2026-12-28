import React from 'react';
import {
  Composition,
  cancelRender,
  getInputProps,
  interpolate,
  registerRoot,
  useCurrentFrame,
} from 'remotion';
import { BUZZ_MAP_THEMES } from '../buzz-map/tokens';
import { useBuzzMapFonts } from '../buzz-map/useBuzzMapFonts';

import { labelDefects } from './legibility';
type Row = { name: string; value: number };
export type ShoppingProps = {
  food: string;
  unit: string;
  hook: string;
  answer: string;
  history: { year: number; top: Row[] }[];
};
const c = BUZZ_MAP_THEMES.dark;
const colors = ['#ffc467', c.accentInfra, c.accentSocial, '#8de4bf'];
function FoodMark({ food }: { food: string }) {
  const white = c.ink;
  const gold = colors[0];
  const pink = c.accentSocial;
  const ink = c.sea;
  return (
    <g
      stroke={ink}
      strokeWidth={5}
      strokeLinejoin="round"
      strokeLinecap="round"
    >
      {food === 'いか' ? (
        <>
          <path fill={white} d="M-45 15Q-54-40 0-83Q54-40 45 15L28 42H-28Z" />
          <path fill={pink} d="M-40-36L-69 6L-45 1M40-36L69 6L45 1" />
          <path
            d="M-27 44Q-50 79-63 54M-10 44V73M10 44V73M27 44Q50 79 63 54"
            stroke={white}
            strokeWidth={13}
            fill="none"
          />
          <circle cx="-16" cy="6" r="5" />
          <circle cx="16" cy="6" r="5" />
        </>
      ) : food === 'ケーキ' ? (
        <>
          <path fill={gold} d="M-67-12L68-12V58H-67Z" />
          <path fill={white} d="M-67-12L4-56L68-12V8H-67Z" />
          <path fill={pink} d="M-67 23H68V37H-67Z" />
          <path fill={pink} d="M-10-44Q-28-82 4-77Q42-78 19-44Z" />
          <path
            d="M-5-79L6-70L16-82"
            fill="none"
            stroke={colors[3]}
            strokeWidth={9}
          />
        </>
      ) : food === '鶏肉' ? (
        <>
          <path
            fill={white}
            d="M-9 31L-38 60C-37 86-74 82-68 61C-94 53-76 23-56 42L-26 8Z"
          />
          <path
            fill={gold}
            d="M-37 24Q-33-63 25-65C91-72 100 34 14 40Q-23 44-37 24Z"
          />
          <path
            d="M5-31Q16-45 33-43"
            fill="none"
            stroke={white}
            strokeWidth={9}
          />
        </>
      ) : ['ぶり', 'さけ', 'さば', 'いわし'].includes(food) ? (
        <>
          <path
            d="M-84 0Q-34-74 46-11L84-43L76 0L84 43L46 11Q-31 74-84 0Z"
            fill={c.accentInfra}
          />
          <path
            d="M-66 10Q-12 19 49 0"
            fill="none"
            stroke={gold}
            strokeWidth={9}
          />
          <circle cx="-43" cy="-9" r="7" />
          <path fill={white} d="M-6 0L17 24L20 3Z" />
        </>
      ) : food !== 'もち' ? (
        <>
          <path d="M-75-40H75L52 65H-52Z" fill={gold} />
          <path
            d="M-42-30Q0-132 42-30"
            stroke={white}
            fill="none"
            strokeWidth={14}
          />
          <path d="M-25 0V35M0 0V35M25 0V35" stroke={ink} strokeWidth={10} />
        </>
      ) : (
        <>
          <ellipse rx="80" ry="18" cy="56" fill={pink} />
          <rect x="-67" y="0" rx="32" width="134" height="58" fill={white} />
          <rect x="-48" y="-40" rx="27" width="96" height="49" fill={white} />
          <circle cy="-59" r="23" fill={gold} />
          <path d="M0-78Q11-97 32-82Z" fill={colors[3]} />
        </>
      )}
    </g>
  );
}
function ShoppingRace({ food, unit, hook, answer, history }: ShoppingProps) {
  const frame = useCurrentFrame();
  const ready = useBuzzMapFonts();
  const svg = React.useRef<SVGSVGElement>(null);
  React.useLayoutEffect(() => {
    if (!ready || !svg.current) return;
    const issues = labelDefects(svg.current);
    if (issues.length) cancelRender(new Error(issues.join(' ')));
  }, [frame, ready]);
  if (!ready) return null;
  const i = Math.min(3, Math.floor(frame / 69)),
    local = frame - i * 69;
  const { year, top } = history[i];
  const scale = Math.max(...history.map((h) => h.top[0].value));
  const accent = colors[i];
  const gap = (top[0].value - top[1].value).toLocaleString('ja-JP');
  const change = i > 0 && top[0].name !== history[i - 1].top[0].name;
  const ease = (t: number) =>
    interpolate(t, [0, 10], [0, 1], {
      extrapolateLeft: 'clamp',
      extrapolateRight: 'clamp',
    });
  return (
    <svg
      ref={svg}
      viewBox="0 0 1080 1920"
      width={1080}
      height={1920}
      style={{ background: c.sea, fontFamily: 'BuzzMapSans', fontWeight: 700 }}
      fill={c.ink}
    >
      <rect width={(1080 * frame) / 299} height={14} fill={accent} />
      <text x={66} y={215} fontSize={38} fill={c.ink2}>
        家計調査　／　47都市の買い物
      </text>
      <text
        x={60}
        y={345}
        fontSize={Math.min(91, Math.floor(713 / (food.length + 4)))}
      >
        {food}の{unit === '円' ? '支出額' : '購入量'}
      </text>
      <g
        transform={
          'translate(876 289) rotate(' + Math.sin(frame / 20) * 7 + ')'
        }
      >
        <FoodMark food={food} />
      </g>
      {/* 冒頭の2案は同じ大きさで比べる。長い都市名でも収まる大きさに揃える */}
      <text x={65} y={456} fill={accent} fontSize={i === 0 ? 50 : 61}>
        {i === 3
          ? answer
          : i === 0
            ? hook
            : change
              ? top[0].name + 'が首位に浮上'
              : top[0].name + 'が首位を守る'}
      </text>
      {history.map((h, j) => (
        <g key={h.year} transform={'translate(' + (66 + 226 * j) + ' 524)'}>
          <rect
            width={205}
            height={84}
            rx={17}
            fill={j === i ? accent : c.land}
          />
          <text
            textAnchor="middle"
            x={102}
            y={59}
            fontSize={47}
            fill={j === i ? c.sea : c.ink2}
          >
            {h.year}年
          </text>
        </g>
      ))}
      {top.map(({ name, value }, rank) => {
        const prev = history[Math.max(0, i - 1)].top[rank].value;
        const k = i === 0 ? 1 : ease(local - rank * 2);
        const width = (866 * (prev + (value - prev) * k)) / scale;
        const col = rank === 0 ? accent : c.ink2;
        return (
          <g key={rank} transform={'translate(68 ' + (739 + 176 * rank) + ')'}>
            <text fill={col} fontSize={51}>
              {rank + 1}位
            </text>
            <text x={120} fontSize={62}>
              {name}
            </text>
            <text x={872} fontSize={64} textAnchor="end">
              {value.toLocaleString('ja-JP')}
              {unit}
            </text>
            <rect y={35} width={866} height={32} rx={16} fill={c.land} />
            <rect y={35} width={width} height={32} rx={16} fill={col} />
          </g>
        );
      })}
      <rect x={66} y={1222} width={875} height={112} rx={24} fill={c.land} />
      <text x={504} y={1296} textAnchor="middle" fontSize={50} fill={accent}>
        {change ? '首位交代！' : year + '年'}　１・２位差 {gap}
        {unit}
      </text>
      <text x={68} y={1407} fontSize={37}>
        二人以上の世帯・１世帯あたりの年間値
      </text>
      <text x={68} y={1465} fontSize={35} fill={c.ink2}>
        総務省「家計調査」 都道府県庁所在市・東京都区部
      </text>
      <text x={68} y={1552} fontSize={45} fill={i === 3 ? accent : c.ink}>
        地元は何位？ プロフィールの「食費」へ
      </text>
      <text x={68} y={1625} fontSize={35} fill={c.ink2}>
        統計で見る都道府県　 @stats47jp
      </text>
    </svg>
  );
}
registerRoot(() => (
  <Composition
    id="ShoppingRace"
    component={ShoppingRace}
    width={1080}
    height={1920}
    fps={30}
    durationInFrames={300}
    defaultProps={getInputProps<ShoppingProps>()}
  />
));
