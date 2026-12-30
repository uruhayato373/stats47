/**
 * 地方財政の解説動画 (横長・音声つき) の内部見本を作る。投稿・予約・投稿台帳には触れない。
 *   npm run review-finance --workspace stats47-remotion [-- --stills | --audio | --thumbs]
 * 語りは手元の VOICEVOX (127.0.0.1:50021)。画面の数字は決算カードから計算し、台本の文にもその値を差し込む。
 */
import { execFileSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { bundle } from '@remotion/bundler';
import { openBrowser, renderMedia, renderStill, selectComposition } from '@remotion/renderer';
import { PREFECTURE_COUNT, prefectureShortName, to2DigitPrefCode } from '@stats47/area';
import type { FinanceData, FinanceProps } from '../../src/features/sns-review/FinanceExplainer';
import { makeWebpackOverride } from '../../src/webpack-override';

const root = path.resolve(import.meta.dirname ?? __dirname, '../../../..');
const out = path.join(root, '.local/video-review');
const cache = path.join(os.tmpdir(), 'stats47-finance-explainer');
const VOICE = 'http://127.0.0.1:50021';
const SPEAKER = 13;
const SPEED = 1.04;
const UPLOAD_LIMIT = 9_900_000;
const CREDIT = 'VOICEVOX:青山龍星';
const YEARS = ['2020', '2021', '2022', '2023', '2024'];
const LAST = '2024';
const TIGHT = 95;
const FULL = 100;
const json = (file: string) => JSON.parse(fs.readFileSync(path.join(root, file), 'utf8'));
const sha = (file: string) => createHash('sha256').update(fs.readFileSync(file)).digest('hex');
const need = (ok: unknown, message: string) => {
  if (!ok) throw Error(message);
};
type Card = { realBalance: number; currentBalanceRatio: number; fundAdjust: number };
type City = { pref: string; name: string; years: Record<string, Card> };

/** 決算カード (千円) から、動画に出す値を計算する。 */
function facts(): FinanceData {
  const cities: City[] = Array.from({ length: PREFECTURE_COUNT }, (_, i) => to2DigitPrefCode(i + 1)).flatMap((pref) =>
    Object.entries(json(`apps/web/public/finance-cards/cities/${pref}.json`) as Record<string, { years?: Record<string, Card> }>)
      .filter(([, v]) => v.years).map(([name, v]) => ({ pref, name, years: v.years! })));
  const prefs = json('apps/web/src/features/local-finance-dashboard/data/finance-cards.json') as Record<string, { name: string; years: Record<string, Card> }>;
  for (const c of cities) for (const y of YEARS) need(Number.isFinite(c.years[y]?.realBalance) && Number.isFinite(c.years[y]?.currentBalanceRatio), `${c.name} ${y} の値が無い`);
  need(cities.every((c) => c.years[LAST].realBalance > 0) && Object.keys(prefs).length === PREFECTURE_COUNT && Object.values(prefs).every((p) => p.years[LAST].realBalance > 0), '赤字の団体があります');
  const ratio = (y: string) => cities.map((c) => c.years[y].currentBalanceRatio).sort((a, b) => a - b);
  const last = ratio(LAST);
  need(last.length % 2 === 1, '中央値の数え方を確認');
  const bins = [{ label: '80%未満', from: 0, to: 80 }, { label: '80〜85', from: 80, to: 85 }, { label: '85〜90', from: 85, to: 90 }, { label: '90〜95', from: 90, to: 95 }, { label: '95〜100', from: 95, to: 100 }, { label: '100%以上', from: 100, to: Infinity }]
    .map((b) => ({ label: b.label, n: last.filter((v) => v >= b.from && v < b.to).length, hot: b.from >= TIGHT }));
  const byPref = Object.keys(prefs).sort().map((code) => {
    const list = cities.filter((c) => c.pref === code);
    const n = list.filter((c) => c.years[LAST].currentBalanceRatio >= TIGHT).length;
    return { code: Number(code), name: prefectureShortName(prefs[code].name), n, of: list.length, share: (n / list.length) * 100 };
  });
  const chiba = cities.filter((c) => prefs[c.pref].name === '千葉県' && c.name === '千葉市');
  need(chiba.length === 1, '千葉市が1つに決まりません');
  return {
    total: cities.length, median: last[(last.length - 1) / 2], bins, byPref,
    tight: YEARS.map((y) => ({ year: y, n: ratio(y).filter((v) => v >= TIGHT).length })), full: last.filter((v) => v >= FULL).length,
    chiba: YEARS.map((y) => ({ year: y, balance: chiba[0].years[y].realBalance / 1e5, ratio: chiba[0].years[y].currentBalanceRatio, fund: chiba[0].years[y].fundAdjust / 1e5 })),
  };
}

/** [字幕, 読み (字幕のままでよければ省く)]。1つが画面の1段階に対応する。 */
type Line = [string, string?];
function script(d: FinanceData): Record<string, Line[]> {
  const of = (name: string) => d.byPref.find((p) => p.name === name)!;
  const [osaka, kanagawa, nagano, kagoshima] = ['大阪', '神奈川', '長野', '鹿児島'].map(of);
  const top = [...d.byPref].sort((a, b) => b.share - a.share);
  need(top[0] === osaka && top[1] === kanagawa && nagano.n === 1 && kagoshima.n === 0 && [osaka, kanagawa].every((p) => Math.abs(p.share - 200 / 3) < 1), '地図の話が値と合いません');
  const now = d.chiba[4];
  const peak = d.chiba[1];
  const n = (v: number) => v.toLocaleString('ja-JP');
  const tight = d.tight[4].n;
  const most = d.bins.reduce((a, b) => (b.n > a.n ? b : a));
  need(most.label === '90〜95' && Math.abs(d.total / tight - 4) < 0.25 && 100 - d.median < 9 && 100 - d.median > 8 && d.chiba.every((c) => c.balance > 0) && Math.abs(now.fund / peak.fund - 0.5) < 0.05, '台本の言い方が値と合いません');
  return {
    quiz: [
      [`クイズです。全国に${n(d.total)}ある市区町村。このうち、2024年度の決算が赤字だったのは、いくつでしょうか。`],
      ['100くらい？　それとも、300？', '100くらい？それとも、300？'],
      ['正解は、ゼロ。ひとつもありません。'],
      ['47の都道府県も、すべて黒字でした。'],
      ['でも、「うちのまちは財政が厳しい」という話を、聞いたことはありませんか。'],
      ['全部が黒字なのに、なぜ「お金がない」と言うのか。'],
      ['この謎を、実際の決算の数字で解いていきます。'],
      ['見終わるころには、自分のまちの財政を、3つの数字で読めるようになります。'],
    ],
    black: [
      ['まず、「黒字」の中身を見てみましょう。'],
      ['福井県の越前市を例にします。2024年度、市に入ったお金は、405億7,281万円。'],
      ['出ていったお金は、398億7,230万円。'],
      ['差し引き、7億51万円が残りました。'],
      ['ただし、全部が余りではありません。翌年度に続く工事などの支払いに、6,050万円を残しておきます。'],
      ['これを引いた、6億4,001万円。これが「実質収支」です。'],
      ['自治体の黒字と赤字は、ふつう、この数字で判断します。'],
      ['つまり黒字とは、年度の終わりに、お金が足りていたという意味です。ここに、落とし穴があります。'],
    ],
    home: [
      ['家計に置きかえて考えてみます。'],
      ['1年の支払いが500万円、給料が470万円のおうち。このままだと、30万円足りません。'],
      ['そこで、貯金を40万円おろします。使えるお金は510万円。年末には、10万円が残ります。'],
      ['家計簿の上では、黒字です。でも、貯金は40万円減っています。'],
      ['自治体にも、同じことが起こります。'],
      ['自治体の貯金のひとつが、「財政調整基金」です。税収が落ちた年や、災害のときのための備えです。'],
      ['これを取り崩すと、そのお金は、その年の収入に数えます。'],
      ['だから、黒字かどうかだけを見ても、余裕があるかは分からないのです。'],
    ],
    ratio: [
      ['では、余裕はどこを見れば分かるのか。使うのが、「経常収支比率」です。'],
      ['名前は難しいですが、考え方は簡単です。'],
      ['毎年決まって入ってくる、使い道が自由なお金。これを、100円とします。'],
      ['そこから、毎年必ず出ていくお金を払います。職員の給料、福祉の給付、借金の返済などです。'],
      ['この決まった支払いが、100円のうち何円を占めるか。それが、経常収支比率です。'],
      ['90%なら、残るのは10円。新しいことに回しやすいのは、この10円です。'],
      ['では、全国の真ん中のまちは、何%でしょうか。'],
      [`答えは、${d.median}%。自由に動かせるのは、100円のうち、9円もありません。`],
    ],
    spread: [
      [`${n(d.total)}の市区町村を、この比率で分けると、こうなります。`],
      [`いちばん多いのは、90%台の前半。${most.n}の市区町村がここにいます。`],
      [`95%以上は、${tight}。およそ4つに1つです。`],
      [`そして、100%以上が${d.full}。決まった支払いだけで、毎年の自由なお金を使い切っている計算です。`],
      [`思い出してください。この${d.full}のまちも、決算はすべて黒字です。`],
      [`実は2021年度は、95%以上が${d.tight[1].n}だけでした。国からの交付税や税収が増えて、全国で比率が下がった年です。`],
      [`そこから3年で、${tight}まで増えました。`],
    ],
    map: [
      ['95%以上のまちは、どこに多いと思いますか。人口の少ない地方でしょうか。'],
      ['都道府県ごとに、95%以上のまちの割合で塗ってみます。'],
      ['高いのは、大阪府と神奈川県。どちらも、およそ3つに2つが95%以上です。'],
      [`一方、長野県は、${nagano.of}市町村のうち1つだけ。鹿児島県は、${kagoshima.of}市町村のうち、ゼロです。`],
      ['都会ほど余裕がある、とは言えないのです。'],
      ['なぜ差が出るのか。この地図だけでは、理由までは決められません。'],
      ['税収、国からの交付税、福祉の支払い。どれが効いているかは、まちごとに違います。'],
    ],
    chiba: [
      ['では、実際のまちで、黒字と余裕のずれを見てみます。政令指定都市の、千葉市です。'],
      [`2024年度の実質収支は、${now.balance.toFixed(1)}億円の黒字。この5年、ずっと黒字です。`],
      [`ところが、経常収支比率は${now.ratio}%。100円のうち、自由になるのは、1円ほどです。`],
      [`貯金にあたる財政調整基金は、2021年度の${Math.round(peak.fund)}億円から、2024年度は${Math.round(now.fund)}億円へ。3年で、ほぼ半分です。`],
      ['千葉市の監査委員も、この年度の黒字は「財政調整基金の取り崩し等の結果、生じたもの」と書いています。'],
      ['では、何に使ったのか。市の説明では、障害のある人や介護への支出、子ども医療費の助成、コロナや物価高への対策などです。'],
      ['黒字は続いている。けれど、余裕は減っている。この2つは、同時に起こるのです。'],
    ],
    why: [
      ['そもそも、比率はなぜ上がるのでしょうか。道は、2つあります。'],
      ['架空のまちで計算します。毎年の自由なお金が60億円、決まった支払いが57億円。比率は、95%です。'],
      ['1つ目の道。支払いが2億円増えて、59億円になると、比率は98.3%に上がります。'],
      ['2つ目の道。支払いは57億円のまま、入るお金が55億円に減ると。比率は、103.6%。'],
      ['支払いを何も増やしていないのに、100%を超えました。'],
      ['しかも、決まった支払いは、来年すぐには減らせません。給料も、福祉も、借金の返済も、約束があるからです。'],
      ['「財政が厳しい」という言葉は、赤字ではなく、この身動きの取りにくさを指すことがあるのです。'],
    ],
    myth: [
      ['ここで、よくある誤解を、3つ解いておきます。'],
      ['1つ目。「100%を超えたら、破綻する」。これは、違います。'],
      ['臨時の収入や、貯金で支払えていれば、決算は黒字のままです。'],
      ['国が危険信号とするのは、別の4つの数字です。赤字が2つと、借金の返済、そして将来の負担。'],
      ['どれかが基準以上になると、立て直しの計画を作る決まりです。2024年度、市区町村で当てはまったのは、北海道の夕張市だけでした。'],
      ['2つ目。「比率は、低いほどよい」。これも、言い切れません。'],
      ['決まった支払いには、保育や介護など、暮らしを支えるお金も入っています。'],
      ['3つ目。「貯金は、多いほどよい」。大事なのは、何のために、いくら備えるかです。'],
    ],
    close: [
      ['最後に、あなたのまちを見る、3つの数字をまとめます。'],
      ['1つ目は、実質収支。年度の終わりに、お金が足りたか。'],
      ['2つ目は、経常収支比率。毎年の自由なお金に、どれだけ余裕があるか。'],
      ['3つ目は、財政調整基金。もしもの備えが、増えているか、減っているか。'],
      ['見るときのコツは、1年だけで決めないこと。5年分を並べると、向きが見えます。'],
      ['3つとも、総務省が公開する「決算カード」で確かめられます。まちごとに1枚、1年分がまとまっています。'],
      [`${n(d.total)}の市区町村は、すべて黒字。それでも、およそ4つに1つは、毎年の余裕がほとんどありません。`],
      ['「黒字だから安心」でも、「厳しいから破綻」でもありません。'],
      ['数字の向きを見て、考える。それが、まちの財政を読む、第一歩です。'],
      ['あなたのまちは、何%でしたか。'],
    ],
  };
}

async function api(route: string, body?: unknown) {
  const res = await fetch(VOICE + route, { method: 'POST', headers: { 'content-type': 'application/json' }, body: body ? JSON.stringify(body) : undefined });
  need(res.ok, 'VOICEVOX ' + route.slice(0, 40) + ' HTTP ' + res.status);
  return res;
}
/** 語りを1文ずつ作り、長さから場面の時刻を決める。 */
async function speak(lines: Record<string, Line[]>) {
  fs.mkdirSync(cache, { recursive: true });
  const wavs: { file: string; at: number }[] = [];
  const kana: string[] = [];
  let at = 0.5;
  const scenes: FinanceProps['scenes'] = [];
  for (const [id, list] of Object.entries(lines)) {
    const from = scenes.length ? at - 0.5 : 0;
    const timed = [];
    for (const [text, say] of list) {
      const spoken = (say ?? text).replace(/[,「」]/g, '');
      const file = path.join(cache, createHash('sha256').update(SPEAKER + '@' + SPEED + spoken).digest('hex').slice(0, 20) + '.wav');
      const query = await (await api(`/audio_query?speaker=${SPEAKER}&text=${encodeURIComponent(spoken)}`)).json();
      kana.push(text + '\n    ' + query.kana);
      if (!fs.existsSync(file)) fs.writeFileSync(file, Buffer.from(await (await api('/synthesis?speaker=' + SPEAKER, { ...query, speedScale: SPEED, pauseLengthScale: 0.9, intonationScale: 1.1, prePhonemeLength: 0.05, postPhonemeLength: 0.05, outputSamplingRate: 48000 })).arrayBuffer()));
      const length = Number(execFileSync('ffprobe', ['-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', file]));
      need(length > 0.8, '音声が空です ' + text);
      wavs.push({ file, at });
      timed.push({ text, from: at, to: at + length });
      at += length + 0.45;
    }
    at += 0.7;
    scenes.push({ id: id as FinanceProps['scenes'][number]['id'], from, to: at - 0.5, lines: timed });
  }
  const seconds = at + 1.5;
  scenes[scenes.length - 1].to = seconds;
  return { scenes, seconds, wavs, kana };
}
/** 語りを1本につなぐ。文ごとの wav を無音で挟み、最後に音量をそろえる。 */
function track(wavs: { file: string; at: number }[], seconds: number) {
  const rate = 48000;
  const pcm = Buffer.alloc(Math.ceil(seconds * rate) * 2);
  for (const { file, at } of wavs) execFileSync('ffmpeg', ['-v', 'error', '-i', file, '-ac', '1', '-ar', String(rate), '-f', 's16le', '-'], { maxBuffer: 1 << 27 }).copy(pcm, Math.round(at * rate) * 2);
  const raw = path.join(cache, 'track.raw');
  fs.writeFileSync(raw, pcm);
  const file = path.join(cache, 'track.m4a');
  execFileSync('ffmpeg', ['-y', '-v', 'error', '-f', 's16le', '-ar', String(rate), '-ac', '1', '-i', raw, '-af', 'loudnorm=I=-16:TP=-1.5', '-ar', String(rate), '-c:a', 'aac', '-b:a', '160k', file]);
  return file;
}

async function main() {
  const data = facts();
  const thumbs = process.argv.includes('--thumbs');
  const { scenes, seconds, wavs, kana } = thumbs ? { scenes: [], seconds: 1, wavs: [], kana: [] } : await speak(script(data));
  if (!thumbs) fs.writeFileSync(path.join(cache, 'kana.txt'), kana.join('\n'));
  if (!thumbs) console.log('長さ', (seconds / 60).toFixed(2) + '分', scenes.map((s) => `${s.id} ${s.from.toFixed(0)}`).join(' / '));
  if (process.argv.includes('--audio')) return;
  // --stills は全段階、--stills=quiz,why-2 は名指しした段階だけを静止画にする。
  const stills = process.argv.find((a) => a.startsWith('--stills'));
  const pick = stills?.split('=')[1]?.split(',');
  const inputProps: FinanceProps = { data, scenes, seconds, credit: CREDIT };
  fs.mkdirSync(path.join(out, 'evidence'), { recursive: true });
  const src = path.join(root, 'apps/remotion/src');
  const serveUrl = await bundle({ entryPoint: path.join(src, 'features/sns-review/FinanceExplainer.tsx'), webpackOverride: makeWebpackOverride(src), publicDir: path.join(root, 'apps/remotion/public') });
  const browser = await openBrowser('chrome', { browserExecutable: process.env.CHROME_PATH ?? null, chromiumOptions: { gl: 'angle' } });
  try {
    const options = { serveUrl, inputProps, puppeteerInstance: browser, chromiumOptions: { gl: 'angle' as const } };
    if (thumbs) {
      for (const variant of ['a', 'b'] as const) {
        const props = { ...options, inputProps: { data, variant } };
        const output = path.join(out, `finance-black-but-tight-thumb-${variant}.png`);
        await renderStill({ ...props, composition: await selectComposition({ ...props, id: 'FinanceThumbnail' }), output });
        console.log('OK', output);
      }
      return;
    }
    const composition = await selectComposition({ ...options, id: 'FinanceExplainer' });
    if (stills) {
      const dir = path.join(cache, 'stills');
      fs.mkdirSync(dir, { recursive: true });
      const all = scenes.flatMap((s) => s.lines.map((l, i) => ({ name: `${s.id}-${i + 1}`, frame: Math.floor((l.to - 0.1) * composition.fps) }))).filter((v) => !pick || pick.includes(v.name) || pick.includes(v.name.split('-')[0]));
      const failed: string[] = [];
      const work = [...all];
      await Promise.all(Array.from({ length: 4 }, async () => {
        for (let one = work.shift(); one; one = work.shift())
          await renderStill({ ...options, composition, frame: one.frame, output: path.join(dir, one.name + '.png'), scale: 0.5 }).catch((e) => failed.push(one!.name + ' ' + String(e).slice(0, 300)));
      }));
      console.log('静止画', all.length, failed.length ? '失敗\n' + failed.join('\n') : '失敗0');
      return;
    }
    const file = path.join(out, 'finance-black-but-tight.mp4');
    const silent = path.join(cache, 'silent.mp4');
    await renderMedia({ ...options, composition, codec: 'h264', crf: 18, imageFormat: 'png', x264Preset: 'slow', outputLocation: silent, muted: true, concurrency: 6 });
    execFileSync('ffmpeg', ['-y', '-v', 'error', '-i', silent, '-i', track(wavs, seconds), '-map', '0:v', '-map', '1:a', '-c', 'copy', '-movflags', '+faststart', file]);
    // ブラウザの道具が渡せるのは 10MB まで。エージェントが YouTube Studio へ上げられるよう、AV1 の軽い版も作る。
    const upload = file.replace('.mp4', '-upload.mp4');
    execFileSync('ffmpeg', ['-y', '-v', 'error', '-i', file, '-c:v', 'libsvtav1', '-preset', '5', '-crf', '47', '-g', '300', '-svtav1-params', 'scm=1:tune=0', '-af', 'volume=-2dB', '-c:a', 'aac', '-b:a', '56k', '-movflags', '+faststart', upload], { stdio: ['ignore', 'ignore', 'inherit'] });
    need(fs.statSync(upload).size < UPLOAD_LIMIT, 'アップロード用が大きすぎます ' + fs.statSync(upload).size);
    const inputs = ['apps/web/src/features/local-finance-dashboard/data/finance-cards.json', ...Array.from({ length: PREFECTURE_COUNT }, (_, i) => `apps/web/public/finance-cards/cities/${to2DigitPrefCode(i + 1)}.json`)];
    fs.writeFileSync(path.join(out, 'evidence/finance-black-but-tight.json'), JSON.stringify({ generatedAt: new Date().toISOString(), sha256: sha(file), seconds, credit: CREDIT, facts: data, scenes, inputs: Object.fromEntries(inputs.map((f) => [f, sha(path.join(root, f))])) }, null, 2) + '\n');
    console.log('OK', file);
  } finally {
    await browser.close({ silent: true });
    fs.rmSync(serveUrl, { recursive: true, force: true });
  }
}
main().catch((e) => {
  console.error(e);
  process.exitCode = 1;
});
