import assert from 'node:assert/strict';
import { test } from 'node:test';
import { renderAll47TileSvg, renderClassLegend, renderTopThree } from '../../src/features/data-cards/all47-svg';
const rows = Array.from({ length: 47 }, (_, i) => ({
  areaCode: `${String(i + 1).padStart(2, '0')}000`,
  areaName: `県${i + 1}`,
  value: i - 23,
}));
const opts = {
  title: '<script>&"',
  year: '2024年',
  unit: '人',
  source: '出典',
};
test('端の10県だけに絞らず47地域すべての符号付き値を描く', () => {
  const svg = renderAll47TileSvg(rows, opts);
  assert.equal((svg.match(/data-area=/g) || []).length, 47);
  for (const r of rows)
    assert.ok(
      svg.includes(`data-area="${r.areaCode}" data-value="${r.value}"`)
    );
  assert.ok(svg.includes('&lt;script&gt;&amp;&quot;'));
  assert.ok(!svg.includes('<script>'));
});
test('欠測・重複・非有限値は描画を止める', () => {
  assert.throws(() => renderAll47TileSvg(rows.slice(0, 46), opts));
  assert.throws(() =>
    renderAll47TileSvg(
      rows.map((r, i) => (i === 1 ? rows[0] : r)),
      opts
    )
  );
  assert.throws(() =>
    renderAll47TileSvg(
      rows.map((r, i) => (i === 1 ? { ...r, value: NaN } : r)),
      opts
    )
  );
});

test('県庁所在市の値を県全体と誤認させず都市名で表示する', () => {
  const svg = renderAll47TileSvg(rows, { ...opts, capitalCities: true });
  // タイルは都市名の頭 2 文字だけを出す (型の文字は 30 以上。入らない文字は縮めず出さない。2026-11-14 オーナー決定・chart-image-copy.md)
  // 県名の頭 (「県1」など) ではなく都市名の頭を出すことで、県全体の値と誤認させない
  // (北海道のように幅の広いタイルは「札幌市」まで入る)
  for (const head of ['札幌', 'さい', '東京', '横浜', '那覇']) assert.ok(svg.includes(`>${head}`), head);
  // 正式な都市名は上位 3 つの一覧に出る
  assert.ok(svg.includes('那覇市'));
  assert.ok(svg.includes('県庁所在市'));
});
test('発行元・宣伝文・読み方の注記を画像に入れない (chart-image-copy.md)', async () => {
  const { assertMinimalChartCopy } = await import('../../../../packages/ops/src/media/image-copy.mjs');
  for (const capitalCities of [false, true]) {
    const svg = renderAll47TileSvg(rows, { ...opts, capitalCities });
    assertMinimalChartCopy(svg);
    for (const text of ['stats47', '見比べる', '一枚で', '色が濃いほど', '模式図']) assert.ok(!svg.includes(text), text);
    for (const text of ['2024年', '単位：人', '出典：出典']) assert.ok(svg.includes(text), text);
  }
});

// 値は名前の右、単位は値の右に並ぶ。長い単位で値が名前の上へ重ならない
const textOf = (svg: string, label: string) => {
  const m = new RegExp(`<text x="([\\d.]+)" y="[\\d.]+" font-size="([\\d.]+)"[^>]*?( text-anchor="end")?>${label}</text>`).exec(svg);
  assert.ok(m, `${label} が描かれる`);
  return { x: Number(m[1]), size: Number(m[2]), end: Boolean(m[3]) };
};
const entries = rows.map((r, i) => ({ ...r, areaName: '東京都', value: 100 - i }));
const top = (unit: string) => renderTopThree(entries, {
  x: 60, top: 0, width: 520, valueRoom: 700, rowGap: 76, unit, format: (v) => String(v),
});

test('上位3県は、長い単位でも値が県名に重ならず、単位が値の右に収まる', () => {
  const svg = top('主世帯千世帯対');
  const value = textOf(svg, '100');
  const unit = textOf(svg, '主世帯千世帯対');
  const nameRight = 60 + 52 + 2 * 40; // 東京都 → 東京
  // 値の右端は単位の左端より左 (4px の間)、値の左端は県名の右端より右
  assert.ok(value.x <= unit.x - 7 * unit.size - 3, '値が単位に重ならない');
  assert.ok(value.x - 3 * 44 * 0.62 >= nameRight, '値が県名に重ならない');
});

test('上位3県は、収まらない単位を行から外し (見出し下の単位行が示す)、値は県名に重ねない', () => {
  const svg = renderTopThree(entries, { x: 60, top: 0, width: 300, valueRoom: 300, rowGap: 76, unit: '主世帯千世帯対', format: (v) => String(v) });
  assert.ok(!svg.includes('主世帯千世帯対'));
});

test('上位3県は、単位が空なら単位の文字を描かない', () => {
  assert.ok(!/<text[^>]*><\/text>/.test(top('')));
});

test('凡例は、桁の多い範囲でも件数の列に重ならないよう minLeft まで左へ広がる', () => {
  // 47 県分の値は上の rows から作る (県の数をここで書かない。check-area-year-entrypoint)
  const values = rows.map((_, i) => 1_701_370 + i * 1_900_000);
  const scale = {
    colors: ['#eee', '#ccc', '#999', '#666', '#333'],
    boundaries: [1_701_370, 17_798_932, 30_000_000, 50_000_000, 70_000_000, 91_633_100],
    colorAt: () => '#999',
  };
  const format = (v: number) => v.toLocaleString('en-US');
  const fixed = renderClassLegend(scale, values, { right: 1020, bottom: 1250, format });
  const widened = renderClassLegend(scale, values, { right: 1020, bottom: 1250, format, minLeft: 430 });
  const swatchX = (svg: string) => Math.min(...[...svg.matchAll(/<rect x="([\d.]+)"/g)].map((m) => Number(m[1])));
  assert.equal(swatchX(fixed), 660);
  assert.ok(swatchX(widened) < 660 && swatchX(widened) >= 430);
});

test('単位が空の画像は「単位：」だけを描かない', () => {
  const svg = renderAll47TileSvg(rows, { ...opts, unit: '' });
  assert.ok(!svg.includes('単位：'));
});
