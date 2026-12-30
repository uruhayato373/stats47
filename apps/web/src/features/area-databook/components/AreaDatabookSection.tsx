import { Fragment, type ReactNode } from "react";

import { formatUnitForDisplay } from "@stats47/data-configs/unit";
import { BookOpen } from "lucide-react";

import { PanelGrid } from "@/components/layout";
import { SectionHeader } from "@/components/section";
import { DashboardComponentRenderer } from "@/components/stat-charts/server";
import { resolveChartSourceLinks } from "@/components/stat-charts/utils/resolveChartSourceLinks";
import { getSurfaceCardClassName, ValueTable } from "@/components/surface";

import { AreaChartSection } from "@/features/area-profile";

import { getAreaDatabook, type AreaDatabookViewData } from "../server/get-area-databook";

import { FolktaleList } from "./FolktaleList";
import { GenderPairedKpiGrid } from "./GenderPairedKpiGrid";
import { PrefSymbolPanel } from "./PrefSymbolPanel";
import { RankedKpiGrid } from "./RankedKpiGrid";
import { KAKEI_TOP_ITEMS_SECTION_KEY, renderKakeiTopItems } from "./renderKakeiTopItems";
import { SpecialtyList } from "./SpecialtyList";

import type {
  DatabookBlock,
  DatabookSection as DatabookSectionType,
} from "@stats47/data-configs";

interface Props {
  areaCode: string;
  areaName: string;
  /** 出す節 (sectionKey) を並べる順で渡す。県のページと子ページで分ける (config/area-child-pages.ts) */
  sectionKeys: readonly string[];
  /** 節の並びの上に置く見出し。ページの題と同じになる子ページでは渡さない */
  title?: string;
  /** 特産品の解説を省略せずに出す */
  fullDescriptions?: boolean;
  /** 節の前に差し込むもの (節キー → 要素)。県のページの広告の段に使う。節が無い県では出ない */
  insertBefore?: Readonly<Record<string, ReactNode>>;
}

/** 上に見出し (title) があるページでは h3、節が最上段の見出しになる子ページでは h2 */
function SectionTitle({ id, as: Heading, children }: { id: string; as: "h2" | "h3"; children: ReactNode }) {
  return (
    <Heading id={id} className="text-base font-semibold text-foreground">
      {children}
    </Heading>
  );
}

/** editorial 依存ブロック (symbol/specialty/folktale) しか無く editorial が無いセクションは隠す。 */
function sectionHasContent(
  section: DatabookSectionType,
  data: AreaDatabookViewData,
): boolean {
  return section.blocks.some((block) => {
    switch (block.blockType) {
      case "symbol-card":
        return data.editorial !== null;
      case "specialty-list":
        return (data.editorial?.specialties.length ?? 0) > 0;
      case "folktale-list":
        return (data.editorial?.folktales?.length ?? 0) > 0;
      case "agri-top10":
        return (data.databook?.agriTop10.length ?? 0) > 0;
      default:
        return true; // ranked-kpi / gender-paired / chart は databook 前提で常に描画
    }
  });
}

function hasMultipleHalfWidthCharts(section: DatabookSectionType): boolean {
  return section.blocks.filter(
    (block) =>
      block.blockType === "chart" &&
      (block.chart.gridColumnSpan ?? 12) <= 6,
  ).length > 1;
}

function renderBlock(
  block: DatabookBlock,
  data: AreaDatabookViewData,
  areaCode: string,
  areaName: string,
  fullDescriptions: boolean,
) {
  switch (block.blockType) {
    case "ranked-kpi-grid":
      return (
        <RankedKpiGrid
          key={block.blockKey}
          metrics={block.metrics}
          databook={data.databook}
        />
      );
    case "gender-paired-kpi":
      return (
        <GenderPairedKpiGrid
          key={block.blockKey}
          pairs={block.pairs}
          databook={data.databook}
        />
      );
    case "specialty-list":
      return <SpecialtyList key={block.blockKey} editorial={data.editorial} full={fullDescriptions} />;
    case "symbol-card":
      return <PrefSymbolPanel key={block.blockKey} editorial={data.editorial} />;
    case "folktale-list":
      return <FolktaleList key={block.blockKey} editorial={data.editorial} />;
    case "agri-top10":
      if (!data.databook || data.databook.agriTop10.length === 0) return null;
      // 順位・品目・産出額を行ごとに読む表なので、共通の静的な表 (ValueTable) で描く (2026-11-03。旧: 2〜3 列の格子)
      return (
        <div key={block.blockKey} className={getSurfaceCardClassName({ className: "overflow-hidden p-0" })}>
          <ValueTable
            ariaLabel="農業産出額の上位品目"
            caption={
              data.databook.agriTop10Source && (
                <>
                  {data.databook.agriTop10Source.year}年・出典:{" "}
                  <a href={data.databook.agriTop10Source.url} target="_blank" rel="noopener noreferrer" className="hover:text-primary hover:underline">
                    {data.databook.agriTop10Source.name}
                  </a>
                </>
              )
            }
            columns={[
              { key: "rank", header: "順位" },
              { key: "name", header: "品目", rowHeader: true },
              { key: "value", header: "産出額" },
            ]}
            rows={data.databook.agriTop10.map((it, i) => ({
              key: it.name,
              cells: [
                i + 1,
                it.name,
                <>
                  {it.value.toLocaleString("ja-JP")}
                  <small> {formatUnitForDisplay(it.unit)}</small>
                </>,
              ],
            }))}
          />
        </div>
      );
    case "chart": {
      const chart = block.chart;
      return (
        <div key={chart.componentKey}>
          <DashboardComponentRenderer
            component={{
              id: chart.componentKey,
              componentType: chart.componentType,
              componentProps: JSON.stringify({
                ...chart.componentProps,
                sourceLinks: resolveChartSourceLinks({
                  rankingLink: chart.rankingLink,
                  rankingLinks: chart.componentProps.rankingLinks,
                  relatedRankingKeys: chart.relatedRankingKeys,
                }),
              }),
              title: chart.title,
              sortOrder: chart.sortOrder,
              gridColumnSpan: chart.gridColumnSpan ?? 12,
              gridColumnSpanTablet: null,
              gridColumnSpanSm: null,
              gridColumnSpanMobile: null,
              sourceName: chart.sourceName ?? null,
              sourceLink: chart.sourceLink ?? null,
              rankingLink: chart.rankingLink ?? null,
              dataSource: null,
            }}
            area={{ areaCode, areaName, areaType: "prefecture" }}
          />
        </div>
      );
    }
    default:
      return null;
  }
}

/**
 * 県データブックセクション (書籍「都道府県 Data Book」型の高密度ダッシュボード)。
 *
 * - 値+全国順位は R2 databook.json (1 read)、特産品・シンボルは git TS editorial。
 * - 推移チャートは既存 estatParams ライブ経路 (DashboardComponentRenderer)。
 * - databook 未生成 (本番で exporter 未反映) の県は従来チャート表示にフォールバックする
 *   (段階展開の安全弁)。正典: .claude/rules/area-databook-standards.md
 */
export async function AreaDatabookSection({ areaCode, areaName, sectionKeys, title, fullDescriptions = false, insertBefore }: Props) {
  const data = await getAreaDatabook(areaCode);

  // databook 未生成 → 従来のチャートセクションにフォールバック (無挙動変化)
  // 数値を持たない節 (シンボル・昔話・特産品) は databook が無くても出せる
  if (!data.databook && sectionKeys.includes("civic-population")) {
    return <AreaChartSection areaCode={areaCode} areaName={areaName} />;
  }

  const sections = [...data.template.sections]
    .filter((s) => sectionKeys.includes(s.sectionKey) && sectionHasContent(s, data))
    .sort((a, b) => sectionKeys.indexOf(a.sectionKey) - sectionKeys.indexOf(b.sectionKey));
  if (sections.length === 0) return null;
  const kakeiTopItems = renderKakeiTopItems(data.databook);

  return (
    <PanelGrid>
      {title && <SectionHeader icon={<BookOpen aria-hidden />} title={title} className="mb-0" />}

      {sections.map((section) => {
        const useHalfWidthCharts = hasMultipleHalfWidthCharts(section);
        return (
          <Fragment key={section.sectionKey}>
          {insertBefore?.[section.sectionKey]}
          <PanelGrid as="section"
            id={`databook-${section.sectionKey}`}
            aria-labelledby={`databook-${section.sectionKey}-title`}
            className="scroll-mt-24"
          >
            <div>
              <SectionTitle id={`databook-${section.sectionKey}-title`} as={title ? "h3" : "h2"}>
                {section.title}
              </SectionTitle>
              {section.description && (
                <p className="mt-0.5 text-sm text-muted-foreground">
                  {section.description}
                </p>
              )}
            </div>
            <PanelGrid className="@container grid-cols-12">
              {section.blocks.map((block) => {
              const content = renderBlock(block, data, areaCode, areaName, fullDescriptions);
              if (!content) return null;
              const useHalfWidth =
                block.blockType === "chart" &&
                (block.chart.gridColumnSpan ?? 12) <= 6 &&
                useHalfWidthCharts;
              const key =
                block.blockType === "chart"
                  ? block.chart.componentKey
                  : block.blockKey;
              return (
                <div
                  key={key}
                  className={
                    useHalfWidth
                      ? "col-span-12 @md:col-span-6"
                      : "col-span-12"
                  }
                >
                  {content}
                </div>
              );
              })}
              {section.sectionKey === KAKEI_TOP_ITEMS_SECTION_KEY && kakeiTopItems}
            </PanelGrid>
          </PanelGrid>
          </Fragment>
        );
      })}
    </PanelGrid>
  );
}
