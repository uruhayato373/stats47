import { BookOpen } from 'lucide-react';

import Link from '@/components/atoms/SiteLink';

import { financeGuideHref } from '@/config/local-finance-guide';

// 講義の本文をランキング・ブログの配信に載せない。読んでいる指標に対応した講に直接着地する。
const lessons = [
  { id: 7, label: '地方交付税の総額・1人当たり・歳入比を比べる', keys: [
    'local-allocation-tax-prefecture', 'local-allocation-tax-ratio-pref-finance',
    'local-allocation-tax-total-per-capita-ratio', 'allocation-tax-area',
  ] },
  { id: 9, label: '財政力指数と普通交付税の関係を読む', keys: [
    'fiscal-strength-index-prefecture', 'fiscal-health-50years-trend',
  ] },
  { id: 15, label: '黒字でも財政に余裕がないのはなぜ？', keys: [
    'current-balance-ratio', 'fiscal-strength-vs-current-balance-municipal',
  ] },
  { id: 18, label: '借金の返済と将来の負担を読み分ける', keys: [
    'real-public-debt-service-ratio', 'future-burden-ratio',
  ] },
  { id: 22, label: '自分のまちと比較する相手を選ぶ', keys: [
    'nagano-municipal-finance', 'ishikawa-municipal-finance',
  ] },
  { id: 24, label: '実習で決算カードを読み解く', keys: ['settlement-card-five-numbers-municipal'] },
];

type Props = { pref?: string | null } & (
  | { from: 'theme'; contentKey?: never }
  | { from: 'ranking' | 'blog'; contentKey: string }
);

export function FinanceGuideLink({ from, contentKey, pref }: Props) {
  if (from === 'theme') {
    const guide = financeGuideHref(undefined, pref);
    const linkClass = 'inline-flex min-h-11 items-center text-primary underline underline-offset-4';
    return (
      <nav
        aria-label="地方財政講座"
        className="flex flex-wrap items-center gap-x-5 text-sm py-1!"
        data-nav-surface="theme_section"
      >
        <span className="inline-flex items-center gap-2 font-semibold">
          <BookOpen className="size-4" aria-hidden />地方財政講座
        </span>
        <Link className={linkClass} href={guide + '#questions'}>疑問から探す</Link>
        <Link className={linkClass} href={guide}>全24講を順番に学ぶ</Link>
        <Link className={linkClass} href={guide + '#region'}>地元の決算で実習する</Link>
      </nav>
    );
  }
  const lesson = lessons.find(({ keys }) => keys.includes(contentKey));
  if (!lesson) return null;
  return (
    <Link
      href={financeGuideHref(lesson.id, pref)}
      data-nav-surface={from === 'ranking' ? 'ranking_theme' : 'blog_body'}
      data-nav-label={`finance-lesson-${lesson.id}`}
      className="flex min-h-11 items-center gap-2 text-sm font-medium text-primary underline-offset-4 hover:underline"
    >
      <BookOpen className="size-4 shrink-0" aria-hidden />
      <span>地方財政講座　第{lesson.id}講　{lesson.label}</span>
    </Link>
  );
}
