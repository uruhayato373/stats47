import { render } from '@testing-library/react';
import { describe, expect, it } from 'vitest';

import { MDContent } from '../md-content';

describe('MDContent の廃止したページへのリンク', () => {
  it('410 を返す /correlation へのカードは描かず、文中のリンクは文字だけにする', () => {
    const source = [
      '<source-link href="/correlation?x=a&y=b">相関をもっと見る</source-link>',
      '',
      '[貯蓄率と預金残高を確認](/correlation?x=c&y=d)',
      '',
      '[失業率](/ranking/unemployment-rate)',
    ].join('\n');
    const { container } = render(<MDContent source={source} slug="article" />);
    expect([...container.querySelectorAll('a')].map((a) => a.getAttribute('href'))).toEqual(['/ranking/unemployment-rate']);
    expect(container.textContent).not.toContain('相関をもっと見る');
    expect(container.textContent).toContain('貯蓄率と預金残高を確認');
  });
});
