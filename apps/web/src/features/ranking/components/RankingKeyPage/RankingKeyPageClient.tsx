"use client";

import { useMemo, useState } from "react";

import { to2DigitPrefCode } from "@stats47/area/area-code";
import {
    CAPITAL_CITY_SCOPE,
    type RankingAreaScope,
    type RankingItem,
    type RankingReferenceValue,
    type RankingValue,
    buildRankingDisplayInfo,
    metricNameQualifier,
    resolveRankingValueDisplay,
} from "@stats47/ranking";
import { normalizationOptionId } from "@stats47/types";

import { ArticleShell, PanelGrid } from "@/components/layout";
import { ShareButtons } from "@/components/molecules/ShareButtons";
import { FinanceGuideLink } from "@/components/navigation/FinanceGuideLink";


import { RailAdSlot } from "@/features/ads";
import type { AreaType } from "@/features/area";

import { RANKING_PAGE_TABLE_SIDE } from "@/lib/google-adsense";

import { classifyRankingSubtitle } from "../../utils/classify-subtitle";
import { resolveRankingPresentation } from '../../utils/resolve-ranking-presentation';
import {
    RankingAnswerLine,
    RankingHeaderPanel,
    RankingHeaderControls,
    RankingHeaderStats,
} from "../RankingHeader";
import { RankingYearSelector } from "../RankingPageHeader/RankingYearSelector";
import { RecentRankings } from "../RecentRankings/RecentRankings";



import { RankingPageContentSections, type RankingPageSections } from "./RankingPageContentSections";
import { RankingSampleCountNote } from "./RankingSampleCountNote";
import { RankingVisualizationSection } from "./RankingVisualizationSection";
import { useRankingPageState } from "./useRankingPageState";

import type { NationalAveragePoint } from "../../lib/build-national-average-series";

// useBreakpoint removed from layout-gating (replaced with CSS classes for CLS fix)

interface RankingKeyPageClientProps {
    rankingKey: string;
    rankingItem: RankingItem;
    rankingValues: RankingValue[];
    /** 推計の人数が少なく順位から外した県・年 (全年。推計の人数を持たない指標は空) */
    referenceValues?: RankingReferenceValue[];
    /** サーバーが全年 values から畳んだ総数ベースの全国平均系列 */
    nationalAverageSeries: NationalAveragePoint[];
    areaType?: AreaType;
    /** 47 行が県の値か県庁所在市の値か (表・地図・推移の呼び方) */
    areaScope: RankingAreaScope;
    selectedYear?: string;
    sections?: RankingPageSections;
    /** グループメンバー（normalization_basis トグル用） */
    /** ArticleShell の breadcrumb slot に描画するパンくず */
    breadcrumb?: React.ReactNode;
    /** 同じ指標の市区町村ページへのリンク (既存の関連付けからサーバーで解決) */
    municipalityLink?: React.ReactNode;
    /** 引用文に書く元の統計の名前。ページ下の出典の一覧と同じ解決 (サーバー) から渡す */
    citationSourceNames?: string[];
    /** 見出しの最新年が古いかを測る基準の年 (西暦)。サーバーが描画時に決めて渡す */
    nowYear: number;
}

export function RankingKeyPageClient({
    rankingKey,
    rankingItem,
    rankingValues: initialRankingValues,
    referenceValues = [],
    nationalAverageSeries: initialNationalAverageSeries,
    areaType = "prefecture",
    areaScope,
    selectedYear,
    sections = {},
    breadcrumb,
    municipalityLink,
    citationSourceNames = [],
    nowYear,
}: RankingKeyPageClientProps) {
    const {
        activeRankingItem,
        currentAreaType,
        currentYear,
        handleNormalizationChange,
        handleYearChange,
        isPending,
        nationalAverageSeries,
        normalizationType,
        rankingValues,
    } = useRankingPageState({
        rankingKey,
        rankingItem,
        initialRankingValues,
        initialNationalAverageSeries,
        areaType,
        selectedYear,
    });
    // NOTE: useBreakpoint removed for layout-gating usages — replaced with CSS-only
    // responsive classes to eliminate post-hydration CLS (desktop 0.264).
    // The hook file is kept because other non-layout consumers may still use it.

    // 最後に詳細を開いた県。端末内の「最近見たランキング」に条件として残す
    const [viewedAreaCode, setViewedAreaCode] = useState<string | null>(null);

    const presentedItem = useMemo(() => resolveRankingPresentation(activeRankingItem, normalizationType ?? null), [activeRankingItem, normalizationType]);
    const displayInfo = buildRankingDisplayInfo(presentedItem);
    // 表示単位 (万円・億円) はここで 1 回だけ決め、上位と下位・推移・地図・表・県の詳細へ同じ値を渡す。
    // 人口あたり・面積あたりの値は、選んだ計算方法の表示 (換算なし・選択肢の小数の桁) を presentedItem が持つのでそれを使う
    // (2026-11-27。それまでは null を渡し、選択肢の桁 1 の指標でも表と上位・下位が 2 桁で出ていた)。
    // 市区町村は値の幅が広く、都道府県向けに書いた表示単位では小さい町村が 0 に丸まるので、元の単位のまま出す。
    const valueDisplay = useMemo(
        () => currentAreaType !== "prefecture"
            ? null
            : resolveRankingValueDisplay(presentedItem, rankingValues.map((v) => v.value)),
        [currentAreaType, presentedItem, rankingValues],
    );

    const shareText = useMemo(() => {
        const top = rankingValues.find((v) => v.rank === 1);
        if (!top) return undefined;
        return `${displayInfo.title}、1位は${top.areaName}！ ${areaScope.name === CAPITAL_CITY_SCOPE.name ? "あなたの県の県庁所在市" : "あなたの県"}は何位？ #stats47`;
    }, [rankingValues, displayInfo.title, areaScope.name]);

    // 画面に出ている年・計算方法・単位で引用文を作る (開いたときの値で固定しない)
    const citation = {
        title: displayInfo.title,
        scope: currentAreaType === "prefecture" ? `47${areaScope.countNoun}` : "市区町村",
        yearName: activeRankingItem.availableYears?.find((year) => year.yearCode === currentYear)?.yearName ?? rankingItem.latestYear?.yearName,
        unit: valueDisplay?.unit ?? displayInfo.unit,
        sourceNames: citationSourceNames,
    };

    // ヒーローカードのメタ操作行: 年度 select + 都道府県/市区町村 seg
    const metaControls = (
        <>
            {activeRankingItem.availableYears && (
                <RankingYearSelector
                    times={activeRankingItem.availableYears}
                    value={currentYear}
                    onChange={handleYearChange}
                />
            )}
        </>
    );

    const latestYearName =
        rankingItem.availableYears?.find((y) => y.yearCode === currentYear)?.yearName ??
        rankingItem.latestYear?.yearName ??
        null;

    // subtitle を「定義補足」と「データ注釈(※)」に振り分ける。どちらも「統計の定義」(開閉式) の中に出す
    // (2026-11-26 オーナー決定。地図の下と本文の先頭に常に出していた説明を畳んだ)。
    const { subtitle: definitionalSubtitle, note: subtitleNote } =
        classifyRankingSubtitle(displayInfo.subtitle);
    const definitionDetail = definitionalSubtitle || null;
    // データ注釈の正規ソースは config.note → item.annotation (Phase 4 metadata refresh)。
    // annotation があれば優先し、未移行 metric は subtitle ヒューリスティックを fallback。
    const configNote = rankingItem.annotation?.trim()
        ? rankingItem.annotation.trim()
        : null;
    const dataNote = configNote ?? subtitleNote;

    // 推計の人数と参考値 (DATA-WAGE-TEACHER-COVERAGE-01)。人口あたり等の換算や市区町村では出さない
    const hasSampleCounts =
        !normalizationType &&
        currentAreaType === "prefecture" &&
        (referenceValues.length > 0 || rankingValues.some((v) => typeof v.sampleCount === "number"));
    const sampleCountNote = hasSampleCounts ? (
        <RankingSampleCountNote
            rankingValues={rankingValues}
            referenceValues={referenceValues}
            yearCode={currentYear}
            yearName={latestYearName}
            unit={displayInfo.unit}
            valueDisplay={valueDisplay}
        />
    ) : null;

    // 右レール: ブログ詳細ページ (/blog/[slug]) と同じ構成に統一。
    // ArticleShell の右レールは shell コンテナ 988px 以上で表示する (本文 656px を保つ境界)。
    // ラッパーもブログと同じ非 sticky の <aside> に揃える。
    // サイド AdSense は右レールが本文の横にあるときだけ出す (RailAdSlot。hidden rail:block)。
    // 最後の 1 枠は 300×600 をヘッダー (56px) の下に追従させる (2026-11-12 オーナー決定。右レールの中身が本文より短く、
    // PC で下が約 840px 空いていた)。右レールは本文と同じ高さの flex の列 (ArticleShell) なので、sticky は本文の終わりで止まり、フッターに重ならない。
    // Google の条件 (幅 300px 以下・縦だけ・同時に見える追従広告は 1 つ・PC だけ) は台帳の adsense-rail-sticky に書いた
    const rail = sections.sidebar ? (
        <>
            {sections.sidebar}
            <RailAdSlot slot={RANKING_PAGE_TABLE_SIDE} sticky />
        </>
    ) : undefined;

    // h1 と操作の行は ArticleShell の header (本文と右レールの列より前の全幅) に置く。
    // 本文に入れると右レールが h1 の横から始まり、右レールの最初のカードが本文の最初のカードより上にずれていた。
    // 計算方法の切り替えの「元の値」のボタンの名前。系列の切り替えと並ぶときは指標の副題 (例: 総額)
    const originalLabel = rankingItem.calculation?.normalizationOptions?.some((option) => option.type === "series")
        ? rankingItem.subtitle ?? "総数"
        : "総数";
    // 名前を区別する補足 (「高校2年・男子」)。計算方法を選んでも変わらない元の指標から作り、読み込み後に消えて行が縮まないようにする。
    // 切り替えのボタンが同じ語 (「総数」・系列の副題) を出しているときは重ねない
    const qualifier = metricNameQualifier({ title: rankingItem.title, subtitle: rankingItem.subtitle });
    const headerQualifier = rankingItem.calculation?.normalizationOptions?.length && qualifier === originalLabel ? null : qualifier;

    const pageHeader = (
        <div className="mb-4 flex min-w-0 flex-col gap-4">
            <RankingHeaderPanel
                metricTitle={displayInfo.title}
                updatedAt={activeRankingItem.updatedAt}
                latestYear={activeRankingItem.latestYear}
                nowYear={nowYear}
                shareButton={<ShareButtons title={displayInfo.title} shareText={shareText} citation={citation} variant="menu" />}
                qualifier={headerQualifier}
            />
            {/* 最初の画面で答え (年・1 位・最下位・値と単位) を読めるようにする。市区町村は表を先に見せる形のまま */}
            {currentAreaType === "prefecture" && (
                <RankingAnswerLine
                    rankingItem={presentedItem}
                    rankingValues={rankingValues}
                    areaScope={areaScope}
                    yearName={latestYearName}
                />
            )}
            <RankingHeaderControls
                normalizationOptions={rankingItem.calculation?.normalizationOptions}
                normalizationValue={normalizationType ?? "original"}
                originalLabel={originalLabel}
                onNormalizationChange={handleNormalizationChange}
                normalizationDisabled={isPending}
            />
        </div>
    );

    return (
        <ArticleShell rail={rail} breadcrumb={breadcrumb} header={pageHeader}>
            {/*
              並び: (header: h1 → 操作) → スタット → 地図|テーブル → 本文。
              h1 は SEO・a11y の前提なので常に本文より先に置く。
              ページで唯一の <main> はルートレイアウトが持つため、ここは div (main 二重を避ける)。
            */}
            <PanelGrid>
                {/* 地図・表とスタットは 1 つの線の格子 (隣り合うパネルが 1px の線を共有する)。
                    ここから下の本文・導線も同じ列の格子のセルとして続く。
                    地図・表を一番上に置く (2026-11-26 オーナー決定)。上位・下位の 3 件は表の先頭と同じ内容の先出しで、
                    地図と表が最初の画面から押し出されていた。 */}
                <PanelGrid className="order-3">
                    <RankingVisualizationSection
                        rankingItem={presentedItem}
                        activeRankingItem={presentedItem}
                        rankingValues={rankingValues}
                        areaType={currentAreaType}
                        areaScope={areaScope}
                        headerActions={metaControls}
                        scopeSwitch={currentAreaType === "prefecture" && municipalityLink}
                        cardFooter={sampleCountNote}
                        isPending={isPending}
                        valueDisplay={valueDisplay}
                        onAreaViewed={setViewedAreaCode}
                    />
                    {currentAreaType === "prefecture" && (
                        <FinanceGuideLink from="ranking" contentKey={rankingKey} pref={viewedAreaCode} />
                    )}
                    <RankingHeaderStats
                        metricTitle={displayInfo.title}
                        presentation={presentedItem.visualization}
                        rankingValues={rankingValues}
                        unit={displayInfo.unit}
                        nationalAverageSeries={nationalAverageSeries}
                        areaType={currentAreaType}
                        areaScope={areaScope}
                        yearName={latestYearName}
                        valueDisplay={valueDisplay}
                    />
                </PanelGrid>

                {/* 関連記事は広い画面では右レールの先頭 (RankingPageSidebarSection)。同じシェル幅基準で出し分け、二重に出さない */}
                {/* 合う記事が無い指標ではテーマを出す。テーマも無ければ中身が空になり、空の枠は格子の余白の空の行になるので隠す (2026-11-26) */}
                <div className="order-5 empty:hidden rail:hidden">{sections.relatedArticles}</div>
                <PanelGrid className="order-6">
                    <RankingPageContentSections
                        rankingKey={rankingKey}
                        rankingItem={rankingItem}
                        activeRankingItem={activeRankingItem}
                        areaType={currentAreaType}
                        displayInfo={displayInfo}
                        normalizationType={normalizationType}
                        dataNote={dataNote}
                        definitionDetail={definitionDetail}
                        areaScope={areaScope}
                        sections={sections}
                    />
                    {currentAreaType === "prefecture" && (
                        <RecentRankings
                            current={{
                                rankingKey,
                                title: displayInfo.title,
                                yearCode: currentYear,
                                yearName: latestYearName ?? "",
                                latestYearName: rankingItem.latestYear?.yearName ?? "",
                                norm: normalizationType ?? null,
                                normLabel: rankingItem.calculation?.normalizationOptions?.find(
                                    (option) => normalizationOptionId(option) === normalizationType,
                                )?.label ?? null,
                                prefCode: viewedAreaCode ? to2DigitPrefCode(viewedAreaCode) : null,
                                prefName: rankingValues.find((v) => v.areaCode === viewedAreaCode)?.areaName ?? null,
                            }}
                            isPending={isPending}
                        />
                    )}
                </PanelGrid>
            </PanelGrid>
        </ArticleShell>
    );
}
