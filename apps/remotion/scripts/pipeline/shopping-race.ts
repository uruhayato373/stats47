import fs from 'node:fs';
import path from 'node:path';
import { bundle } from '@remotion/bundler';
import {
  openBrowser,
  renderMedia,
  selectComposition,
} from '@remotion/renderer';
import { to5DigitPrefCode } from '@stats47/area';
import { R2_PUBLIC_ORIGIN, statsR2Key } from '@stats47/r2-storage/keys';
import { datasetPath } from '../../../../config/datasets.mjs';
import { observations } from '../../src/features/sns-review/inputs';
import type { ShoppingProps } from '../../src/features/sns-review/ShoppingRace';

const root = path.resolve(import.meta.dirname ?? __dirname, '../../../..');
const cities: { prefectureCode: string; name: string }[] = JSON.parse(
  fs.readFileSync(path.join(root, datasetPath('areas.capital-cities')), 'utf8')
);
const specs = [
  [
    'squid-consumption-quantity',
    'いか',
    '2025年はたった８g差',
    '鳥取市、８g差で奪還',
  ],
  [
    'chicken-consumption-expenditure',
    '鶏肉',
    '３位から首位へ、どこ？',
    '鹿児島市が３位から首位',
  ],
  [
    'cake-consumption-expenditure',
    'ケーキ',
    '金沢市を抜いたのは？',
    'さいたま市が３年連続１位',
  ],
  [
    'yellowtail-consumption-quantity',
    'ぶり',
    '富山市を抜いたのは？',
    '金沢市が65g差で逆転',
  ],
  [
    'mochi-consumption-quantity',
    'もち',
    '毎年変わる、もちの１位',
    '水戸市から宇都宮市へ',
  ],
];
async function main() {
  const serveUrl = await bundle({
    entryPoint: path.join(
      root,
      'apps/remotion/src/features/sns-review/ShoppingRace.tsx'
    ),
    publicDir: path.join(root, 'apps/remotion/public'),
  });
  const browser = await openBrowser('chrome', {
    browserExecutable: process.env.CHROME_PATH ?? null,
  });
  const out = path.join(root, '.local/r2/sns/ig-dec26');
  fs.mkdirSync(out, { recursive: true });
  try {
    for (const [key, food, hook, answer] of specs) {
      const res = await fetch(
        R2_PUBLIC_ORIGIN + '/' + statsR2Key(key, 'prefecture')
      );
      if (!res.ok) throw Error(key);
      const payload = await res.json();
      const unit = key.endsWith('quantity') ? 'g' : '円';
      const history = [2022, 2023, 2024, 2025].map((year) => {
        const values = observations(payload, key, year, false, unit);
        const ordered = Object.entries(values)
          .map(([code, n]) => {
            const name = cities.find(
              (x) => x.prefectureCode === to5DigitPrefCode(code)
            )?.name;
            if (!name || n === null || !Number.isSafeInteger(n) || n < 0)
              throw Error(key + code);
            return { name, value: n };
          })
          .sort((a, b) => b.value - a.value);
        if (
          ordered.slice(0, 3).some((r, i) => r.value === ordered[i + 1].value)
        )
          throw Error('同順位 ' + key);
        return { year, top: ordered.slice(0, 3) };
      });
      const inputProps: ShoppingProps = { food, unit, hook, answer, history };
      const options = { serveUrl, inputProps, puppeteerInstance: browser };
      const composition = await selectComposition({
        ...options,
        id: 'ShoppingRace',
      });
      const outputLocation = path.join(out, key + '.mp4');
      await renderMedia({
        ...options,
        composition,
        outputLocation,
        codec: 'h264',
        muted: true,
        concurrency: 4,
      });
      console.log(key, JSON.stringify(history.map((h) => h.top[0])));
    }
  } finally {
    await browser.close({ silent: true });
  }
}
void main();
