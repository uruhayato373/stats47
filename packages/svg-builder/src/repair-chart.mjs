// 既存の公開図の組版だけを修復する。値や原稿を手元の別の版と混ぜない。
import { estimateTextUnits, findChartTextIssues } from './lint/svg-lint.mjs';

function lines(text, width) {
  // 実体参照を分断しない。単位や年次の途中より、区切りの直後を優先する。
  const chars = text.match(/&(?:#\d+|\w+);|./gu) ?? [];
  const candidates = [];
  for (let i = 1; i < chars.length; i++) {
    const a = chars.slice(0, i).join('');
    const b = chars.slice(i).join('');
    const lengths = [a, b].map((s) =>
      estimateTextUnits(s.replace(/&(?:#\d+|\w+);/g, '字'))
    );
    if (
      Math.max(...lengths) > width ||
      (/[0-9.,]$/.test(a) && /^[0-9.,]/.test(b))
    )
      continue;
    const penalty = /[）】」・、 ／]$/.test(a) || /^[（「・]/.test(b) ? 0 : 8;
    candidates.push({
      a,
      b,
      score: penalty + Math.abs(lengths[0] - lengths[1]),
    });
  }
  const best = candidates.sort((a, b) => a.score - b.score)[0];
  if (!best) throw Error('2行に収まらない注記: ' + text);
  return [best.a, best.b];
}

// 上下の空きに2行を確保。文字サイズは30pxを下回らせない。
export function wrapChartCopy(svg) {
  if (!svg.includes('viewBox="0 0 1080 1350"')) return svg;
  return svg.replace(
    /<text x="64(?:\.0)?" y="(184|230|1310)(?:\.0)?"[^>]*>([^<]+)<\/text>/g,
    (tag, y, text) => {
      const size = Number(tag.match(/font-size="([\d.]+)"/)?.[1]);
      if (!size || estimateTextUnits(text) * size <= 952) return tag;
      const ys = { 184: [161, 199], 230: [222, 260], 1310: [1292, 1330] }[y];
      const chunks = lines(text, 31);
      return chunks
        .map((part, i) =>
          tag
            .replace(/ y="[^"]+"/, ' y="' + ys[i] + '"')
            .replace(/font-size="[^"]+"/, 'font-size="30"')
            .replace('>' + text + '<', () => '>' + part + '<')
        )
        .join('');
    }
  );
}

function adjustMap(svg) {
  // 上位3県の県名・値・単位を同じ列でそろえる。右側には地図の北海道がある。
  svg = svg.replace(/<g data-top="\d+">.*?<\/g>/gs, (row) => {
    const labels = [...row.matchAll(/<text [^>]*>([^<]+)<\/text>/g)];
    if (labels.length !== 4) return row;
    const [, , value, unit] = labels;
    const unitWidth = Math.ceil(estimateTextUnits(unit[1]) * 32);
    return row
      .replace(
        value[0],
        value[0]
          .replace(/ x="[^"]+"/, ' x="448"')
          .replace(/font-size="[^"]+"/, 'font-size="34"')
      )
      .replace(
        unit[0],
        unit[0].replace(/ x="[^"]+"/, ' x="' + (462 + unitWidth) + '"')
      );
  });
  // 凡例は地図の右下の空間に広げる。度数は枠の右端を維持。
  if (
    svg.includes('data-legend-row=') &&
    findChartTextIssues(svg).overlaps.length
  ) {
    svg = svg.replace(/<g data-legend-row="\d+">.*?<\/g>/gs, (row) =>
      row
        .replace(/<rect x="[^"]+"/, '<rect x="558"')
        .replace(/<text x="[^"]+"/, '<text x="602"')
    );
  }
  return svg;
}

function legacyLayout(svg, key) {
  const shift = (label, x, y) => {
    svg = svg.replace(/<text [^>]+>([^<]+)<\/text>/g, (tag, text) =>
      text !== label
        ? tag
        : tag
            .replace(/ x="[^"]+"/, ' x="' + x + '"')
            .replace(/ y="[^"]+"/, ' y="' + y + '"')
    );
  };
  // 元の図の目盛りとデータ点は動かさない。
  if (key.endsWith('/beer-tax-reform-comparison.svg')) {
    shift('2020年9月まで', 120, 1230);
    shift('2020年10月', 120, 1267);
  }
  if (key.endsWith('/post-vs-mobile.svg')) {
    const leaders = [];
    for (const [name, x, y] of [
      ['秋田', 181, 488],
      ['岩手', 148, 496],
      ['青森', 113, 486],
    ]) {
      const target = svg.match(
        new RegExp('<text x="([0-9.]+)" y="([0-9.]+)"[^>]*>' + name + '</text>')
      );
      if (!target) throw Error('点のラベルがありません');
      leaders.push(
        '<line x1="' +
          (+target[1] - 6) +
          '" y1="' +
          (+target[2] + 6) +
          '" x2="' +
          (x + 10) +
          '" y2="' +
          (y - 10) +
          '" stroke="currentColor" stroke-width="0.8"/>'
      );
      shift(name, x, y);
    }
    svg = svg.replace('</svg>', leaders.join('') + '</svg>');
  }
  if (key.endsWith('/cpi-housing.svg'))
    svg = svg.replace(/<text x="122.0" y="379"[^>]*>-1％<\/text>/, (t) =>
      t
        .replace('x="122.0"', 'x="164"')
        .replace('anchor="end"', 'anchor="start"')
    );
  if (key.endsWith('/foreign-trend.svg')) shift('344万泊 (△97%)', 538, 342);
  if (key.endsWith('/temp-trend.svg')) shift('2024: 17.1℃', 514, 52);
  if (key.includes('vacant-house-crisis/')) {
    shift('下位5', 96, 229);
    svg = svg.replace(
      'y1="209" x2="632" y2="209"',
      'y1="226" x2="632" y2="226"'
    );
  }
  if (key.endsWith('/land-productivity.svg'))
    svg = svg.replace('viewBox="0 0 600 320"', 'viewBox="0 0 600 332"');
  if (key.endsWith('/inline-chart-1.svg'))
    svg = svg.replace('viewBox="0 0 600 ', 'viewBox="0 0 680 ');
  return svg;
}

export function restoreDark(svg, theme) {
  // 旧図の明色版と同じ棒・値・文言を使う。濃色の見出し帯の白い字は維持する。
  const { paper, ink, muted, outline } = theme;
  return svg
    .replace(/<style>[\s\S]*?<\/style>/g, '')
    .replace(/<svg\b/, '<svg data-theme="dark"')
    .replace('class="svg-title"', 'class="svg-title" fill="' + ink + '"')
    .replace('class="svg-bg"', 'class="svg-bg" fill="' + paper + '"')
    .replace(/<rect ([^>]+)rx="2"/g, '<rect $1stroke="' + outline + '" rx="2"')
    .replace(/<text\b[^>]+>/g, (t) =>
      t.replace(
        /fill="(?!#ffffff)(#[a-f0-9]{6})"/i,
        (_, color) =>
          'fill="' + (/#(?:64748b|94a3b8)/i.test(color) ? muted : ink) + '"'
      )
    )
    .replace(/<rect\b[^>]+>/g, (t) =>
      t.replace(
        /fill="(?:#ffffff|#f8fafc|none|#fef2f2|#eff6ff)"/gi,
        'fill="' + paper + '"'
      )
    )
    .replaceAll('stroke="#e2e8f0"', 'stroke="' + outline + '"');
}

export function repairChart(svg, key) {
  const original = svg;
  if (key.includes('teacher-age-income-change-scatter')) {
    // 旧出典の内部パスは説明に移し、調査名・表番号を表示する。
    svg = svg.replace(
      />出典：賃金構造基本統計調査・e-Stat 統計表 0003445758[^<]+<\/text>/,
      (full) =>
        '>出典：賃金構造基本統計調査・e-Stat 統計表 0003445758</text><desc>' +
        full.slice(1, -7) +
        '</desc>'
    );
  }
  svg = wrapChartCopy(svg);
  if (svg.includes('data-top=')) svg = adjustMap(svg);
  svg = legacyLayout(svg, key.replace(/-dark\.svg$/, '.svg'));
  const numbers = (s) =>
    [
      ...s.matchAll(
        /\b(?:cx|cy|data-value|data-area|data-pref|points|d)="[^"]*"/g
      ),
    ]
      .map((m) => m[0])
      .join();
  if (numbers(original) !== numbers(svg))
    throw Error('値または図形が変化しました');
  const { overflows, overlaps } = findChartTextIssues(svg);
  if (overflows.length || overlaps.length)
    throw Error([...overflows, ...overlaps].join('; '));
  return svg;
}
