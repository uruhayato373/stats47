import fs from 'node:fs';
import path from 'node:path';

import { render } from '@testing-library/react';
import { describe, expect, it } from 'vitest';

import { ValueTable } from '../ValueTable';

/**
 * 守る意図: 市区町村ページは表のセルが 1,200 を超える。セルや行に表の部品の class を繰り返すと
 * HTML が予算 900KB を超える (2026-12-26 の本番で 1.19MB、うち表の属性が約 229KB)。
 * 書式は globals.css の `.value-table` に 1 回だけ書き、列の class はそれより優先する。
 */
describe('ValueTable の markup', () => {
  const view = () =>
    render(
      <ValueTable
        columns={[
          { key: 'name', header: '項目', rowHeader: true, className: 'min-w-28' },
          { key: 'value', header: '値' },
          { key: 'note', header: '補足', align: 'left' },
        ]}
        rows={[{ key: 'a', cells: ['人口', '100', { content: '推計', attrs: { 'data-note': 'x' } }] }]}
      />,
    ).container;

  it('列の指定が無い行とセルには class 属性を書かない', () => {
    const container = view();
    const table = container.querySelector('table')!;
    expect(table.classList.contains('value-table')).toBe(true);
    // 表の書式の指定を class へ書き戻すと、表の数だけ HTML と RSC が増える
    expect(table.className).not.toContain('[&');
    const cells = [...container.querySelectorAll('thead, tbody, tbody tr, th, td')];
    expect(cells.map((element) => `${element.tagName}:${element.getAttribute('class')}`)).toEqual([
      'THEAD:null',
      'TH:min-w-28',
      'TH:null',
      'TH:text-left!',
      'TBODY:null',
      'TR:null',
      'TH:min-w-28',
      'TD:null',
      'TD:text-left!',
    ]);
    expect(container.querySelector('td[data-note="x"]')?.textContent).toBe('推計');
  });

  it('セルの余白と行の下線は globals.css の components の層にある (列の class が勝つ)', () => {
    const css = fs.readFileSync(path.resolve(__dirname, '../../../app/globals.css'), 'utf8');
    const layer = css.slice(css.indexOf('@layer components {'));
    expect(layer).toMatch(/\.value-table :where\(tr\) \{\s*@apply border-b/);
    expect(layer).toMatch(/\.value-table :where\(th\) \{\s*@apply h-10 px-2 text-left/);
    expect(layer).toMatch(/\.value-table :where\(td\) \{\s*@apply p-2 align-middle whitespace-nowrap/);
    expect(css).toMatch(/\.value-table td:not\(:first-child\) \{\s*@apply text-right tabular-nums/);
  });
});
