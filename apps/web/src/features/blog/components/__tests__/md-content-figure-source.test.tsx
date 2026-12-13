import { render } from '@testing-library/react';
import { describe, expect, it } from 'vitest';

import { MDContent } from '../md-content';

const SOURCE = [
  '![図](data/chart.svg)',
  '',
  '<data-source url="https://www.e-stat.go.jp/dbview?sid=0000010201" label="e-Stat 社会生活統計指標"></data-source>',
  '',
  '本文。',
].join('\n');

describe('MDContent の図ごとの出典 (CHART-SOURCE-DERIVE-01)', () => {
  it('図ごとの出典を渡すと、図の直下に導出した出典を出し、手書きのタグは描かない', () => {
    const { container, getByTestId } = render(
      <MDContent
        source={SOURCE}
        slug="article"
        figureSources={{ chart: [{ label: '家計調査', surveyId: 'kakei-chousa', tables: [] }] }}
      />,
    );
    expect(getByTestId('figure-source').textContent).toContain('家計調査');
    expect(container.textContent).not.toContain('社会生活統計指標');
    expect(getByTestId('figure-source').closest('p')?.querySelector('div')).toBeFalsy();
  });

  it('旧 snapshot (図ごとの出典なし) では、手書きのタグを従来どおり描く', () => {
    const { container, queryByTestId } = render(<MDContent source={SOURCE} slug="article" />);
    expect(queryByTestId('figure-source')).toBeNull();
    expect(container.textContent).toContain('社会生活統計指標');
  });
});
