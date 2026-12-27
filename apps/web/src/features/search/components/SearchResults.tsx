"use client";

import { Fragment } from "react";

import { Badge } from "@stats47/components/atoms/ui/badge";
import { Button } from "@stats47/components/atoms/ui/button";
import { hrefFor } from "@stats47/data-configs/content/href";
import { normalizeUnitsInText } from "@stats47/data-configs/unit";
import { BarChart3, FileText } from "lucide-react";

import Link from "@/components/atoms/SiteLink";
import { SurfaceLinkCard } from "@/components/surface";

import { AdRow, composeAdRows, InFeedAdSlot } from "@/features/ads";

import { trackSearchResultClick } from "@/lib/analytics/events";
import { SEARCH_INFEED, SEARCH_ROW_1, SEARCH_ROW_2, SEARCH_ROW_3 } from "@/lib/google-adsense";

import type { SearchArea } from "../lib/search-intent";
import type { ContentType, SearchResult } from "../types";

/**
 * 結果の一覧の広告の段 (2026-11-12 オーナー決定)。結果を全件 1 ページに並べるので (「人口」で 314 件・スマホで約 58,000px)、
 * 5 件目・30 件目・60 件目の後に AdSense 1 つを本文の幅いっぱい (上限 580px) に出す。スマホで間は約 4,500px。
 * 段の後に結果が MIN_RESULTS_AFTER_AD_ROW 件以上続くときだけ出し、ページの最後の広告 (FooterAdSlot) と隣り合わせない。
 * ユニットは段ごとに検索専用 (同日に作成)
 */
const SEARCH_AD_ROW_AFTER = [5, 30, 60] as const;
const MIN_RESULTS_AFTER_AD_ROW = 3;
const SEARCH_AD_ROWS = composeAdRows([['adsense'], ['adsense'], ['adsense']], [SEARCH_ROW_1, SEARCH_ROW_2, SEARCH_ROW_3], []);
/**
 * 60 件目より後は 30 件ごと (90・120・150 … 件目の後) にインフィード広告を繰り返す (2026-11-13 オーナー決定)。
 * 「人口」で 60 件目の後からページの最後まで約 48,000px 広告が無かった。最後の 3 件より後ろには置かない
 */
const SEARCH_INFEED_START = 90;
const SEARCH_INFEED_EVERY = 30;
const isSearchInfeedPosition = (position: number) =>
    position >= SEARCH_INFEED_START && (position - SEARCH_INFEED_START) % SEARCH_INFEED_EVERY === 0;

interface SearchResultsProps {
    results: SearchResult[];
    /** 検索語の地名から直接開ける地域 */
    areas?: SearchArea[];
    /** 検索の条件に使わなかった年 */
    ignoredYear?: string;
    /** 絞り込みで 0 件のとき、絞り込みを外すと見つかる結果 */
    nearby?: SearchResult[];
    query: string;
    onClearFilters?: () => void;
}

const typeIcons: Record<ContentType, React.ReactNode> = {
    blog: <FileText className="h-4 w-4" />,
    ranking: <BarChart3 className="h-4 w-4" />,
    "municipality-ranking": <BarChart3 className="h-4 w-4" />,
};

const typeBadgeVariants: Record<ContentType, "default" | "secondary" | "outline"> = {
    blog: "secondary",
    ranking: "outline",
    "municipality-ranking": "outline",
};

const BROWSE_LINKS = [
    { href: "/ranking", label: "都道府県ランキング" },
    { href: "/municipalities", label: "市区町村の統計" },
    { href: "/areas", label: "都道府県から探す" },
    { href: "/themes", label: "テーマから探す" },
] as const;

const typeLabels: Record<ContentType, string> = {
    blog: "ブログ",
    ranking: "ランキング",
    "municipality-ranking": "市区町村ランキング",
};

export function SearchResults({ results, areas = [], ignoredYear, nearby = [], query, onClearFilters }: SearchResultsProps) {
    if (!query) {
        return (
            <div className="text-center py-12 text-muted-foreground">
                <p>検索キーワードを入力してください</p>
            </div>
        );
    }

    if (results.length === 0) {
        return (
            <>
                <AreaLinks areas={areas} />
                {areas.length === 0 && <EmptyResults query={query} nearby={nearby} onClearFilters={onClearFilters} />}
            </>
        );
    }

    // 線の格子のセルとして返す (件数の文章が 1 セル、各結果が 1 セル)。並べる格子は SearchPageClient が持つ
    return (
        <>
            {/* 件数は見出しの説明が持つ (ここで 2 度目を出さない)。空白で区切った 2 語以上の検索で一部の語だけに一致した結果があるときだけ、
                全部の語を含む結果と分けて数を出す (SITE-SEARCH-PRECISION-01・2026-12-21) */}
            <MatchBreakdown results={results} query={query} />
            {ignoredYear && (
                <p className="text-sm text-muted-foreground">
                    {ignoredYear}では絞り込んでいません。ほかの年の値は、各ランキングのページで年を選ぶと見られます
                </p>
            )}
            <AreaLinks areas={areas} />

            {results.map((result, index) => {
                const rowIndex = SEARCH_AD_ROW_AFTER.indexOf(index + 1 as (typeof SEARCH_AD_ROW_AFTER)[number]);
                const adRow = rowIndex >= 0 && results.length - (index + 1) >= MIN_RESULTS_AFTER_AD_ROW
                    ? SEARCH_AD_ROWS[rowIndex]
                    : undefined;
                return (
                    <Fragment key={result.id}>
                        <div
                            onClickCapture={() =>
                                trackSearchResultClick({ resultType: result.type, resultPosition: index + 1 })
                            }
                        >
                            {result.type !== "blog" ? (
                                <RankingResultCard result={result} query={query} />
                            ) : (
                                <BlogResultCard result={result} query={query} />
                            )}
                        </div>
                        {adRow && adRow.length > 0 && (
                            <AdRow cells={adRow} position={`search-row-${rowIndex + 1}`} trackingCategory="search" wide />
                        )}
                        {isSearchInfeedPosition(index + 1) && results.length - (index + 1) >= MIN_RESULTS_AFTER_AD_ROW && (
                            <InFeedAdSlot slot={SEARCH_INFEED} />
                        )}
                    </Fragment>
                );
            })}
        </>
    );
}

/** 検索語の地名のページ。同じ名前の自治体は県名を添えて並べる */
function AreaLinks({ areas }: { areas: SearchArea[] }) {
    if (areas.length === 0) return null;
    return (
        <nav aria-label="地域のページ" className="flex flex-wrap items-baseline gap-x-4 gap-y-2 text-sm">
            <span className="text-muted-foreground">地域のページ</span>
            {areas.map((area) => (
                <Link
                    key={area.code}
                    href={
                        area.level === "prefecture"
                            ? hrefFor("area", { areaCode: area.code })
                            : hrefFor("city", { areaCode: area.prefectureCode, cityCode: area.code })
                    }
                    className="font-medium text-primary hover:underline"
                >
                    {area.level === "prefecture" ? area.name : `${area.name}（${area.prefectureName}）`}
                </Link>
            ))}
        </nav>
    );
}

/** 0 件のときの次の一手。絞り込みが原因なら外す、語が原因なら一覧から探す */
function EmptyResults({ query, nearby, onClearFilters }: { query: string; nearby: SearchResult[]; onClearFilters?: () => void }) {
    if (nearby.length > 0) {
        return (
            <>
                <div className="flex flex-wrap items-center justify-between gap-3">
                    <p className="text-sm">今の絞り込みでは「{query}」に一致する結果がありません。絞り込みを外すと次の結果があります</p>
                    <Button variant="outline" size="sm" onClick={onClearFilters}>
                        絞り込みを外す
                    </Button>
                </div>
                {nearby.map((result) =>
                    result.type !== "blog" ? (
                        <RankingResultCard key={result.id} result={result} query={query} />
                    ) : (
                        <BlogResultCard key={result.id} result={result} query={query} />
                    )
                )}
            </>
        );
    }
    return (
        <div className="py-12 text-center">
            <p className="mb-2 text-lg font-medium">「{query}」に一致するランキング・記事が見つかりませんでした</p>
            <p className="text-muted-foreground">短い語に分けるか、別の言い方で検索してください。一覧からも探せます</p>
            <ul className="mt-4 flex flex-wrap justify-center gap-x-4 gap-y-2 text-sm">
                {BROWSE_LINKS.map(({ href, label }) => (
                    <li key={href}>
                        <Link href={href} className="text-primary hover:underline">
                            {label}
                        </Link>
                    </li>
                ))}
            </ul>
        </div>
    );
}

/**
 * ランキング検索結果カード
 * タイトル・サブタイトル・年度・属性・基準を表示
 */
function RankingResultCard({ result, query }: { result: SearchResult; query: string }) {
    return (
        <SurfaceLinkCard href={result.url} className="block p-0 group hover:bg-muted/50">
                <div className="pb-2 pt-4 px-4">
                    <div className="flex items-start justify-between gap-3">
                        <div className="flex items-start gap-2 min-w-0">
                            <div className="text-muted-foreground mt-0.5 shrink-0">
                                {typeIcons[result.type]}
                            </div>
                            <div className="min-w-0">
                                <h2 className="text-base font-semibold group-hover:text-primary transition-colors leading-snug">
                                    {normalizeUnitsInText(result.title)}
                                </h2>
                                {/* 同じ題名の結果 (総人口・外国人人口など) は副題 (人口10万人当たり・国籍など) でしか見分けられないので、
                                    題名に続く濃い文字で出す (UI-FIX-OTHER-SEARCH-20261206) */}
                                {result.subtitle && (
                                    <p className="text-sm font-medium text-foreground mt-0.5">
                                        {result.subtitle}
                                    </p>
                                )}
                            </div>
                        </div>
                        <Badge variant={typeBadgeVariants[result.type]} className="shrink-0 text-xs">
                            {typeLabels[result.type]}
                        </Badge>
                    </div>
                </div>
                <div className="pb-3 px-4 pt-3">
                    <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-muted-foreground ml-6">
                        {result.regionName && (
                            <span className="font-medium text-foreground">{result.regionName}内の順位</span>
                        )}
                        {result.latestYear && (
                            <span className="font-medium text-foreground">{result.latestYear}</span>
                        )}
                        {result.category && (
                            <span className="text-muted-foreground">
                                {result.category}
                            </span>
                        )}
                        <PartialMatchLabel result={result} query={query} />
                    </div>
                </div>
        </SurfaceLinkCard>
    );
}

/**
 * ブログ検索結果カード
 */
function BlogResultCard({ result, query }: { result: SearchResult; query: string }) {
    return (
        <SurfaceLinkCard href={result.url} className="block p-0 group hover:bg-muted/50">
                <div className="pb-2 pt-4 px-4">
                    <div className="flex items-start justify-between gap-3">
                        <div className="flex items-start gap-2 min-w-0">
                            <div className="text-muted-foreground mt-0.5 shrink-0">
                                {typeIcons[result.type]}
                            </div>
                            <div className="min-w-0">
                                <h2 className="text-base font-semibold group-hover:text-primary transition-colors leading-snug">
                                    {normalizeUnitsInText(result.title)}
                                </h2>
                                {result.category && (
                                    <p className="text-xs text-muted-foreground mt-0.5">
                                        {result.category}
                                    </p>
                                )}
                            </div>
                        </div>
                        <Badge variant={typeBadgeVariants[result.type]} className="shrink-0 text-xs">
                            {typeLabels[result.type]}
                        </Badge>
                    </div>
                </div>
                <div className="pb-3 px-4 pt-3">
                    <p className="text-sm text-muted-foreground ml-6 line-clamp-2">
                        {result.description ? normalizeUnitsInText(result.description) : null}
                    </p>
                    {result.tags && result.tags.length > 0 && (
                        <div className="flex flex-wrap gap-1 mt-2 ml-6">
                            {result.tags.slice(0, 3).map((tag) => (
                                <Badge key={tag} variant="secondary" className="text-xs">
                                    {tag}
                                </Badge>
                            ))}
                        </div>
                    )}
                    {(result.publishedAt || (isMultiWordQuery(query) && result.matchesAllTerms === false)) && (
                        <p className="flex flex-wrap gap-x-3 text-xs text-muted-foreground mt-1 ml-6">
                            {result.publishedAt && <span>{result.publishedAt.slice(0, 10)}</span>}
                            <PartialMatchLabel result={result} query={query} />
                        </p>
                    )}
                </div>
        </SurfaceLinkCard>
    );
}

/** 空白で区切った 2 語以上の検索か (語の一部一致を結果ごとに示すのはこのときだけ) */
function isMultiWordQuery(query: string): boolean {
    return query.trim().split(/\s+/).length >= 2;
}

/** 一部の語だけに一致した結果の印。2 語以上の検索で、全部の語を含まない結果にだけ出す */
function PartialMatchLabel({ result, query }: { result: SearchResult; query: string }) {
    if (!isMultiWordQuery(query) || result.matchesAllTerms !== false) return null;
    return <span className="text-muted-foreground">一部の語だけに一致</span>;
}

/**
 * 全部の語を含む結果と、一部だけに一致した結果の数。
 * - 2 語以上の検索: 一部一致があるときに内訳を出す
 * - 1 語の検索: 検索語をそのまま含む結果が 1 件も無いときだけ、一部一致であることを出す (「総人口」の「人口」だけの結果に毎回の注記は出さない)
 */
function MatchBreakdown({ results, query }: { results: SearchResult[]; query: string }) {
    const partial = results.filter((r) => r.matchesAllTerms === false).length;
    if (partial === 0) return null;
    const full = results.filter((r) => r.matchesAllTerms === true).length;
    if (!isMultiWordQuery(query)) {
        if (full > 0) return null;
        return (
            <p data-search-match-breakdown className="text-sm text-muted-foreground">
                「{query}」をそのまま含む結果はありません。一部に一致する結果 {partial}件を表示しています
            </p>
        );
    }
    return (
        <p data-search-match-breakdown className="text-sm text-muted-foreground">
            {full > 0
                ? `すべての語を含む結果 ${full}件・一部の語だけに一致する結果 ${partial}件`
                : `すべての語を含む結果はありません。一部の語だけに一致する結果 ${partial}件を表示しています`}
        </p>
    );
}
