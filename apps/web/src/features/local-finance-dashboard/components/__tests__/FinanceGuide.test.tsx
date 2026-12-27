import { fireEvent, render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { renderToStaticMarkup } from 'react-dom/server';
import { afterEach, describe, expect, it, vi } from 'vitest';

import { FinanceGuideLink } from '@/components/navigation/FinanceGuideLink';

import { FINANCE_GUIDE_PATH } from '@/config/local-finance-guide';

import guide from '../../../../../../../data/themes/local-finance-guide.json';
import lessons from '../../../../../../../data/themes/local-finance-lessons.json';
import { GuideGlossary } from '../GuideControls';

import LocalFinanceGuidePage, { metadata } from '@/app/themes/local-finance/guide/page';

vi.mock('next/navigation', () => ({
  useRouter: () => ({ prefetch: vi.fn() }),
}));

afterEach(() => {
  history.replaceState(null, '', '/');
  document.cookie = 'preferred-prefecture=; path=/; max-age=0';
});

describe('地方財政講座', () => {
  it('講番号は共有リンクと一致し、表・用語・質問から同じ講の出典を引ける', () => {
    const ids = lessons.map(({ id }) => id);
    expect(ids).toEqual(Array.from({ length: 24 }, (_, index) => index + 1));
    expect(new Set(lessons.map(({ chapter }) => chapter)).size).toBe(8);
    expect(guide.visuals.map(({ lesson }) => lesson).sort((a, b) => a - b)).toEqual(ids);
    for (const { headers, rows } of guide.visuals) {
      for (const row of rows) expect(row).toHaveLength(headers.length);
    }
    expect(new Set(guide.terms.map(({ term }) => term)).size).toBe(guide.terms.length);
    expect(new Set(guide.questions.map(({ question }) => question)).size).toBeGreaterThanOrEqual(15);
    for (const { lesson } of [...guide.terms, ...guide.questions]) {
      expect(lessons[lesson - 1].sources.length).toBeGreaterThan(0);
    }
  });

  it('共有した県や開いた講にかかわらず正規URLは1つで、初期HTMLから全講の表・設問・解答・原典をたどれる', () => {
    expect(metadata.alternates?.canonical).toBe(FINANCE_GUIDE_PATH);
    const page = new DOMParser().parseFromString(renderToStaticMarkup(<LocalFinanceGuidePage />), 'text/html');
    expect(page.querySelectorAll('h1')).toHaveLength(1);
    const metrics = page.querySelector('nav[aria-label="集計単位別の指標索引"]')!;
    expect(metrics.querySelector('a[href="/themes/local-finance#theme-metrics"]')).not.toBeNull();
    expect(metrics.querySelector('a[href="/municipalities/themes/local-finance"]')).not.toBeNull();
    expect(page.querySelectorAll('[id^="lesson-"]')).toHaveLength(24);
    for (let n = 1; n <= 24; n++) {
      const lesson = page.getElementById(`lesson-${n}`)!;
      expect(lesson.querySelector('table')).not.toBeNull();
      expect(lesson.textContent).toContain('解答と考え方');
      expect(lesson.querySelector('a[href^="https://"]')).not.toBeNull();
    }
    for (const link of page.querySelectorAll('a[href^="#"]')) {
      expect(page.getElementById(link.getAttribute('href')!.slice(1))).not.toBeNull();
    }
  });

  it('県付きの講へのリンクで該当講が開き、県の交付税の実習と市区町村の比較へ移れる', async () => {
    const user = userEvent.setup();
    history.replaceState(null, '', FINANCE_GUIDE_PATH + '?pref=01000#lesson-7');
    render(<LocalFinanceGuidePage />);
    const lesson = document.getElementById('lesson-7')!;
    expect(lesson.closest('details')).toHaveAttribute('open');
    expect(within(lesson).getByText('北海道の交付税を比べる')).toHaveAttribute('href', '/areas/01000/local-finance#allocation-tax-exercise');
    expect(within(lesson).getByText('北海道内の市区町村を比べる')).toHaveAttribute('href', '/areas/01000/local-finance/cities');
    fireEvent.click(lesson.closest('details')!.querySelector('summary')!);
    expect(lesson.closest('details')).not.toHaveAttribute('open');
    screen.getByText('交付税を比べる').focus();
    await user.keyboard('{Enter}');
    expect(lesson.closest('details')!.querySelector('summary')).toHaveFocus();
    expect(lesson.closest('details')).toHaveAttribute('open');
  });

  it('県コードが無効なら別の地域を当てはめない。講を選んだときは共有先を更新する', () => {
    history.replaceState(null, '', FINANCE_GUIDE_PATH + '?pref=99999');
    render(<LocalFinanceGuidePage />);
    const lesson = document.getElementById('lesson-15')!;
    fireEvent.click(lesson.closest('details')!.querySelector('summary')!);
    expect(location.hash).toBe('#lesson-15');
    const choose = within(lesson).getByText('地域を選んで決算を確かめる');
    expect(choose).toHaveAttribute('href', '#region');
    fireEvent.click(choose);
    expect(within(lesson).getByLabelText('都道府県を選択')).toBeInTheDocument();
    expect(location.hash).toBe('#lesson-15');
  });

  it('説明から用語を検索し、関連する講へ進める', () => {
    render(<GuideGlossary terms={[
      { term: '地方債', reading: 'ちほうさい', definition: '自治体が資金を借り入れること', lesson: 16 },
      { term: '財政調整基金', reading: 'ざいせいちょうせいききん', definition: '年度間の調整に使う積立金', lesson: 17 },
    ]} />);
    fireEvent.change(screen.getByRole('searchbox'), { target: { value: '積立金' } });
    expect(screen.getByText('第17講')).toHaveAttribute('href', '#lesson-17');
    expect(screen.queryByText('地方債')).not.toBeInTheDocument();
    fireEvent.change(screen.getByRole('searchbox'), { target: { value: 'ちほうさい' } });
    expect(screen.getByText('第16講')).toHaveAttribute('href', '#lesson-16');
  });

  it('全国テーマから知りたいこと・講座・地元の実習を選べる', () => {
    render(<FinanceGuideLink from="theme" />);
    expect(screen.getByRole('link', { name: '疑問から探す' })).toHaveAttribute('href', FINANCE_GUIDE_PATH + '#questions');
    expect(screen.getByRole('link', { name: '全24講を順番に学ぶ' })).toHaveAttribute('href', FINANCE_GUIDE_PATH);
    expect(screen.getByRole('link', { name: '地元の決算で実習する' })).toHaveAttribute('href', FINANCE_GUIDE_PATH + '#region');
  });

  it('交付税のランキング・記事から同じ講へつなぎ、関係のない記事には出さない', () => {
    const { rerender, container } = render(<FinanceGuideLink from="ranking" contentKey="local-allocation-tax-ratio-pref-finance" pref="32000" />);
    expect(screen.getByRole('link')).toHaveAttribute('href', FINANCE_GUIDE_PATH + '?pref=32000#lesson-7');
    rerender(<FinanceGuideLink from="blog" contentKey="allocation-tax-area" />);
    expect(screen.getByRole('link')).toHaveAttribute('href', FINANCE_GUIDE_PATH + '#lesson-7');
    rerender(<FinanceGuideLink from="blog" contentKey="unrelated" />);
    expect(container).toBeEmptyDOMElement();
  });
});
