import { act, render, screen } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';

import { QuestionMap } from '../QuestionMap';

afterEach(() => vi.unstubAllGlobals());

describe('QuestionMap', () => {
  it('地形を読めないとき、空白の地図ではなく読めなかったと伝える', async () => {
    vi.stubGlobal('fetch', vi.fn().mockResolvedValue({ ok: false, status: 502 }));
    await act(async () => {
      render(<QuestionMap title="人口の増減" unitOfArea="prefecture" groups={[]} areas={{}} names={{}} points={[]} />);
    });
    expect(await screen.findByText(/地図データを読み込めませんでした/)).toBeInTheDocument();
  });
});
