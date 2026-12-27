'use client';

import { useEffect, useRef, useState, type ReactNode } from 'react';

import { Button } from '@stats47/components/atoms/ui/button';
import { Input } from '@stats47/components/atoms/ui/input';
import { hrefFor } from '@stats47/data-configs/content/href';

import Link from '@/components/atoms/SiteLink';

import { PrefectureSelect, ThemePrefectureProvider, useThemePrefecture } from '@/features/theme-dashboard';
import { useRememberedPrefectureCode } from '@/features/theme-dashboard/region-memory';

import { trackNavClick } from '@/lib/analytics/events';

function openLesson(hash: string) {
  if (!/^#lesson-\d+$/.test(hash)) return;
  const lesson = document.getElementById(hash.slice(1));
  const disclosure = lesson?.closest('details');
  if (!disclosure) return;
  disclosure.open = true;
  const summary = disclosure.querySelector('summary');
  summary?.focus({ preventScroll: true });
  summary?.scrollIntoView?.({ block: 'start' });
}

/** 本文はサーバーで描画。閉じた本文内のアンカーはJSなしでもブラウザ標準の展開対象。 */
export function GuideReader({ children }: { children: ReactNode }) {
  const root = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const controller = new AbortController();
    const { signal } = controller;
    const followHash = () => openLesson(window.location.hash);
    followHash();
    window.addEventListener('hashchange', followHash, { signal });
    // 講の見出しだけで共有URLを更新する。解答や用語の開閉は対象外。
    root.current?.querySelectorAll('[id^="lesson-"]').forEach((lesson) => {
      const details = lesson.closest('details');
      if (!details) return;
      details.querySelector('summary')?.addEventListener('click', () => {
        if (details.open) return;
        const href = `#${lesson.id}`;
        window.history.replaceState(null, '', href);
        trackNavClick({ surface: 'theme_section', label: `finance-${lesson.id}`, href });
      }, { signal });
    });
    return () => controller.abort();
  }, []);

  return (
    <ThemePrefectureProvider>
      <div ref={root} className="contents">{children}</div>
    </ThemePrefectureProvider>
  );
}

export function GuideLessonLink({ lesson, className, children }: { lesson: number; className: string; children: ReactNode }) {
  return (
    <a
      className={className}
      href={`#lesson-${lesson}`}
      onClick={(event) => {
        const href = event.currentTarget.hash;
        // 共有した講を閉じてからもう一度選ぶと、hashchange は発火しない。
        if (href !== window.location.hash || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
        event.preventDefault();
        openLesson(href);
      }}
    >
      {children}
    </a>
  );
}

export function GuideRegionPicker() {
  const { selectedPrefectureCode, selectedAreaName, setSelected } = useThemePrefecture();
  const remembered = useRememberedPrefectureCode();
  return (
    <div id="region" className="flex scroll-mt-20 flex-wrap items-center gap-x-4 gap-y-2 text-sm">
      <span className="font-medium">実習する地域</span>
      <PrefectureSelect />
      {selectedPrefectureCode && (
        <Link
          href={hrefFor('area-theme', { areaCode: selectedPrefectureCode, themeSlug: 'local-finance' })}
          className="text-primary underline underline-offset-4"
          data-nav-surface="theme_region"
        >
          {selectedAreaName}の決算を見る
        </Link>
      )}
      {!selectedPrefectureCode && remembered && (
        <Button variant="link" type="button" onClick={() => setSelected(remembered)}>
          前に見た県を使う
        </Button>
      )}
    </div>
  );
}

export function GuideRegionLink({ lesson }: { lesson: number }) {
  const { selectedAreaName, selectedPrefectureCode: areaCode } = useThemePrefecture();
  const [choosing, setChoosing] = useState(false);
  if (!areaCode) {
    // 実習から離れずに選ぶ。24講分の都道府県のリストを初期表示に積まない。
    if (choosing) return <PrefectureSelect />;
    return (
      <a
        className="text-primary underline underline-offset-4"
        href="#region"
        onClick={(event) => {
          event.preventDefault();
          setChoosing(true);
        }}
      >
        地域を選んで決算を確かめる
      </a>
    );
  }
  const params = { areaCode, themeSlug: 'local-finance' };
  const target = lesson === 7 ? '#allocation-tax-exercise' : '';
  return (
    <div className="flex flex-wrap gap-x-4 gap-y-2 text-primary underline underline-offset-4" data-nav-surface="theme_region">
      <Link href={hrefFor('area-theme', params) + target}>
        {selectedAreaName}の{lesson === 7 ? '交付税を比べる' : '決算を見る'}
      </Link>
      <Link href={hrefFor('area-theme-cities', params)}>{selectedAreaName}内の市区町村を比べる</Link>
    </div>
  );
}

interface Term {
  term: string;
  reading: string;
  definition: string;
  lesson: number;
}

export function GuideGlossary({ terms }: { terms: Term[] }) {
  const [query, setQuery] = useState('');
  const word = query.trim().normalize('NFKC');
  const matches = terms.filter(({ term, reading, definition }) => (term + reading + definition).normalize('NFKC').includes(word));
  return (
    <section className="min-w-0 scroll-mt-20 space-y-3" id="terms" aria-labelledby="terms-title">
      <h2 className="font-semibold" id="terms-title">地方財政の用語集</h2>
      <div className="flex items-center gap-3">
        <Input type="search" value={query} aria-label="用語と説明を検索" placeholder="漢字・読み・説明で検索" onChange={(e) => setQuery(e.target.value)} />
        <span className="shrink-0 text-sm tabular-nums" role="status">{matches.length} / {terms.length}語</span>
      </div>
      {matches.length === 0 && <p className="text-sm">一致する用語がありません。短い言葉で検索してください。</p>}
      <dl className="divide-y divide-border text-sm">
        {matches.map(({ term, reading, definition, lesson }) => (
          <div key={term} className="grid gap-1 py-3 @md/shell:grid-cols-[1fr_3fr] @md/shell:gap-4">
            <dt className="font-medium">{term}<span className="block text-xs font-normal text-muted-foreground">{reading}</span></dt>
            <dd className="leading-relaxed">
              {definition}
              <GuideLessonLink className="ml-2 inline-block text-primary underline underline-offset-4" lesson={lesson}>第{lesson}講</GuideLessonLink>
            </dd>
          </div>
        ))}
      </dl>
      <a href="#contents" className="text-sm text-primary underline underline-offset-4">目次へ戻る</a>
    </section>
  );
}
