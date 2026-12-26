import { fireEvent, render, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { MunicipalityRankingExplorer } from '../components/MunicipalityRankingExplorer';

/**
 * 守る意図: 全国版の市区町村ランキングは 1 指標 1 URL でキャッシュする。
 * - 初期表示ではサーバーが描いた上位の表だけを見せ、全行の JSON を読まない (読むのは操作したときだけ・1 回だけ)
 * - 絞り込み・51 位以下の表示は URL を書き換えない (?pref= / ?page= / ?q= を作らない)
 * - 市区町村のページから戻ったら、同じ条件・ページ・位置から続けて比べられる (条件は履歴の 1 件に覚える)
 * - 画面内の操作は page_view にならないので、ui_interaction で数える (2026-11-14 以降、絞り込みが計測から消えていた)
 */

const { trackUiInteraction } = vi.hoisted(() => ({ trackUiInteraction: vi.fn() }));
vi.mock('@/lib/analytics/events', async (original) => ({
  ...(await original<typeof import('@/lib/analytics/events')>()),
  trackUiInteraction,
}));

const values = Array.from({ length: 120 }, (_, index) => ({
  areaCode: String(10000 + index),
  areaName: `${index < 60 ? '北海道' : '青森県'} 自治体${index}`,
  prefectureCode: index < 60 ? '01000' : '02000',
  value: 1200 - index,
  rank: index + 1,
}));

const prefectures = [
  { prefCode: '01000', prefName: '北海道' },
  { prefCode: '02000', prefName: '青森県' },
];

const fetchMock = vi.fn<typeof fetch>();

function renderExplorer() {
  return render(
    <MunicipalityRankingExplorer
      rankingKey="population"
      yearCode="2020"
      unit="人"
      precision={0}
      total={values.length}
      initialCount={50}
      prefectures={prefectures}
      prefecturePageCodes={['02000']}
    >
      <table data-testid="server-top">
        <tbody>
          <tr>
            <td>サーバーの上位の表</td>
          </tr>
        </tbody>
      </table>
    </MunicipalityRankingExplorer>
  );
}

// 全行の表は dynamic import で遅れて出る
async function dataRows() {
  return within(await screen.findByRole('table', { name: '市区町村の順位' }))
    .getAllByRole('row')
    .slice(1);
}

beforeEach(() => {
  fetchMock.mockReset();
  fetchMock.mockImplementation(async () => Response.json({ rankingKey: 'population', yearCode: '2020', values }));
  vi.stubGlobal('fetch', fetchMock);
  trackUiInteraction.mockReset();
  window.history.replaceState(null, '');
  vi.spyOn(window.history, 'pushState');
  vi.spyOn(window.history, 'replaceState');
});

afterEach(() => {
  vi.restoreAllMocks();
});

describe('MunicipalityRankingExplorer: 見ていた県を引き継ぐ', () => {
  afterEach(() => {
    document.cookie = 'preferred-prefecture=;max-age=0;path=/';
  });

  it('県のページで見ていた県があれば、URL を変えずに県内ランキングへの入口を出す', async () => {
    document.cookie = 'preferred-prefecture=02000;path=/';
    renderExplorer();
    expect((await screen.findByRole('link', { name: '青森県の県内順位と地図を見る →' })).getAttribute('href')).toBe(
      '/municipalities/ranking/population/02000'
    );
    expect(window.history.replaceState).not.toHaveBeenCalled();
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it('県内ランキングのページが無いときは、この表をその県に 1 回で絞れる (勝手には絞らない)', async () => {
    document.cookie = 'preferred-prefecture=01000;path=/';
    renderExplorer();
    expect(screen.queryByRole('link', { name: /の県内順位と地図を見る/ })).toBeNull();
    expect(fetchMock).not.toHaveBeenCalled();
    fireEvent.click(screen.getByRole('button', { name: '北海道だけを表示' }));
    const rows = await dataRows();
    expect(rows.length).toBeGreaterThan(0);
    expect(rows.every((row) => row.textContent?.includes('北海道'))).toBe(true);
    expect(screen.getByText('60件')).toBeTruthy();
    expect(window.history.pushState).not.toHaveBeenCalled();
  });

  it('覚えていないときは何も足さない', () => {
    renderExplorer();
    expect(screen.queryByRole('link', { name: /の県内順位と地図を見る/ })).toBeNull();
    expect(screen.queryByRole('button', { name: /だけを表示$/ })).toBeNull();
  });
});

describe('MunicipalityRankingExplorer', () => {
  it('初期表示ではサーバーの上位の表だけを見せ、全行の JSON を読まない', () => {
    renderExplorer();
    expect(screen.getByTestId('server-top')).toBeInTheDocument();
    expect(screen.getByRole('status')).toHaveTextContent(/^全120市区町村$/);
    expect(screen.getByRole('button', { name: 'すべての自治体を表示（120件）' })).toBeInTheDocument();
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it('自治体名を入れたときに初めて 1 指標 1 URL の JSON を読み、合う行だけを出す', async () => {
    renderExplorer();
    const input = screen.getByRole('searchbox');
    fireEvent.change(input, { target: { value: '自治体11' } });
    await waitFor(() => expect(screen.getByRole('status')).toHaveTextContent(/^11件$/));
    expect(fetchMock).toHaveBeenCalledTimes(1);
    expect(fetchMock).toHaveBeenCalledWith('/api/municipalities/ranking/population');
    expect(screen.queryByTestId('server-top')).not.toBeInTheDocument();
    // 自治体11 と 自治体110〜119 (北海道 11 位以外は青森県)
    expect((await dataRows()).map((row) => row.textContent)).toEqual([
      expect.stringContaining('12位'),
      ...Array.from({ length: 10 }, (_, i) => expect.stringContaining(`${111 + i}位`)),
    ]);
    // 市区町村のページへのリンクにクエリを付けない
    for (const link of screen.getAllByRole('link')) {
      expect(link.getAttribute('href')).not.toContain('?');
    }

    // 条件を変えても読み直さない
    fireEvent.change(input, { target: { value: '自治体119' } });
    await waitFor(() => expect(screen.getByRole('status')).toHaveTextContent(/^1件$/));
    expect(fetchMock).toHaveBeenCalledTimes(1);
    expect(window.history.pushState).not.toHaveBeenCalled();
    // 履歴への書き込みは URL を渡さない
    for (const call of vi.mocked(window.history.replaceState).mock.calls) expect(call).toHaveLength(2);
    expect(window.location.search).toBe('');
    // 1 文字ごとではなく、打ち始めの 1 回だけ数える
    expect(trackUiInteraction).toHaveBeenCalledTimes(1);
    expect(trackUiInteraction).toHaveBeenCalledWith({ action: 'filter', target: 'table' });
  });

  it('「すべての自治体を表示」で 51 位以下まで読み、条件の解除で上位の表へ戻す', async () => {
    renderExplorer();
    fireEvent.click(screen.getByRole('button', { name: 'すべての自治体を表示（120件）' }));
    await waitFor(() => expect(screen.getByRole('status')).toHaveTextContent(/^120件$/));
    expect(fetchMock).toHaveBeenCalledTimes(1);
    // 1 ページは 50 行
    expect(await dataRows()).toHaveLength(50);
    expect(window.location.search).toBe('');

    fireEvent.click(screen.getByRole('button', { name: '上位だけを表示' }));
    expect(screen.getByTestId('server-top')).toBeInTheDocument();
  });

  it('都道府県を選ぶとその県の自治体だけを出す', async () => {
    renderExplorer();
    // Base UI の Select は pointer の一連の操作で選ぶので、fireEvent.click ではなく user-event で操作する
    const user = userEvent.setup();
    await user.click(screen.getByRole('combobox', { name: '都道府県で絞り込む' }));
    await user.click(await screen.findByRole('option', { name: '青森県' }, { timeout: 10000 }));
    await waitFor(() => expect(screen.getByRole('status')).toHaveTextContent(/^60件$/));
    expect(fetchMock).toHaveBeenCalledTimes(1);
    expect((await dataRows())[0]).toHaveTextContent('61位');
    expect(trackUiInteraction).toHaveBeenCalledWith({ action: 'filter', target: 'table', areaCode: '02000' });
    // 県内ランキングのページがある県だけ、そのページへ案内する
    expect(screen.getByRole('link', { name: /青森県の県内順位と地図を見る/ })).toHaveAttribute(
      'href',
      '/municipalities/ranking/population/02000'
    );
    expect(window.history.pushState).not.toHaveBeenCalled();
    expect(window.location.search).toBe('');
  }, 20000);

  it('種別を選ぶと、同じ種別の中の順位を主に出し、全国順位を添える。戻ったときも同じ種別に戻す', async () => {
    // 市と町を交互に並べる。全国 2 位と 4 位は町の 1 位と 2 位
    const mixed = values.map((value, index) => ({ ...value, areaName: `北海道 自治体${index}${index % 2 ? '町' : '市'}` }));
    fetchMock.mockImplementation(async () => Response.json({ rankingKey: 'population', yearCode: '2020', values: mixed }));
    const first = renderExplorer();
    const user = userEvent.setup();
    await user.click(screen.getByRole('combobox', { name: '市・区・町・村で絞り込む' }));
    await user.click(await screen.findByRole('option', { name: '町だけ' }, { timeout: 10000 }));
    await waitFor(() => expect(screen.getByRole('status')).toHaveTextContent(/^60件$/));
    const rows = await dataRows();
    expect(rows[0]).toHaveTextContent('1位 全国2位');
    expect(rows[1]).toHaveTextContent('2位 全国4位');
    expect(screen.getByRole('columnheader', { name: '町の中の順位' })).toBeInTheDocument();
    expect(trackUiInteraction).toHaveBeenCalledWith({ action: 'filter', target: 'table' });
    expect(window.location.search).toBe('');
    first.unmount();

    renderExplorer();
    await waitFor(() => expect(screen.getByRole('status')).toHaveTextContent(/^60件$/));
    expect((await dataRows())[0]).toHaveTextContent('1位 全国2位');
    fireEvent.click(screen.getByRole('button', { name: '条件を解除' }));
    expect(screen.getByTestId('server-top')).toBeInTheDocument();
  }, 20000);

  it('絞り込み中に読めなかったときは全国上位を出さず、エラーと再読み込みだけを出す', async () => {
    fetchMock.mockImplementationOnce(async () => new Response('', { status: 503 }));
    renderExplorer();
    fireEvent.change(screen.getByRole('searchbox'), { target: { value: '自治体11' } });
    await waitFor(() =>
      expect(screen.getByRole('status')).toHaveTextContent('一覧を読み込めませんでした')
    );
    expect(screen.queryByTestId('server-top')).not.toBeInTheDocument();
    expect(screen.queryByRole('table', { name: '市区町村の順位' })).not.toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: '再読み込み' }));
    await waitFor(() => expect(screen.getByRole('status')).toHaveTextContent(/^11件$/));
    expect(fetchMock).toHaveBeenCalledTimes(2);
    expect(screen.queryByRole('button', { name: '再読み込み' })).not.toBeInTheDocument();
  });

  it('「すべて表示」で読めなかったときは上位の表を残してエラーと再読み込みを出し、再読み込みで直る', async () => {
    fetchMock.mockImplementationOnce(async () => new Response('', { status: 503 }));
    renderExplorer();
    fireEvent.click(screen.getByRole('button', { name: 'すべての自治体を表示（120件）' }));
    await waitFor(() =>
      expect(screen.getByRole('status')).toHaveTextContent('一覧を読み込めませんでした')
    );
    expect(screen.getByTestId('server-top')).toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: '再読み込み' }));
    await waitFor(() => expect(screen.getByRole('status')).toHaveTextContent(/^120件$/));
    expect(fetchMock).toHaveBeenCalledTimes(2);
    expect(screen.queryByTestId('server-top')).not.toBeInTheDocument();
  });

  it('JSON の年がページの年と違うときは行を使わず、読めなかったときと同じ表示にする', async () => {
    fetchMock.mockImplementationOnce(async () =>
      Response.json({ rankingKey: 'population', yearCode: '2021', values: values.slice(0, 3) })
    );
    renderExplorer();
    fireEvent.change(screen.getByRole('searchbox'), { target: { value: '自治体1' } });
    await waitFor(() =>
      expect(screen.getByRole('status')).toHaveTextContent('一覧を読み込めませんでした')
    );
    expect(screen.queryByTestId('server-top')).not.toBeInTheDocument();
    expect(screen.queryByRole('table', { name: '市区町村の順位' })).not.toBeInTheDocument();
    expect(screen.getByRole('button', { name: '再読み込み' })).toBeInTheDocument();
  });

  it('公開していない県を選んでも、県内ランキングのページへは案内しない', async () => {
    window.history.replaceState(
      { municipalityExplorer: { rankingKey: 'population', prefectureCode: '01000' } },
      ''
    );
    renderExplorer();
    await waitFor(() => expect(screen.getByRole('status')).toHaveTextContent(/^60件$/));
    expect(screen.queryByRole('link', { name: /県内順位と地図を見る/ })).not.toBeInTheDocument();
  });

  it('市区町村のページから戻ると、条件・ページ・縦の位置を戻し、Next.js の履歴の値を消さない', async () => {
    const scrollTo = vi.spyOn(window, 'scrollTo').mockImplementation(() => {});
    vi.stubGlobal(
      'ResizeObserver',
      class {
        constructor(private callback: () => void) {}
        observe() {
          this.timer = setInterval(this.callback, 5);
        }
        timer?: ReturnType<typeof setInterval>;
        unobserve() {}
        disconnect() {
          clearInterval(this.timer);
        }
      }
    );
    window.history.replaceState({ __NA: true, tree: 'next' }, '');
    const first = renderExplorer();
    fireEvent.click(screen.getByRole('button', { name: 'すべての自治体を表示（120件）' }));
    expect(trackUiInteraction).toHaveBeenCalledWith({ action: 'expand', target: 'table' });
    await dataRows();
    fireEvent.click(screen.getByRole('button', { name: /次のページに移動/ }));
    await waitFor(async () => expect((await dataRows())[0]).toHaveTextContent('51位'));
    vi.stubGlobal('scrollY', 900);
    const link = screen.getAllByRole('link')[0];
    link.addEventListener('click', (event) => event.preventDefault());
    fireEvent.click(link);
    expect(window.history.state).toMatchObject({ __NA: true, tree: 'next' });
    first.unmount();

    scrollTo.mockClear();
    trackUiInteraction.mockClear();
    renderExplorer();
    await waitFor(() => expect(screen.getByRole('status')).toHaveTextContent(/^120件$/));
    expect((await dataRows())[0]).toHaveTextContent('51位');
    await waitFor(() => expect(scrollTo).toHaveBeenCalledWith({ top: 900, behavior: 'instant' }));
    // 復元は利用者の操作ではないので数えない
    expect(trackUiInteraction).not.toHaveBeenCalled();

    // 復元した後、条件を触らずに別の行へ進んでも、前回ではなく今の位置を覚える
    vi.stubGlobal('scrollY', 1500);
    const next = screen.getAllByRole('link')[5];
    next.addEventListener('click', (event) => event.preventDefault());
    fireEvent.click(next);
    expect(window.history.state).toMatchObject({ municipalityExplorer: { pageIndex: 1, showAll: true, scrollY: 1500 } });
  });

  it('表のページ送りは 1 回の操作につき 1 件だけ数える。絞り込みで 1 ページ目へ戻る動きは数えない', async () => {
    renderExplorer();
    fireEvent.click(screen.getByRole('button', { name: 'すべての自治体を表示（120件）' }));
    await dataRows();
    trackUiInteraction.mockClear();

    const user = userEvent.setup();
    await user.click(screen.getByRole('button', { name: /次のページに移動/ }));
    expect(trackUiInteraction.mock.calls).toEqual([[{ action: 'page_change', target: 'table' }]]);

    // 押せないボタンと絞り込みは、ページ送りとして数えない
    trackUiInteraction.mockClear();
    fireEvent.change(screen.getByRole('searchbox'), { target: { value: '自治体11' } });
    await waitFor(() => expect(screen.getByRole('status')).toHaveTextContent(/^11件$/));
    expect(trackUiInteraction.mock.calls).toEqual([[{ action: 'filter', target: 'table' }]]);
  });

  it('押すと消えるボタンを使っても、フォーカスは件数の行に残る (本文の先頭へ戻らない)', async () => {
    renderExplorer();
    const user = userEvent.setup();
    screen.getByRole('button', { name: 'すべての自治体を表示（120件）' }).focus();
    await user.keyboard('{Enter}');
    expect(document.activeElement).toBe(screen.getByRole('status'));
    await dataRows();
    screen.getByRole('button', { name: '上位だけを表示' }).focus();
    await user.keyboard('{Enter}');
    expect(document.activeElement).toBe(screen.getByRole('status'));
  });

  it('別の指標の条件や、形の違う履歴の値は使わない', () => {
    window.history.replaceState({ municipalityExplorer: { rankingKey: 'other', query: '自治体1' } }, '');
    renderExplorer();
    expect(screen.getByRole('searchbox')).toHaveValue('');
    expect(screen.getByTestId('server-top')).toBeInTheDocument();
    expect(fetchMock).not.toHaveBeenCalled();
  });
});
