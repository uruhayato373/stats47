import { normalizeUnitsInText } from '@stats47/data-configs/unit';
import { Sparkles } from 'lucide-react';

import { ContentDisclosure, FaqSection } from '@/components/content';

import type { AreaThemeCommentary } from '@stats47/ranking';

interface AreaThemeCommentarySectionProps {
  areaName: string;
  themeTitle: string;
  content: AreaThemeCommentary;
  /** false のとき FAQ を出さない (テーマのページは順位の Q&A とまとめた 1 つの FAQ を自分で出す。2026-12-12) */
  showFaq?: boolean;
}

/**
 * 都道府県×テーマのページの解説 (AREA-THEME-COMMENTARY-01)。市区町村ランキングの解説
 * (MunicipalityRankingCommentary) と同じ開閉カードと FAQ で見せる。FAQPage の構造化データは、
 * ページの順位の Q&A とまとめて ThemePageLayout が 1 つだけ出す (同じページに FAQPage を 2 つ置かない)。
 * 数字の直後の全角の単位は表と同じ半角へ表示時にそろえる (配信した文は書き換えない)。
 */
export function AreaThemeCommentarySection({ areaName, themeTitle, content, showFaq = true }: AreaThemeCommentarySectionProps) {
  return (
    <div className="mt-8 space-y-4">
      <ContentDisclosure
        title={`${areaName}の${themeTitle}の解説`}
        leading={<Sparkles className="h-4 w-4 text-primary" aria-hidden="true" />}
        meta={<span className="text-xs font-normal text-muted-foreground">AI生成</span>}
        contentClassName="space-y-2"
      >
        <p>{normalizeUnitsInText(content.summary)}</p>
      </ContentDisclosure>
      {showFaq && <FaqSection title="よくある質問" items={content.faq} />}
    </div>
  );
}
