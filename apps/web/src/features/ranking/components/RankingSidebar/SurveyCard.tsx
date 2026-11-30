import { hrefFor } from "@stats47/data-configs/content/href";
import { ChevronDown, FileText } from "lucide-react";

import { RailRowKindIcon } from "@/components/rail";
import { RailCard, RailNavRow, railNavRowClassName } from "@/components/surface";

import { navSurfaceProps } from "@/lib/analytics/events";

interface Survey {
  id: string;
  name: string;
}

interface RelatedItem {
  rankingKey: string;
  title: string;
  /** 「1位 東京都 1,424万人」。値の無いランキングは null */
  top1?: string | null;
}

interface SurveyCardProps {
  /** この統計の出典調査 (item.json 焼き込みの originalSurveys、通常 1-2 件) */
  surveys: Survey[];
  /** 同じ調査の関連ランキング (自分自身を除く上位 5 件) */
  relatedItems?: RelatedItem[];
  /** 表示面ごとの見出しと GA4 nav_surface。 */
  title?: string;
  surface?: "ranking_survey" | "category_survey";
}

/** カテゴリの出典調査は 20 件近くになるので、上位だけを見せて残りは「すべて見る」で開く */
const CATEGORY_SURVEY_VISIBLE_LIMIT = 5;

/** 行の並び。カードの本文余白 (16px) の中に区切り線で並べる (行の横余白は外し、-mx-* で打ち消さない) */
const ROW_LIST_CLASS = "flex flex-col divide-y divide-border";

/** 同じ調査のランキングの行。クリックは共通の監視が surface=ranking_same_survey・label=rankingKey で数える */
function SameSurveyRankingList({ surveyName, items }: { surveyName: string; items: RelatedItem[] }) {
  return (
    <nav
      aria-label={`${surveyName}のほかのランキング`}
      className={`mt-1 ${ROW_LIST_CLASS}`}
      {...navSurfaceProps("ranking_same_survey")}
    >
      {items.map((item) => (
        <RailNavRow
          key={item.rankingKey}
          href={hrefFor("ranking", { rankingKey: item.rankingKey })}
          data-nav-label={item.rankingKey}
          leading={<RailRowKindIcon kind="ranking" />}
          detail={item.top1 ?? undefined}
        >
          {item.title}
        </RailNavRow>
      ))}
    </nav>
  );
}

/**
 * 「同じ調査のランキング」カード (ランキング詳細の右レール。PC だけ)。
 *
 * 2026-11-30 オーナー決定 (RANKING-RAIL-CIRCULATION-01): ランキングからランキングへの遷移がサイト内で最大
 * (GA4 W47 3,868 PV) なので、右レールの最後・追従する広告の上に置く。調査のカード (SurveyCard) の中にあった
 * 同じ一覧を、広い画面ではこちらへ移した (狭い幅は SurveyCard の中に残る)。右レールが本文の横にあるときだけ出す。
 */
export function SameSurveyRankings({
  surveyName,
  items,
}: {
  surveyName?: string;
  items: RelatedItem[];
}) {
  if (!surveyName || items.length === 0) return null;
  return (
    <div className="hidden rail:contents">
      <RailCard title="同じ調査のランキング" icon={<FileText />}>
        <p className="text-xs text-muted-foreground">{surveyName}のほかのランキング</p>
        <SameSurveyRankingList surveyName={surveyName} items={items} />
      </RailCard>
    </div>
  );
}

/**
 * 「この統計の出典調査」カード (ランキング詳細・カテゴリの右レール)。
 *
 * 旧実装は全調査リスト (~41 件) を「調査から探す」として表示しており、無関係な調査名が
 * 並んでいた。現在は builder が config から決定的導出した出典調査 (1-2 件) と、
 * 同調査の関連ランキングだけを出す。未解決 (surveys 空) はカード自体を出さない。
 * 正典: .claude/rules/survey-linkage-standards.md
 *
 * 行は RailLinksCard の list 行と同じ RailNavRow (区切り線 + 右端の矢印)。「すべて見る」の行にも
 * 同じ大きさの矢印 (開くと下向き) を付ける。クリックは共通のクリック監視 (NavClickTracker) が
 * data-nav-surface / data-nav-label で数える (ラベルは調査 ID。部品の onClick を持たないので
 * Server Component のまま描ける。2026-10-28 3 巡目)。
 */
export function SurveyCard({
  surveys,
  relatedItems = [],
  title = "この統計の出典調査",
  surface = "ranking_survey",
}: SurveyCardProps) {
  if (surveys.length === 0) return null;

  const visibleLimit =
    surface === "category_survey" ? CATEGORY_SURVEY_VISIBLE_LIMIT : surveys.length;
  const visible = surveys.slice(0, visibleLimit);
  const hidden = surveys.slice(visibleLimit);
  const surveyRow = (survey: Survey) => (
    <RailNavRow
      key={survey.id}
      href={hrefFor("survey", { surveyKey: survey.id })}
      data-nav-label={survey.id}
      leading={<RailRowKindIcon kind="survey" />}
    >
      {survey.name}
    </RailNavRow>
  );

  return (
    <RailCard title={title} icon={<FileText />}>
      <nav aria-label={title} className={ROW_LIST_CLASS} {...navSurfaceProps(surface)}>
        {visible.map(surveyRow)}
      </nav>
      {hidden.length > 0 && (
        <details className="group/more border-t border-border">
          <summary
            className={railNavRowClassName({
              className:
                "cursor-pointer list-none font-medium text-primary [&::-webkit-details-marker]:hidden",
            })}
          >
            <span className="min-w-0 flex-1 truncate">
              すべて見る（残り {hidden.length} 件）
            </span>
            <ChevronDown
              aria-hidden="true"
              className="h-3.5 w-3.5 shrink-0 text-muted-foreground transition-transform group-open/more:rotate-180"
            />
          </summary>
          <nav
            aria-label={`${title}（残り）`}
            className={`${ROW_LIST_CLASS} border-t border-border`}
            {...navSurfaceProps(surface)}
          >
            {hidden.map(surveyRow)}
          </nav>
        </details>
      )}
      {relatedItems.length > 0 && (
        // 広い画面 (右レールが本文の横) では、同じ並びを右レールの下の SameSurveyRankings が持つ (追従する広告の上。
        // 同じ意味の UI を 1 画面に 2 つ出さない)。狭い幅は右レールが本文の下に積まれるので、従来どおりここに出す
        <div className="rail:hidden">
          {/* 調査が 2 つ並ぶと、どちらの調査のランキングか分からなかった (2026-11-26 オーナー指摘)。
              一覧は主の出典 (先頭の調査) のランキングなので、その名前を小見出しに入れる */}
          <p className="mt-3 border-t border-border pt-3 text-xs text-muted-foreground">
            {surveys[0].name}のほかのランキング
          </p>
          <SameSurveyRankingList surveyName={surveys[0].name} items={relatedItems} />
        </div>
      )}
    </RailCard>
  );
}
