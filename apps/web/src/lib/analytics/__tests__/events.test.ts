import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";

import {
  trackCsvDownload,
  trackCsvDownloadPurpose,
  trackUiInteraction,
  trackReadProgress,
  trackSearchResultClick,
  trackContactClick,
  setDeclaredPurpose,
  trackAffiliateClick,
  trackHomeFeaturedImpression,
  trackHomeFeaturedClick,
  trackRankingView,
  trackYearChange,
  trackAreaTypeChange,
  trackSearch,
  trackSearchNoResults,
  trackShare,
  trackNotFound,
  trackCtaClick,
  productReferralOf,
  trackProductClick,
  trackNavClick,
  trackGeoAnalysisView,
  trackGeoMapInteraction,
  trackGeoRegionSelect,
} from "../events";
import * as events from "../events";

describe("GA4 カスタムイベント", () => {
  const mockGtag = vi.fn();

  beforeEach(() => {
    vi.stubGlobal("window", { gtag: mockGtag, location: { pathname: "/test" } });
    vi.stubGlobal("document", { referrer: "https://example.com" });
    mockGtag.mockClear();
  });

  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it("Geo分析の3イベントが共通識別子と決定的パラメータを送信する", () => {
    const common = {
      analysisId: "m1-analysis-population-2050",
      analysisSlug: "2050-population",
      geography: "prefecture" as const,
      dataVersion: "2050",
    };

    trackGeoAnalysisView(common);
    trackGeoMapInteraction({
      ...common,
      interactionType: "select-prefecture",
      areaCode: "13000",
    });
    trackGeoRegionSelect({ ...common, areaCode: "27000" });
    trackGeoMapInteraction({
      ...common,
      interactionType: "stage-overlap",
      areaCode: "13000",
    });

    expect(mockGtag).toHaveBeenNthCalledWith(1, "event", "geo_analysis_view", {
      analysis_id: "m1-analysis-population-2050",
      analysis_slug: "2050-population",
      geography: "prefecture",
      data_version: "2050",
    });
    expect(mockGtag).toHaveBeenNthCalledWith(
      2,
      "event",
      "geo_map_interaction",
      expect.objectContaining({
        interaction_type: "select-prefecture",
        area_code: "13000",
      })
    );
    expect(mockGtag).toHaveBeenNthCalledWith(
      3,
      "event",
      "geo_region_select",
      expect.objectContaining({ area_code: "27000" })
    );
    // 「比較へ追加」のイベントは呼び出す部品がどのページにも無いので送信関数ごと削除した (2026-10-28)
    expect(Object.keys(events).filter((name) => name.endsWith("CompareAdd"))).toEqual([]);
    expect(mockGtag).toHaveBeenNthCalledWith(
      4,
      "event",
      "geo_map_interaction",
      expect.objectContaining({ interaction_type: "stage-overlap" })
    );
  });

  it("trackCsvDownload がイベントを送信する", () => {
    trackCsvDownload({ rankingKey: "total-population", yearCode: "2023" });

    expect(mockGtag).toHaveBeenCalledWith("event", "file_download", expect.objectContaining({
      file_name: "total-population-2023.csv",
      file_extension: "csv",
    }));
  });

  it("trackCsvDownloadPurpose は用途を固定語彙で送り、個人情報を含めない", () => {
    trackCsvDownloadPurpose({ rankingKey: "total-population", purpose: "work" });

    expect(mockGtag).toHaveBeenCalledWith("event", "csv_download_purpose", {
      ranking_key: "total-population",
      download_purpose: "work",
    });
  });

  it("trackUiInteraction は固定語彙の操作とページ文脈を送る", () => {
    vi.stubGlobal("window", { gtag: mockGtag, location: { pathname: "/ranking/births" } });
    trackUiInteraction({ action: "tab_switch", target: "table" });
    expect(mockGtag).toHaveBeenCalledWith("event", "ui_interaction", {
      ui_action: "tab_switch",
      ui_target: "table",
      content_group: "ranking",
      ranking_key: "births",
    });
  });

  it("trackReadProgress / trackSearchResultClick / trackContactClick がイベントを送る", () => {
    vi.stubGlobal("window", { gtag: mockGtag, location: { pathname: "/blog/x" } });
    trackReadProgress(50);
    expect(mockGtag).toHaveBeenCalledWith("event", "read_progress", { progress: 50, content_group: "blog" });
    trackSearchResultClick({ resultType: "ranking", resultPosition: 3 });
    expect(mockGtag).toHaveBeenCalledWith("event", "search_result_click", { result_type: "ranking", result_position: 3 });
    trackContactClick({ source: "csv-download-survey" });
    expect(mockGtag).toHaveBeenCalledWith("event", "contact_click", expect.objectContaining({ link_position: "csv-download-survey" }));
  });

  it("setDeclaredPurpose はユーザー単位のプロパティとして保存する", () => {
    setDeclaredPurpose("work");
    expect(mockGtag).toHaveBeenCalledWith("set", "user_properties", { declared_purpose: "work" });
  });

  it("trackAffiliateClick がイベントを送信する", () => {
    trackAffiliateClick({ category: "furusato", label: "test-ad", position: "sidebar" });

    expect(mockGtag).toHaveBeenCalledWith("event", "affiliate_click", expect.objectContaining({
      event_category: "affiliate",
    }));
  });

  it("trackRankingView がイベントを送信する", () => {
    trackRankingView({ rankingKey: "gdp", title: "GDP" });

    expect(mockGtag).toHaveBeenCalledWith("event", "ranking_view", expect.objectContaining({
      ranking_key: "gdp",
    }));
  });

  it("trackYearChange がイベントを送信する", () => {
    trackYearChange({ rankingKey: "gdp", fromYear: "2022", toYear: "2023" });

    expect(mockGtag).toHaveBeenCalledWith("event", "year_change", expect.objectContaining({
      from_year: "2022",
      to_year: "2023",
    }));
  });

  it("trackAreaTypeChange がイベントを送信する", () => {
    trackAreaTypeChange({ rankingKey: "gdp", areaType: "city" });

    expect(mockGtag).toHaveBeenCalledWith("event", "area_type_change", expect.objectContaining({
      area_type: "city",
    }));
  });

  it("trackSearch がイベントを送信する", () => {
    trackSearch({ searchTerm: "人口", resultsCount: 10 });

    expect(mockGtag).toHaveBeenCalledWith("event", "search", expect.objectContaining({
      search_term: "人口",
    }));
  });

  it("trackSearchNoResults が検索語を送信する", () => {
    trackSearchNoResults({ searchTerm: "該当なし" });

    expect(mockGtag).toHaveBeenCalledWith("event", "search_no_results", expect.objectContaining({
      search_term: "該当なし",
    }));
  });

  it("trackShare がイベントを送信する", () => {
    trackShare({ method: "twitter" });

    expect(mockGtag).toHaveBeenCalledWith("event", "share", expect.objectContaining({
      method: "twitter",
    }));
  });

  it("trackNotFound がイベントを送信する", () => {
    trackNotFound();

    expect(mockGtag).toHaveBeenCalledWith("event", "page_not_found", expect.objectContaining({
      page_path: "/test",
    }));
  });

  it("trackCtaClick がイベントを送信する (ranking_key 付き)", () => {
    trackCtaClick({
      ctaId: "ranking_to_komuin_ai_guide",
      label: "公務員AI 完全ガイド",
      position: "ranking-footer",
      rankingKey: "active-job-opening-ratio",
    });

    expect(mockGtag).toHaveBeenCalledWith("event", "cta_click", expect.objectContaining({
      event_category: "cta",
      cta_id: "ranking_to_komuin_ai_guide",
      link_position: "ranking-footer",
      ranking_key: "active-job-opening-ratio",
    }));
  });

  it("trackCtaClick は rankingKey 未指定なら ranking_key を含めない", () => {
    trackCtaClick({ ctaId: "generic_cta", label: "CTA", position: "footer" });

    const params = mockGtag.mock.calls[0][2] as Record<string, unknown>;
    expect(params).not.toHaveProperty("ranking_key");
  });

  it("サイト全体のナビは PC の sidebar と Sheet の sidebar-mobile を分けて送る", () => {
    trackNavClick({ label: "ランキング", href: "/ranking", surface: "sidebar" });
    trackNavClick({ label: "ランキング", href: "/ranking", surface: "sidebar-mobile" });

    expect(mockGtag).toHaveBeenNthCalledWith(1, "event", "nav_click", expect.objectContaining({
      nav_label: "ランキング",
      nav_surface: "sidebar",
    }));
    expect(mockGtag).toHaveBeenNthCalledWith(2, "event", "nav_click", expect.objectContaining({
      nav_surface: "sidebar-mobile",
    }));
  });

  it("trackNavClick が /areas の areas_search surface を送信する", () => {
    trackNavClick({
      label: "東京都",
      href: "/areas/13000",
      surface: "areas_search",
    });

    expect(mockGtag).toHaveBeenCalledWith("event", "nav_click", expect.objectContaining({
      event_category: "navigation",
      nav_label: "東京都",
      nav_href: "/areas/13000",
      nav_surface: "areas_search",
    }));
  });

  it("trackNavClick が areas_map / areas_list surface を受け付ける", () => {
    trackNavClick({ label: "大阪府", href: "/areas/27000", surface: "areas_map" });
    trackNavClick({ label: "京都府", href: "/areas/26000", surface: "areas_list" });

    expect(mockGtag).toHaveBeenNthCalledWith(1, "event", "nav_click", expect.objectContaining({
      nav_surface: "areas_map",
    }));
    expect(mockGtag).toHaveBeenNthCalledWith(2, "event", "nav_click", expect.objectContaining({
      nav_surface: "areas_list",
    }));
  });

  it("共通都道府県ナビの配置・導線別 surface を受け付ける", () => {
    trackNavClick({ label: "大阪府", href: "/areas/27000", surface: "home_area_map" });
    trackNavClick({ label: "京都府", href: "/areas/26000", surface: "category_area_list" });

    expect(mockGtag).toHaveBeenNthCalledWith(1, "event", "nav_click", expect.objectContaining({
      nav_surface: "home_area_map",
    }));
    expect(mockGtag).toHaveBeenNthCalledWith(2, "event", "nav_click", expect.objectContaining({
      nav_surface: "category_area_list",
    }));
  });

  // ─── ホーム注目ランキング ───

  it("trackHomeFeaturedImpression が全 parameter を送信する", () => {
    trackHomeFeaturedImpression({
      rankingKey: "annual-sunshine-duration",
      cardVariant: "geographic",
      slot: 1,
      experimentId: "home-featured-v1",
      experimentVariant: "editorial",
    });

    expect(mockGtag).toHaveBeenCalledWith("event", "home_featured_impression", {
      ranking_key: "annual-sunshine-duration",
      card_variant: "geographic",
      slot: 1,
      experiment_id: "home-featured-v1",
      experiment_variant: "editorial",
      link_position: "home_featured",
    });
  });

  it("trackHomeFeaturedClick が採用後の固定 experiment parameter を送信する", () => {
    trackHomeFeaturedClick({
      rankingKey: "total-population",
      cardVariant: "geographic",
      slot: 2,
      experimentId: "home-featured-v1",
      experimentVariant: "editorial",
    });

    expect(mockGtag).toHaveBeenCalledWith("event", "home_featured_click", {
      ranking_key: "total-population",
      card_variant: "geographic",
      slot: 2,
      experiment_id: "home-featured-v1",
      experiment_variant: "editorial",
      link_position: "home_featured",
    });
  });

  it("home featured イベントは gtag 未定義で noop", () => {
    vi.stubGlobal("window", { gtag: undefined });

    trackHomeFeaturedImpression({
      rankingKey: "k", cardVariant: "geographic", slot: 1,
      experimentId: "home-featured-v1", experimentVariant: "editorial",
    });
    trackHomeFeaturedClick({
      rankingKey: "k", cardVariant: "geographic", slot: 1,
      experimentId: "home-featured-v1", experimentVariant: "editorial",
    });
    expect(mockGtag).not.toHaveBeenCalled();
  });

  it("window.gtag が未定義の場合にイベントを送信しない", () => {
    vi.stubGlobal("window", { gtag: undefined });

    trackCsvDownload({ rankingKey: "test", yearCode: "2023" });
    expect(mockGtag).not.toHaveBeenCalled();
  });
  it("productReferralOf は販売先の URL から販売先と販売先の商品 ID だけを取り出し、形が合わなければ null", () => {
    expect(productReferralOf("https://www.amazon.co.jp/dp/B0HF1XFXBY?tag=stats47-22")).toEqual({ destination: "amazon", productId: "B0HF1XFXBY" });
    expect(productReferralOf("https://note.com/stats47/n/ne47eb45f8a15")).toEqual({ destination: "note", productId: "ne47eb45f8a15" });
    expect(productReferralOf("https://note.com/stats47/m/m1b836e4c8dce?utm_source=stats47")).toEqual({ destination: "note", productId: "m1b836e4c8dce" });
    expect(productReferralOf("https://coconala.com/services/4323722")).toBeNull();
    expect(productReferralOf("https://www.amazon.co.jp/s?k=stats47")).toBeNull();
    expect(productReferralOf("https://stats47.jp/products/data-p-04")).toBeNull();
    expect(productReferralOf("not a url")).toBeNull();
  });

  it("trackProductClick は登録対象の 3 パラメータだけを送る", () => {
    trackProductClick({ destination: "amazon", productId: "B0HF1XFXBY", placement: "blog_product" });
    expect(mockGtag).toHaveBeenCalledWith("event", "product_click", {
      product_destination: "amazon",
      product_id: "B0HF1XFXBY",
      link_position: "blog_product",
    });
  });
});
