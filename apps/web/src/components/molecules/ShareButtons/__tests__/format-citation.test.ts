import { describe, expect, it } from 'vitest';

import { formatCitation } from '../utils/format-citation';

const AT = new Date(2026, 11, 25);

describe('出典つきの引用文', () => {
  it('統計名・対象・年・単位・出典・URL・閲覧日がそろう', () => {
    expect(
      formatCitation(
        { title: '年間日照時間', scope: '47都道府県', yearName: '2024年', unit: '時間', sourceNames: ['社会・人口統計体系', '社会・人口統計体系'] },
        'https://stats47.jp/ranking/annual-sunshine-duration?year=2024',
        AT,
      ),
    ).toBe(
      '年間日照時間（47都道府県・2024年・単位: 時間）\n' +
        '出典: 社会・人口統計体系\n' +
        '統計で見る都道府県 (stats47) https://stats47.jp/ranking/annual-sunshine-duration?year=2024（2026年12月25日閲覧）',
    );
  });

  it('分からない項目は書かない', () => {
    expect(formatCitation({ title: '総人口', yearName: null }, 'https://stats47.jp/x', AT)).toBe(
      '総人口\n統計で見る都道府県 (stats47) https://stats47.jp/x（2026年12月25日閲覧）',
    );
  });
});
