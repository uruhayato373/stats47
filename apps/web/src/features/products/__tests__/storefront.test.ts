// @vitest-environment node
import fs from "node:fs";
import path from "node:path";

import { describe, expect, it } from "vitest";

import { generateMetadata as generateNoteReferralMetadata } from "../../../app/products/[slug]/from/note/[noteKey]/page";
import { buildNoteProductDestination, isValidNoteKey } from "../note-referral";
import {
  STOREFRONT_PRODUCTS,
  findKindleProductForBlog,
  findStorefrontProduct,
  findDataProductForBlog,
  findDataProductForRanking,
  findDataProductForMunicipalityRanking,
  findDataProductUseCase,
  findFiscalCompanionProduct,
} from "../storefront";

describe("product storefront", () => {
  it("全データ商品の用途・作成例・実納品の収録内容を共通台帳から引き継ぐ", () => {
    const ledgerRoot = path.resolve(__dirname, "../../../../../../data/products");
    const notes = STOREFRONT_PRODUCTS.filter((product) => product.channel === "note");
    const files = fs.readdirSync(path.join(ledgerRoot, "landings")).filter((file) => file.endsWith(".json"));
    expect(notes.map((p) => `${p.id.toLowerCase()}.json`).sort()).toEqual(files.sort());
    for (const product of notes) {
      const source = JSON.parse(fs.readFileSync(path.join(ledgerRoot, "landings", `${product.id.toLowerCase()}.json`), "utf8"));
      const evidence = JSON.parse(fs.readFileSync(path.join(ledgerRoot, "landing-evidence", `${product.id.toLowerCase()}.json`), "utf8"));
      expect(product).toMatchObject({
        useCases: source.useCases,
        purchaseNotes: source.purchaseNotes,
        included: evidence.included,
        showcaseNote: evidence.showcaseNote,
      });
      expect(product.showcase?.filter((section) => section.kind === "chart").map((section) => section.heading))
        .toEqual(source.examples.map((example: { heading: string }) => example.heading));
      expect(product.showcase?.some((section) => section.kind === "file")).toBe(true);
    }
  });

  it("全商品が固有の内容紹介・収録内容を持ち、定型文だけのカードが無い", () => {
    const included = STOREFRONT_PRODUCTS.map((product) => JSON.stringify(product.included));
    const descriptions = STOREFRONT_PRODUCTS.map((product) => product.description);
    expect(new Set(included).size).toBe(STOREFRONT_PRODUCTS.length);
    expect(new Set(descriptions).size).toBe(STOREFRONT_PRODUCTS.length);
    expect(descriptions.filter((text) => /販売中の旧版です。新版は/.test(text))).toEqual([]);
    const listings = JSON.parse(fs.readFileSync(path.resolve(__dirname, "../../../../../../data/products/kdp/listings.json"), "utf8")).listings;
    const books = JSON.parse(fs.readFileSync(path.resolve(__dirname, "../../../../../../data/products/kindle/books.json"), "utf8")).books;
    const kindle = STOREFRONT_PRODUCTS.filter((product) => product.channel === "kindle");
    expect(new Set(kindle.map((product) => JSON.stringify(product.audience))).size).toBe(kindle.length);
    for (const product of kindle) {
      // 収録内容は販売先に掲示した紹介文、目次は出品した本の章と一致させる
      expect(listings[product.id].description).toContain(product.included[0]);
      expect(product.tableOfContents).toEqual(books[product.id].chapters.map((chapter: { title: string }) => chapter.title));
    }
  });

  it("財政記事だけに既存P-04を案内し、書籍とデータ集を混同しない", () => {
    expect(
      findDataProductForBlog("assembly-answer-chatgpt-5steps")
    ).toMatchObject({
      id: "P-04",
      channel: "note",
      priceYen: 980,
      externalUrl: "https://note.com/stats47/n/n5da8a99b3506",
    });
    expect(findDataProductForBlog("other")).toBeNull();
    expect(findDataProductUseCase("other")).toBeNull();
  });
  it("市区町村ランキングには同じ指標のデータ商品だけを案内する", () => {
    expect(findDataProductForMunicipalityRanking("manufacturing-shipment-amount")).toMatchObject({
      id: "MUNI-MANUFACTURING",
      channel: "note",
      priceYen: 1980,
      externalUrl: "https://note.com/stats47/n/n5d86476e9c73",
    });
    // 重複指標 manufacturing-shipment も同じ商品へ案内する (MUNI-DATA-DEDUP-01 の判断が出るまで)
    expect(findDataProductForMunicipalityRanking("manufacturing-shipment")?.id).toBe("MUNI-MANUFACTURING");
    expect(findDataProductForMunicipalityRanking("total-population")).toBeNull();
  });
  it("CSV を業務に使う人へ、ランキングの分野に合うデータ集を返す", () => {
    expect(findDataProductForRanking("financial-strength-index", "administrativefinancial")?.id).toBe("P-04");
    expect(findDataProductForRanking("rice-consumption-quantity", "agriculture")?.id).toBe("P-14");
    expect(findDataProductForRanking("miso-consumption-expenditure", null)?.id).toBe("P-14");
    expect(findDataProductForRanking("foreign-residents", "international")).toBeNull();
    expect(findDataProductForRanking("total-population", undefined)).toBeNull();
  });
  it("データ集を案内するブログ記事は、残した 1 記事だけにする", () => {
    const product = findDataProductForBlog("assembly-answer-chatgpt-5steps");
    expect(product?.id).toBe("P-04");
    expect(product?.channel).toBe("note");
    expect(findDataProductUseCase("assembly-answer-chatgpt-5steps")).toMatch(/方へ。$/);
    // 4 週でクリックが 0 だった 10 記事の案内は外した (EXP-017・2026-12-05 オーナー決定)。戻すときは実験を立て直す
    const withdrawn = [
      "local-government-debt-burden",
      "local-tax-revenue-gap",
      "aging-solo-living-crisis",
      "health-life-expectancy-structure",
      "rice-harvest-volume-prefecture-gap",
      "farmland-crisis-abandoned-land",
      "automotive-industry-transformation-map",
      "water-sewage-crisis",
      "household-solo-vs-dualincome",
      "noodle-consumption-prefecture-character",
    ];
    for (const slug of withdrawn) {
      expect(findDataProductForBlog(slug), slug).toBeNull();
      expect(findDataProductUseCase(slug), slug).toBeNull();
    }
  });
  it("財政の書籍とデータ集を、商品の詳細で互いに案内する", () => {
    expect(findFiscalCompanionProduct("kindle-k-s1-06")?.id).toBe("P-04");
    expect(findFiscalCompanionProduct("data-p-04")?.id).toBe("K-S1-06");
    expect(findFiscalCompanionProduct("data-p-10")).toBeNull();
  });
  it("公開URLが確定した商品だけを出す", () => {
    const kindle = STOREFRONT_PRODUCTS.filter(
      (product) => product.channel === "kindle"
    );
    const note = STOREFRONT_PRODUCTS.filter(
      (product) => product.channel === "note"
    );

    expect(kindle.length).toBeGreaterThan(0);
    expect(note.length).toBeGreaterThan(0);
    expect(
      kindle.every((product) =>
        /^https:\/\/www\.amazon\.co\.jp\/dp\/[A-Z0-9]+$/.test(
          product.externalUrl
        )
      )
    ).toBe(true);
    expect(
      note.every((product) =>
        /^https:\/\/note\.com\/stats47\/n\/n[a-f0-9]{12}$/.test(product.externalUrl)
      )
    ).toBe(true);
  });

  it("slug・外部URLが重複せず、価格が正数である", () => {
    const slugs = STOREFRONT_PRODUCTS.map((product) => product.slug);
    const urls = STOREFRONT_PRODUCTS.map((product) => product.externalUrl);

    expect(new Set(slugs).size).toBe(slugs.length);
    expect(new Set(urls).size).toBe(urls.length);
    expect(STOREFRONT_PRODUCTS.every((product) => product.priceYen > 0)).toBe(
      true
    );
  });

  it("ブログには実際に収録した販売中のKindle本だけを対応させる", () => {
    expect(
      findKindleProductForBlog("fiscal-health-50years-trend")
    ).toMatchObject({
      id: "K-S1-06",
      channel: "kindle",
    });
    expect(findKindleProductForBlog("not-in-a-book")).toBeNull();
  });

  it("商品slugから詳細を引け、撤退済みと未知の商品はnullになる", () => {
    expect(findStorefrontProduct("data-p-04")).toMatchObject({ id: "P-04" });
    expect(findStorefrontProduct("service-geo-service-01")).toBeNull();
    expect(findStorefrontProduct("unknown")).toBeNull();
  });

  it("note記事IDをGA4標準UTMへ決定的に変換する", () => {
    expect(isValidNoteKey("n68f5e09c8d62")).toBe(true);
    expect(isValidNoteKey("../invalid")).toBe(false);
    expect(buildNoteProductDestination("kindle-k-s1-02", "n68f5e09c8d62")).toBe(
      "/products/kindle-k-s1-02?utm_source=note&utm_medium=referral&utm_campaign=note_product&utm_content=n68f5e09c8d62"
    );
  });

  it("note向けclean URLを検索結果には載せず、転送先への巡回を許可する", async () => {
    const metadata = await generateNoteReferralMetadata({
      params: Promise.resolve({
        slug: "kindle-k-s1-06",
        noteKey: "n68f5e09c8d62",
      }),
    });
    expect(metadata.robots).toMatchObject({
      index: false,
      follow: true,
    });
  });

  it("note向けclean URLは転送先を待たず、この URL 自身に商品のOGPを持つ (noteのカード解決用)", async () => {
    const metadata = await generateNoteReferralMetadata({
      params: Promise.resolve({
        slug: "kindle-k-s1-06",
        noteKey: "n68f5e09c8d62",
      }),
    });
    const product = findStorefrontProduct("kindle-k-s1-06");
    expect(product).not.toBeNull();
    expect(metadata.openGraph?.title).toBe(`${product?.title} | stats47`);
    expect(metadata.openGraph?.description).toBe(product?.description);
    expect(metadata.openGraph?.images).toBeTruthy();
  });

  it("未知slugではOGPを持たずrobotsだけを返す", async () => {
    const metadata = await generateNoteReferralMetadata({
      params: Promise.resolve({ slug: "unknown", noteKey: "n68f5e09c8d62" }),
    });
    expect(metadata).toEqual({ robots: { index: false, follow: true } });
  });
});
