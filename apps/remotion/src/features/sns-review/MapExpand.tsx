// 内部見本の画面 (県の人口の半分・100人の村の題材違い・立体の地形)。登録は MapMotion.tsx。
import React from 'react';
import { continueRender, delayRender } from 'remotion';
import { c, during, gold, pink, ramp, Source, Title } from './motion-kit';

export type DenseProps = { name: string; land: string[]; half: string; rest: string; areaShare: number; omitted: string };
export type HundredProps = { groups: { name: string; a: number; b: number }[]; from: string; to: string; hook: [string, string]; unit: string; focus: number; focusLabel: string; note: string };
/** heights は Int16 の標高 (m)。北西から行ごとに size×size。 */
export type TerrainProps = { name: string; isPref: boolean; height: number; rank: number; top: string; spanKm: number; size: number; stretch: number; centre: number; max: number; heights: string; photo: string };

const Note = ({ y, x = 60, children }: { y: number; x?: number; children: React.ReactNode }) => <text x={x} y={y} fontSize={30} fontWeight={400} fill={c.ink2}>{children}</text>;

export function Dense({ data }: { data: DenseProps }) {
  return (
    <>
      {data.land.map((d, i) => <path key={i} d={d} fill={c.land} />)}
      <path d={data.rest} fill="#4a6c93" />
      <path d={data.half} fill={gold} />
      {data.land.map((d, i) => <path key={i} d={d} fill="none" stroke={c.sea} strokeWidth={1.6} />)}
      <text x={56} y={118} fontSize={72}><tspan fill={gold}>{data.name}</tspan>の人口の半分は</text>
      <text x={56} y={210} fontSize={72}><tspan fill={gold}>この黄色</tspan>に住んでいる</text>
      <text x={56} y={1236} fontSize={52}>面積は全体の<tspan fill={gold}>約{data.areaShare}%</tspan></text>
      <Note x={56} y={1312}>2020年の1km区画　国土数値情報を加工{data.omitted}</Note>
    </>
  );
}

const COLOURS = ['#ffc467', '#5fa8e8', '#ff8fb3', '#8fe0c0', '#c0a5f5', '#f5a97f', '#a9b8c9'];
export function Hundred({ data, t }: { data: HundredProps; t: number }) {
  const { groups } = data;
  const changes = data.from !== data.to;
  const cumulative = (k: 'a' | 'b') => groups.flatMap((g, i) => Array.from({ length: g[k] }, (_, j) => ({ i, j })));
  const [a, b] = [cumulative('a'), cumulative('b')];
  const many = groups.length > 4;
  const PER = many ? 18 : 14;
  const STEP = many ? 43 : 52;
  let y0 = many ? 540 : 640;
  const rows = groups.map((g) => { const y = y0; y0 += Math.max(1, Math.ceil(Math.max(g.a, g.b) / PER)) * 76 + (many ? 40 : 34); return y; });
  const split = ramp(t, 2.4, 3.8);
  const turn = changes ? ramp(t, 6.4, 8.2) : 0;
  const at = (p: { i: number; j: number }) => ({ x: (many ? 290 : 320) + (p.j % PER) * STEP, y: rows[p.i] + Math.floor(p.j / PER) * 76 });
  const focus = groups[data.focus];
  return (
    <>
      {a.map((from, n) => {
        const to = b[n];
        const grid = { x: 108 + (n % 10) * 96, y: 600 + Math.floor(n / 10) * 88 };
        const [p, q] = [at(from), at(to)];
        const x = grid.x + (p.x + (q.x - p.x) * turn - grid.x) * split;
        const y = grid.y + (p.y + (q.y - p.y) * turn - grid.y) * split;
        const fill = split < 0.5 ? '#dfe9f5' : COLOURS[turn > 0.5 ? to.i : from.i];
        return data.unit === '軒'
          ? <path key={n} transform={`translate(${x} ${y})`} fill={fill} d="M0 -44L22 -22V24H-22V-22Z" />
          : <g key={n} transform={`translate(${x} ${y})`} fill={fill}><circle cy={-34} r={13} /><path d="M-19 26V0a19 19 0 0 1 38 0V26Z" /></g>;
      })}
      {groups.map((g, i) => (
        <g key={g.name} opacity={during(t, 3.6)}>
          <text x={60} y={rows[i] - 14} fontSize={38} fill={COLOURS[i]}>{g.name}</text>
          <text x={60} y={rows[i] + 34} fontSize={36}>{turn > 0.5 ? g.b : g.a}{data.unit}</text>
        </g>
      ))}
      <Title opacity={during(t, 0, 2.4)} lines={[data.hook[0], <tspan key="a" fill={gold}>{data.hook[1]}</tspan>]} />
      <Title opacity={during(t, 2.4, changes ? 6.4 : Infinity)} lines={[changes ? <>{data.from}年、{data.focusLabel}</> : data.focusLabel, <tspan key="a" fill={COLOURS[data.focus]}>{focus.a}{data.unit}</tspan>]} />
      {changes && <Title opacity={during(t, 6.4)} lines={[<>{data.to}年、{data.focusLabel}</>, <><tspan fill={COLOURS[data.focus]}>{focus.b}{data.unit}</tspan>に{focus.b > focus.a ? '増えた' : '減った'}</>]} />}
      <Source>{changes ? `${data.from}年と${data.to}年を100${data.unit}に換算` : `100${data.unit}に換算`}</Source>
      <Note y={1636}>{data.note}</Note>
    </>
  );
}

/* ---- 立体の地形 (WebGL) ---- */
const VERTEX = `#version 300 es
in vec2 uv; in float h; in vec3 normal; uniform mat4 m; out vec2 at; out float light; out float edge;
void main(){ at=uv; vec2 p=uv*2.-1.; edge=length(p); light=.55+.62*max(0.,dot(normal,normalize(vec3(-.55,.65,-.45)))); gl_Position=m*vec4(p.x,h,p.y,1.); }`;
const FRAGMENT = `#version 300 es
precision highp float; in vec2 at; in float light; in float edge; uniform sampler2D photo; out vec4 colour;
void main(){ float a=1.-smoothstep(.86,1.,edge); vec3 k=texture(photo,at).rgb; k=pow(k,vec3(.88))*light*1.12; colour=vec4(k*a,a); }`;
type Scene = { gl: WebGL2RenderingContext; matrix: WebGLUniformLocation; count: number };
const multiply = (a: number[], b: number[]) => Array.from({ length: 16 }, (_, i) => [0, 1, 2, 3].reduce((s, k) => s + a[k * 4 + (i % 4)] * b[Math.floor(i / 4) * 4 + k], 0));
/** 中心 (0, eyeAt, 0) を見て、角度 turn・見下ろし pitch・距離 far から写す行列。 */
function camera(turn: number, pitch: number, far: number, eyeAt: number) {
  const eye = [Math.sin(turn) * Math.cos(pitch) * far, eyeAt + Math.sin(pitch) * far, Math.cos(turn) * Math.cos(pitch) * far];
  const unit = (v: number[]) => { const l = Math.hypot(...v); return v.map((k) => k / l); };
  const cross = (a: number[], b: number[]) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
  const dot = (a: number[], b: number[]) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
  const z = unit([eye[0], eye[1] - eyeAt, eye[2]]);
  const x = unit(cross([0, 1, 0], z));
  const y = cross(z, x);
  const view = [x[0], y[0], z[0], 0, x[1], y[1], z[1], 0, x[2], y[2], z[2], 0, -dot(x, eye), -dot(y, eye), -dot(z, eye), 1];
  const f = 2.6;
  const [near, end] = [0.05, 12];
  const lens = [(f * 1920) / 1080, 0, 0, 0, 0, f, 0, 0, 0, 0, (end + near) / (near - end), -1, 0, 0, (2 * end * near) / (near - end), 0];
  return multiply(lens, view);
}
function build(gl: WebGL2RenderingContext, data: TerrainProps, photo: HTMLImageElement): Scene {
  const n = data.size;
  const raw = new Int16Array(Uint8Array.from(atob(data.heights), (v) => v.charCodeAt(0)).buffer);
  const up = (data.stretch * 2) / (data.spanKm * 1000);
  const vertices = new Float32Array(n * n * 6);
  const get = (x: number, y: number) => raw[Math.min(n - 1, Math.max(0, y)) * n + Math.min(n - 1, Math.max(0, x))] * up;
  for (let y = 0; y < n; y++)
    for (let x = 0; x < n; x++) {
      const [nx, nz, ny] = [get(x - 1, y) - get(x + 1, y), get(x, y - 1) - get(x, y + 1), 4 / (n - 1)];
      const l = Math.hypot(nx, ny, nz);
      vertices.set([x / (n - 1), y / (n - 1), get(x, y), nx / l, ny / l, nz / l], (y * n + x) * 6);
    }
  const index = new Uint32Array((n - 1) * (n - 1) * 6);
  let k = 0;
  for (let y = 0; y < n - 1; y++) for (let x = 0; x < n - 1; x++) { const i = y * n + x; index.set([i, i + n, i + 1, i + 1, i + n, i + n + 1], k); k += 6; }
  const program = gl.createProgram()!;
  for (const [type, source] of [[gl.VERTEX_SHADER, VERTEX], [gl.FRAGMENT_SHADER, FRAGMENT]] as const) {
    const shader = gl.createShader(type)!;
    gl.shaderSource(shader, source);
    gl.compileShader(shader);
    if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) throw Error(gl.getShaderInfoLog(shader) ?? 'shader');
    gl.attachShader(program, shader);
  }
  gl.linkProgram(program);
  gl.useProgram(program);
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
  gl.bufferData(gl.ARRAY_BUFFER, vertices, gl.STATIC_DRAW);
  for (const [name, size, offset] of [['uv', 2, 0], ['h', 1, 8], ['normal', 3, 12]] as const) {
    const at = gl.getAttribLocation(program, name);
    gl.enableVertexAttribArray(at);
    gl.vertexAttribPointer(at, size, gl.FLOAT, false, 24, offset);
  }
  gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, gl.createBuffer());
  gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, index, gl.STATIC_DRAW);
  gl.bindTexture(gl.TEXTURE_2D, gl.createTexture());
  gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGB, gl.RGB, gl.UNSIGNED_BYTE, photo);
  gl.generateMipmap(gl.TEXTURE_2D);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
  gl.enable(gl.DEPTH_TEST);
  return { gl, matrix: gl.getUniformLocation(program, 'm')!, count: index.length };
}
export function Terrain({ data, t }: { data: TerrainProps; t: number }) {
  const canvas = React.useRef<HTMLCanvasElement>(null);
  const [scene, setScene] = React.useState<Scene | null>(null);
  const [handle] = React.useState(() => delayRender('terrain'));
  const up = (data.stretch * 2) / (data.spanKm * 1000);
  const turn = ((ramp(t, -4, 16) * 230 - 115) * Math.PI) / 180;
  const pitch = ((data.isPref ? 40 : 27) * Math.PI) / 180;
  const matrix = camera(turn, pitch, ramp(t, 0, 11, data.isPref ? 4.3 : 3.5, data.isPref ? 3.7 : 2.9), data.isPref ? data.centre * up : data.max * up * 0.4);
  React.useEffect(() => {
    const photo = new Image();
    photo.onload = () => {
      const gl = canvas.current!.getContext('webgl2', { preserveDrawingBuffer: true, antialias: true, premultipliedAlpha: true });
      if (!gl) throw Error('WebGL2 が使えません');
      setScene(build(gl, data, photo));
    };
    photo.src = data.photo;
  }, [data]);
  React.useLayoutEffect(() => {
    if (!scene) return;
    const { gl } = scene;
    gl.viewport(0, 0, 1080, 1920);
    gl.clearColor(0, 0, 0, 0);
    gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
    gl.uniformMatrix4fv(scene.matrix, false, matrix);
    gl.drawElements(gl.TRIANGLES, scene.count, gl.UNSIGNED_INT, 0);
    gl.finish();
    continueRender(handle);
  });
  // 県庁の位置に立てる柱。
  const screen = (h: number) => {
    const [x, y, , w] = [0, 1, 2, 3].map((r) => matrix[4 + r] * h + matrix[12 + r]);
    return [540 + (x / w) * 540, 960 - (y / w) * 960];
  };
  const foot = screen(data.centre * up);
  const head = screen(data.centre * up + 0.16 * ramp(t, 1.6, 2.6));
  const mark = data.isPref ? '県庁' : '';
  const office = data.name === '北海道' ? '道庁' : data.name.endsWith('都') ? '都庁' : data.name.endsWith('府') ? '府庁' : mark;
  const place = data.name === '北海道' ? '北海道庁' : data.name + '庁';
  return (
    <>
      <foreignObject width={1080} height={1920}><canvas ref={canvas} width={1080} height={1920} /></foreignObject>
      {data.isPref && t > 1.6 && (
        <g>
          <path d={`M${foot.join(' ')}L${head.join(' ')}`} stroke={gold} strokeWidth={8} strokeLinecap="round" />
          <circle cx={foot[0]} cy={foot[1]} r={11} fill={gold} stroke={c.sea} strokeWidth={3} />
          <text x={head[0]} y={head[1] - 18} fontSize={48} textAnchor="middle" fill={gold} stroke={c.sea} strokeWidth={10} paintOrder="stroke" opacity={during(t, 2.4)}>{office}</text>
        </g>
      )}
      {data.isPref ? (
        <>
          <Title opacity={during(t, 0, 4)} lines={[<><tspan fill={gold}>{place}</tspan>のまわりを</>, '空からひと回り']} />
          <Title opacity={during(t, 4, 7.5)} lines={[office + 'のある場所の標高は', <tspan key="a" fill={gold}>約{data.height}m</tspan>]} />
          <Title opacity={during(t, 7.5)} lines={[place + 'の高さは', <>47庁舎で<tspan fill={pink}>{data.rank}番目</tspan></>]} />
        </>
      ) : (
        <>
          <Title opacity={during(t, 0, 4)} lines={[<><tspan fill={gold}>{data.name}</tspan>を</>, '空からひと回り']} />
          <Title opacity={during(t, 4)} lines={[data.name + 'の' + data.top + 'は', <tspan key="a" fill={gold}>{data.height.toLocaleString()}m</tspan>]} />
        </>
      )}
      <Source>直径約{data.spanKm}km　高さは{data.stretch}倍に強調{data.isPref ? '　標高は標高タイルの値' : ''}</Source>
      <Note y={1632}>国土地理院「全国最新写真（シームレス）」と「標高タイル」を加工</Note>
    </>
  );
}
