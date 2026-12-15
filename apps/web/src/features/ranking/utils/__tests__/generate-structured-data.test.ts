// @vitest-environment node
import { CAPITAL_CITY_SCOPE, PREFECTURE_SCOPE, withCapitalCityNames, type RankingItem, type RankingValue } from "@stats47/ranking";
import { describe, expect, it, vi } from "vitest";


import { invalidDatasetDescriptions } from '@/lib/structured-data/dataset';

import {
    buildRankingFaq,
    generateRankingPageStructuredData as generatePage,
    generateRankingTopPageStructuredData,
} from "../generate-structured-data";


vi.mock("@/lib/env", () => ({
    getRequiredBaseUrl: () => "https://test.stats47.jp",
}));

const generateRankingPageStructuredData = (input: Omit<Parameters<typeof generatePage>[0], "scope">) =>
    generatePage({ ...input, scope: PREFECTURE_SCOPE });

/** JSON-LD 構造化データのプロパティアクセス用 */
type JsonLd = Record<string, unknown>;

const mockItem: Partial<RankingItem> = {
    rankingKey: "annual-sales-amount-per-employee",
    title: "商業年間商品販売額",
    unit: "万円",
    categoryKey: "economy",
    latestYear: { yearCode: "2021", yearName: "2021年度" },
    availableYears: [
        { yearCode: "2015", yearName: "2015年度" },
        { yearCode: "2018", yearName: "2018年度" },
        { yearCode: "2021", yearName: "2021年度" },
    ],
    // 本番 item.json と同じ形 (builder は top-level の `source` を出力しない)
    sourceConfig: {
        recipe: {kind:"estat", estatParams: {statsDataId:"0000010103"}, derived:false, configHash:"fixture"},
        source: { name: "社会・人口統計体系", url: "https://www.stat.go.jp/data/ssds/index.htm" },
    },
    updatedAt: "2026-05-17T01:23:45.000Z",
};

const mockValues: Partial<RankingValue>[] = [
    { rank: 1, areaCode: "13000", areaName: "東京都", yearCode: "2021100000", value: 11829.8 },
    { rank: 2, areaCode: "27000", areaName: "大阪府", yearCode: "2021100000", value: 8500.0 },
    { rank: 3, areaCode: "23000", areaName: "愛知県", yearCode: "2021100000", value: 7200.0 },
    { rank: 4, areaCode: "14000", areaName: "神奈川県", yearCode: "2021100000", value: 6800.0 },
];

describe("generateRankingPageStructuredData", () => {
    it.each([{ name: '短い出典名', sourceName: 'e-Stat' }, { name: '長い出典名', sourceName: 'a'.repeat(6000) }])('入れ子を含め全Datasetの説明が文字数範囲を満たす: $name', ({ sourceName }) => {
        const result = generateRankingPageStructuredData({
            rankingItem: { ...mockItem, sourceConfig: { ...mockItem.sourceConfig, source: { name: sourceName, url: 'https://example.test/' } } } as RankingItem,
            rankingValues: [], selectedYear: undefined,
        });
        expect(invalidDatasetDescriptions(result)).toEqual([]);
    });
    it("Dataset形式の構造化データを生成すること", () => {
        const result = generateRankingPageStructuredData({
            rankingItem: mockItem as RankingItem,
            rankingValues: mockValues as RankingValue[],
            selectedYear: "2021",
        }) as JsonLd;

        expect(result["@context"]).toBe("https://schema.org");
        expect(result["@type"]).toBe("Dataset");
        expect(result.name).toBe("商業年間商品販売額 2021年度");
        expect(result.url).toBe("https://test.stats47.jp/ranking/annual-sales-amount-per-employee");
    });

    it("説明文（buildDescription）が期待通りに生成されること", () => {
        const result = generateRankingPageStructuredData({
            rankingItem: mockItem as RankingItem,
            rankingValues: mockValues as RankingValue[],
            selectedYear: "2021",
        }) as JsonLd;

        const desc = result.description as string;
        expect(desc).toContain("商業年間商品販売額の2021年度の都道府県別ランキング");
        expect(desc).toContain("1位は東京都（11,830万円）");
        expect(desc).toContain("上位3位は東京都、大阪府、愛知県です");
    });

    it("データが空の場合の説明文が正しく生成されること", () => {
        const result = generateRankingPageStructuredData({
            rankingItem: mockItem as RankingItem,
            rankingValues: [],
            selectedYear: "2021",
        }) as JsonLd;

        const desc = result.description as string;
        expect(desc).toContain("日本の都道府県別商業年間商品販売額のランキングデータ");
        expect(desc).toContain("社会・人口統計体系から取得した政府統計データを基に");
        expect(desc).toContain("2021年度のデータを使用しています");
    });

    it("単位やソース情報が含まれていること", () => {
        const result = generateRankingPageStructuredData({
            rankingItem: mockItem as RankingItem,
            rankingValues: mockValues as RankingValue[],
            selectedYear: "2015",
        }) as JsonLd;

        expect((result.variableMeasured as JsonLd).unitText).toBe("万円");
        expect((result.isBasedOn as JsonLd).name).toBe("社会・人口統計体系");
    });

    it("年度が指定されていない場合、タイトルとURLが適切に設定されること", () => {
        const result = generateRankingPageStructuredData({
            rankingItem: mockItem as RankingItem,
            rankingValues: mockValues as RankingValue[],
            selectedYear: undefined,
        }) as JsonLd;

        expect(result.name).toBe("商業年間商品販売額");
        expect(result.url).toBe("https://test.stats47.jp/ranking/annual-sales-amount-per-employee");
        expect(result.description).toContain("商業年間商品販売額の都道府県別ランキング");
    });

    it("dateModified が rankingItem.updatedAt から付与されること", () => {
        const result = generateRankingPageStructuredData({
            rankingItem: mockItem as RankingItem,
            rankingValues: mockValues as RankingValue[],
            selectedYear: "2021",
        }) as JsonLd;

        expect(result.dateModified).toBe("2026-05-17T01:23:45.000Z");
    });

    it("citation が値を引いた e-Stat の統計表を指し示すこと (E-E-A-T)", () => {
        const result = generateRankingPageStructuredData({
            rankingItem: mockItem as RankingItem,
            rankingValues: mockValues as RankingValue[],
            selectedYear: "2021",
        }) as JsonLd;

        const citation = result.citation as JsonLd;
        expect(citation["@type"]).toBe("CreativeWork");
        expect(citation.name).toBe("社会・人口統計体系");
        expect(citation.url).toBe("https://www.e-stat.go.jp/dbview?sid=0000010103");
    });

    it("statsDataId が無い出典は sourceConfig.source の URL を使うこと", () => {
        const result = generateRankingPageStructuredData({
            rankingItem: {
                ...mockItem,
                sourceConfig: { recipe: {kind: "external", derived: false, configHash: "fixture"}, source: { name: "国土数値情報", url: "https://nlftp.mlit.go.jp/ksj/" } },
            } as RankingItem,
            rankingValues: mockValues as RankingValue[],
            selectedYear: "2021",
        }) as JsonLd;

        expect((result.citation as JsonLd).url).toBe("https://nlftp.mlit.go.jp/ksj/");
    });

    it("availableYears が複数年あれば temporalCoverage が ISO 期間表記になること", () => {
        const result = generateRankingPageStructuredData({
            rankingItem: mockItem as RankingItem,
            rankingValues: mockValues as RankingValue[],
            selectedYear: "2021",
        }) as JsonLd;

        // 2015 〜 2021 の範囲
        expect(result.temporalCoverage).toBe("2015/2021");
    });

    it("categoryKey が keywords に含まれること", () => {
        const result = generateRankingPageStructuredData({
            rankingItem: mockItem as RankingItem,
            rankingValues: mockValues as RankingValue[],
            selectedYear: "2021",
        }) as JsonLd;

        expect(result.keywords as string[]).toContain("economy");
    });
});

describe("年ラベル (暦年の指標を「年度」と書かない)", () => {
    // 2026-09-27: 出生数・総人口など暦年の指標でも JSON-LD が一律「○年度」と書いていた
    const calendarItem = {
        ...mockItem,
        latestYear: { yearCode: "2021", yearName: "2021年" },
        availableYears: [{ yearCode: "2021", yearName: "2021年" }],
    } as RankingItem;

    it("Dataset の name・説明文と FAQ が item の yearName をそのまま使うこと", () => {
        const page = generateRankingPageStructuredData({
            rankingItem: calendarItem,
            rankingValues: mockValues as RankingValue[],
            selectedYear: "2021",
        }) as JsonLd;
        const faq = buildRankingFaq({
            rankingItem: calendarItem,
            rankingValues: mockValues as RankingValue[],
            selectedYear: "2021",
            scope: PREFECTURE_SCOPE,
        });

        expect(page.name).toBe("商業年間商品販売額 2021年");
        expect(page.description).toContain("商業年間商品販売額の2021年の都道府県別ランキング");
        expect(JSON.stringify(faq)).toContain("2021年の商業年間商品販売額の1位は東京都");
        expect(JSON.stringify([page, faq])).not.toContain("年度");
    });

    it("yearName が無い年は従来どおり「年度」で書くこと", () => {
        const page = generateRankingPageStructuredData({
            rankingItem: { ...calendarItem, availableYears: [] } as RankingItem,
            rankingValues: mockValues as RankingValue[],
            selectedYear: "2021",
        }) as JsonLd;
        expect(page.name).toBe("商業年間商品販売額 2021年度");
    });
});

describe("generateRankingTopPageStructuredData", () => {
    const featuredItems = [
        { rankingKey: "total-population", title: "総人口" },
        { rankingKey: "gdp", title: "県内総生産" },
        { rankingKey: "crime-rate", title: "犯罪発生率" },
    ];

    it("ItemList形式の構造化データを生成すること", () => {
        const result = generateRankingTopPageStructuredData({ featuredItems }) as JsonLd;

        expect(result["@context"]).toBe("https://schema.org");
        expect(result["@type"]).toBe("ItemList");
        expect(result.name).toBe("注目・おすすめのランキング一覧");
        expect(result.url).toBe("https://test.stats47.jp/ranking");
    });

    it("itemListElementが正しい順序とURLで生成されること", () => {
        const result = generateRankingTopPageStructuredData({ featuredItems }) as JsonLd;
        const items = result.itemListElement as JsonLd[];

        expect(items).toHaveLength(3);
        expect(items[0]).toEqual({
            "@type": "ListItem",
            position: 1,
            name: "総人口",
            url: "https://test.stats47.jp/ranking/total-population",
        });
        expect(items[1].position).toBe(2);
        expect(items[2].position).toBe(3);
        expect(items[2].name).toBe("犯罪発生率");
    });

    it("空配列の場合、itemListElementも空であること", () => {
        const result = generateRankingTopPageStructuredData({ featuredItems: [] }) as JsonLd;

        expect(result["@type"]).toBe("ItemList");
        expect(result.itemListElement as JsonLd[]).toHaveLength(0);
    });
});

describe("buildRankingFaq", () => {
    const national = { rank: 0, areaCode: "00000", areaName: "全国", yearCode: "2021100000", value: 7000 };
    const faqText = (values: Partial<RankingValue>[], item: Partial<RankingItem> = {}, scope = PREFECTURE_SCOPE) =>
        JSON.stringify(buildRankingFaq({
            rankingItem: { ...mockItem, ...item } as RankingItem,
            rankingValues: values as RankingValue[],
            selectedYear: "2021",
            scope,
        }));
    const row = (areaCode: string, areaName: string, value: number | null, rank: number | null) =>
        ({ areaCode, areaName, value, rank, yearCode: "2021" }) as RankingValue;

    it("公表の全国値があれば「全国値」として答え、無ければ単純平均と書く (2026-09-27 オーナー判断)", () => {
        const withNational = faqText([national, ...mockValues]);
        expect(withNational).toContain("全国値は約7,000");
        expect(withNational).not.toContain("平均");

        const withoutNational = faqText(mockValues);
        expect(withoutNational).toContain("4都道府県の単純平均は約8,582");
        expect(withoutNational).not.toContain("全国値");
    });

    it("県庁所在市の値の指標は、FAQ も Dataset も題と同じ市の名前で書き、都道府県と書かない", () => {
        const rankingItem = { ...mockItem, title: "米消費量", unit: "kg" } as RankingItem;
        const rankingValues = withCapitalCityNames([row("07000", "福島県", 75, 1), row("34000", "広島県", 47.24, 2)]);
        const page = generatePage({ rankingItem, rankingValues, selectedYear: "2021", scope: CAPITAL_CITY_SCOPE }) as JsonLd;
        const faq = faqText(rankingValues, rankingItem, CAPITAL_CITY_SCOPE);

        expect(page.description).toContain("県庁所在市別ランキング。1位は福島市（75.00kg）");
        expect(faq).toContain("1位の県庁所在市はどこですか");
        expect(faq).toContain("福島市で、75.00kg");
        expect(faq).toContain("2市の単純平均");
        expect(`${page.description}${faq}`).not.toMatch(/都道府県|福島県|広島県/);
    });

    it("同率の 1 位を全部書く", () => {
        const text = faqText([row("15000", "新潟県", 171, 1), row("18000", "福井県", 171, 1), row("47000", "沖縄県", 167.6, 3)], { unit: "cm" });
        expect(text).toContain("1位は新潟県・福井県で、同じ171.0cmで並んでいます");
    });

    it("負の値をまたぐときは倍率を書かない (「約-0.2倍」と書いていた)", () => {
        const text = faqText([row("13000", "東京都", 1.35, 1), row("05000", "秋田県", -8.13, 2)], { unit: "％" });
        expect(text).toContain("開きは9.48ポイントです");
        expect(text).not.toContain("倍");
    });

    it("欠測の地域を最下位にせず、答えられる値が無ければ null", () => {
        const missing = row("03000", "岩手県", null, null);
        expect(faqText([row("13000", "東京都", 4, 1), row("01000", "北海道", 2, 2), missing])).not.toContain("岩手県");
        expect(faqText([missing])).toBe("null");
        expect(faqText([row("13000", "東京都", 4, 1), row("01000", "北海道", 4, 1)])).toBe("null");
    });

    it("名前に内訳を付ける (題は「平均身長（高校2年・男子）」なのに「平均身長」とだけ書いていた)", () => {
        const item = { title: "平均身長", subtitle: "高校2年・男子", unit: "cm" };
        expect(faqText([row("15000", "新潟県", 171, 1), row("47000", "沖縄県", 167.6, 2)], item)).toContain("平均身長（高校2年・男子）の1位は");
    });
});
