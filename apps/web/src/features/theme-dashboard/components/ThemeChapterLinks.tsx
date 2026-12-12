'use client';

import { useEffect, useState } from 'react';

import { cn } from '@stats47/components';

import Link from '@/components/atoms/SiteLink';

import { trackNavClick } from '@/lib/analytics/events';

/** Chapter anchors use the same event contract in the rail and the narrow navigation. */
export function ThemeChapterLinks({
  links,
  themeKey,
  className,
}: {
  links: Array<{ href: string; label: string }>;
  themeKey: string;
  className?: string;
}) {
  // 地域で出す指標を絞ると、描かれない章がある (全国のページで公式の全国の値が無い章など。2026-11-01)。
  // 描かれた章への導線だけを残す (飛び先の無いリンクを置かない)
  const [shown, setShown] = useState(links);
  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- 描画後の DOM に章があるかで決める
    setShown(links.filter((link) => document.getElementById(link.href.slice(1)) !== null));
  }, [links]);

  // いま読んでいる章 = 画面の上から 3 割の線を越えた最後の章 (2026-12-12)
  const [current, setCurrent] = useState<string | null>(null);
  useEffect(() => {
    const ids = shown.map((link) => link.href.slice(1));
    const update = () => {
      const line = window.innerHeight * 0.3;
      let found: string | null = null;
      for (const id of ids) {
        const el = document.getElementById(id);
        if (el && el.getBoundingClientRect().top <= line) found = id;
      }
      setCurrent(found);
    };
    update();
    window.addEventListener('scroll', update, { passive: true });
    return () => window.removeEventListener('scroll', update);
  }, [shown]);

  // 狭い幅では章の帯が横にスクロールするので、いまの章のリンクを帯の中で見える位置へ寄せる (縦のスクロールは動かさない)
  useEffect(() => {
    if (!current) return;
    const link = document.querySelector<HTMLElement>(`a[data-chapter-link="${current}"]`);
    const row = link?.closest<HTMLElement>('.overflow-x-auto');
    if (!link || !row) return;
    const left = link.offsetLeft - row.clientWidth / 2 + link.offsetWidth / 2;
    row.scrollTo({ left: Math.max(0, left), behavior: 'smooth' });
  }, [current]);
  return (
    <>
      {shown.map((link) => (
        <Link
          key={link.href}
          href={link.href}
          className={cn(className, current === link.href.slice(1) && 'border-border bg-background font-semibold text-foreground')}
          data-chapter-link={link.href.slice(1)}
          aria-current={current === link.href.slice(1) ? 'location' : undefined}
          data-active={current === link.href.slice(1) ? '' : undefined}
          onClick={() =>
            trackNavClick({
              surface: 'theme_section',
              label: `${themeKey}:${link.href.slice(1)}`,
              href: link.href,
            })
          }
        >
          {link.label}
        </Link>
      ))}
    </>
  );
}
