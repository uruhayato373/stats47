import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, describe, expect, it, vi } from "vitest";

/**
 * MetricSwitcherPanel の契約。
 *
 * 守りたいのは見た目ではなく、この UI を作った理由そのもの:
 *  (a) 全指標を一括取得しない (旧カードグリッドの一括 fetch を置き換えたのが目的)
 *  (b) 一度取った系列を取り直さない
 *  (c) 平均を「全国」と称さない (2026-08-04 の不具合の回帰テスト。呼称は「都道府県平均」)
 *  (d) 県選択かつ 1 本のときだけ全国を破線の比較系列として重ねる
 *  (e) 単位が 2 種なら左右 Y 軸に分ける (2026-08-06 の複数チェック化)
 *  (f) 最後の 1 本は外せない (系列ゼロの空カードを作らせない)
 *  (g) ★47都道府県 (未選択) は「全国」の代役ではない。fetch せず、タイルは実在する
 *      1位県の値をそのまま出す (GEO-SCOPE-SEPARATION-01 WP2)
 *  (h) 値は指標ごとの数値タイル (StatTile)。タイルを押して系列を出し入れする (見本の元の shadcn「Line Chart - Interactive」)。
 *      出典とランキングはタイルごとに出さず、チャートの下の「出典・指標の定義」の Sheet 1 か所にまとめる (2026-10-29)
 */

const { fetchMock } = vi.hoisted(() => ({ fetchMock: vi.fn() }));
vi.mock("../../lib/batched-metric-timeseries", () => ({
  fetchMetricTimeseriesBatched: (...args: unknown[]) => fetchMock(...args),
}));

const { trackNavClickMock } = vi.hoisted(() => ({ trackNavClickMock: vi.fn() }));
vi.mock("@/lib/analytics/events", () => ({
  trackNavClick: (...args: unknown[]) => trackNavClickMock(...args),
}));

/** LineChartClient は dynamic import + D3 なので、渡された lines を JSON で覗ける stub に差し替える */
vi.mock(
  "@/components/stat-charts/components/charts/LineChart/LineChartClient",
  () => ({
    LineChartClient: ({ chartData }: { chartData: unknown }) => (
      <div data-testid="line-chart" data-chart={JSON.stringify(chartData)} />
    ),
  }),
);

import { totalFertilityRate } from "../../../../../../../data/metrics/total-fertility-rate";
import { MetricSwitcherPanel } from "../MetricSwitcherPanel";

import type { MetricKpi, MultiMetricGroup } from "../metric-kpi";

const kpi = (metricKey: string, over: Partial<MetricKpi> = {}): MetricKpi => ({
  metricKey,
  trendDomain: {mode: "extent", padding: 0.08},
  title: `${metricKey} タイトル`,
  unit: "円",
  value: 100,
  rank: null,
  total: 47,
  series: [],
  isLoading: false,
  ...over,
});

const METRICS: MultiMetricGroup = [kpi("wage"), kpi("unemployment"), kpi("job-ratio")];
const LABELS = { wage: "賃金", unemployment: "失業率", "job-ratio": "有効求人倍率" };

/** 系列の選択は数値タイルに重ねた切り替えボタン (押された状態 = aria-pressed) */
function tile(label: RegExp) {
  return screen.getByRole("button", { name: new RegExp(`${label.source}をグラフに表示`) });
}

function toggleTile(label: RegExp) {
  fireEvent.click(tile(label));
}

/** 指標の値は数値タイル (StatTile)。名前で引く */
function valueTile(name: string) {
  const tiles = [...document.querySelectorAll('[data-slot-kind="stat-tile"]')];
  const found = tiles.find((el) => el.querySelector("dt")?.textContent === name);
  if (!found) throw new Error(`数値タイル ${name} が無い`);
  return found as HTMLElement;
}

/** チェック中の指標は「チャートに載っている系列」で観測する */
function chartedKeys(): string[] {
  return readChartData()
    .lines.map((l: { dataKey: string }) => l.dataKey)
    .filter((k: string) => k !== "national");
}

const points = (values: number[]) =>
  values.map((v, i) => ({
    year: `${2020 + i}`,
    yearName: `${2020 + i}年`,
    value: v,
  }));

/** 既定は「県選択時」(東京都) — fetch/chart 系のテストの大半はこの状態を扱う。
 *  47都道府県 (未選択) 固有の契約は別 describe で `selectedPrefectureCode: null` を明示する。 */
function renderPanel(over: Partial<React.ComponentProps<typeof MetricSwitcherPanel>> = {}) {
  return render(
    <MetricSwitcherPanel
      metrics={METRICS}
      tabLabels={LABELS}
      selectedPrefectureCode="13000"
      areaName="東京都"
      {...over}
    />,
  );
}

/** stub に渡った LineChartData を取り出す */
function readChartData() {
  const el = screen.getByTestId("line-chart");
  return JSON.parse(el.getAttribute("data-chart") ?? "{}");
}

beforeEach(() => {
  fetchMock.mockReset();
  trackNavClickMock.mockReset();
  fetchMock.mockResolvedValue({ points: points([1, 2, 3]), source: "national" });
});

describe("MetricSwitcherPanel — 47都道府県 (未選択) の既定表示", () => {
  function renderUnselected(over: Partial<React.ComponentProps<typeof MetricSwitcherPanel>> = {}) {
    return render(
      <MetricSwitcherPanel
        metrics={METRICS}
        tabLabels={LABELS}
        selectedPrefectureCode={null}
        areaName="47都道府県"
        {...over}
      />,
    );
  }

  // 2026-10-31 (オーナー決定): 全国のページは手元の公式の全国の系列で推移を描き、取りに行かない
  // (47 県の平均を全国として描かない。公式の全国の系列が無い指標は線を出さない)
  it("全国のページは時系列を取りに行かず、公式の全国の系列で描く", async () => {
    renderUnselected({
      metrics: [
        kpi("wage", { officialNationalSeries: [2019, 2020, 2021].map((year, i) => ({ year, value: 300 + i })) }),
        kpi("unemployment"),
      ],
    });
    expect(fetchMock).not.toHaveBeenCalled();
    expect(screen.queryByText("推移データがありません")).toBeNull();
  });

  it("全国のページのタイルは全国の値を出し、1 位の県を出さない (2026-10-31)", async () => {
    renderUnselected();
    const wageTile = valueTile("賃金");
    expect(wageTile).toHaveTextContent("100");
    expect(wageTile).not.toHaveTextContent("1位");
  });

  it("「都道府県を選択すると…」の空のカードは出さない", async () => {
    renderUnselected();
    expect(screen.queryByText(/都道府県を選択すると/)).toBeNull();
  });
});

describe("MetricSwitcherPanel — 県選択時の取得の契約", () => {
  it("初期表示で取りに行くのは初期チェック分だけ (自地域+全国。全指標を一括取得しない)", async () => {
    renderPanel();
    await waitFor(() => expect(fetchMock).toHaveBeenCalledTimes(2));
    const requested = fetchMock.mock.calls.map((c) => [c[0], c[1]]);
    expect(requested).toEqual(
      expect.arrayContaining([
        ["wage", "13000"],
        ["wage", "00000"],
      ]),
    );
    // 他 2 指標は 1 度も取りに行っていない
    const requestedKeys = fetchMock.mock.calls.map((c) => c[0]);
    expect(requestedKeys).not.toContain("unemployment");
    expect(requestedKeys).not.toContain("job-ratio");
  });

  it("defaultCheckedKeys のぶんだけ初期取得する (指定した 2 本 × 自地域+全国 = 4 件)", async () => {
    renderPanel({ defaultCheckedKeys: ["unemployment", "job-ratio"] });
    await waitFor(() => expect(fetchMock).toHaveBeenCalledTimes(4));
    const requestedKeys = fetchMock.mock.calls.map((c) => c[0]).sort();
    expect(requestedKeys).toEqual([
      "job-ratio",
      "job-ratio",
      "unemployment",
      "unemployment",
    ]);
    // 未チェックの wage は取りに行かない
    expect(requestedKeys).not.toContain("wage");
  });

  it("metrics に無い defaultCheckedKeys は無視し、全滅したら先頭 1 件に倒す", async () => {
    renderPanel({ defaultCheckedKeys: ["not-in-this-group"] });
    await waitFor(() => expect(fetchMock).toHaveBeenCalledTimes(2));
    const requestedKeys = fetchMock.mock.calls.map((c) => c[0]);
    expect(requestedKeys.every((k) => k === "wage")).toBe(true);
  });

  it("チェック追加はその指標だけ差分取得し、外して戻しても再取得しない (キャッシュ)", async () => {
    renderPanel();
    await waitFor(() => expect(fetchMock).toHaveBeenCalledTimes(2));

    toggleTile(/失業率/);
    await waitFor(() => expect(fetchMock).toHaveBeenCalledTimes(4));
    await waitFor(() => expect(chartedKeys()).toEqual(["wage", "unemployment"]));

    // 外して戻す → 呼び出しは増えない
    toggleTile(/失業率/);
    await waitFor(() => expect(chartedKeys()).toEqual(["wage"]));
    toggleTile(/失業率/);
    await waitFor(() => expect(chartedKeys()).toEqual(["wage", "unemployment"]));
    expect(fetchMock).toHaveBeenCalledTimes(4);
  });

  it("系列の並びはチェックした順ではなく metrics の定義順", async () => {
    renderPanel({ defaultCheckedKeys: ["job-ratio"] });
    await waitFor(() => expect(chartedKeys()).toEqual(["job-ratio"]));
    toggleTile(/賃金/);
    // 後からチェックした wage が定義順で先に来る
    await waitFor(() => expect(chartedKeys()).toEqual(["wage", "job-ratio"]));
  });
});

describe("MetricSwitcherPanel — 最後の 1 本は外せない", () => {
  /**
   * 「系列ゼロにしない」は 2 段で守られている:
   *   (1) toggle の早期 return (押しても state を変えない)
   *   (2) checkedMetrics の導出フォールバック (空なら先頭 1 件に倒す)
   * (2) があるので (1) を外しても系列は消えない。下の描画テストは (2) を見ており、
   * (1) の存在は「ロック済みと読者に分かるか」= 下の affordance テストが見る。
   */
  it("1 本だけのときタイルはロック済みと分かる (aria-disabled + 理由)", async () => {
    renderPanel();
    await waitFor(() => expect(screen.getByTestId("line-chart")).toBeInTheDocument());
    expect(tile(/賃金/)).toHaveAttribute("aria-disabled", "true");
    expect(tile(/賃金/)).toHaveAttribute("title", expect.stringContaining("外せません"));
    expect(valueTile("賃金")).toHaveTextContent("最後の1つは外せません");
    expect(tile(/賃金/)).toHaveAccessibleDescription("最後の1つは外せません");
    // 未チェックのタイルはロックされない
    expect(tile(/失業率/)).not.toHaveAttribute("aria-disabled");
  });

  it("キーボードで系列を追加・解除でき、操作対象のグラフと状態が分かる", async () => {
    const user = userEvent.setup();
    renderPanel();
    const graph = await screen.findByTestId("line-chart");
    const button = tile(/失業率/);
    expect(document.getElementById(button.getAttribute("aria-controls")!)).toContainElement(graph);
    expect(valueTile("失業率")).toHaveTextContent("グラフに追加");
    button.focus();
    await user.keyboard("{Enter}");
    await waitFor(() => expect(chartedKeys()).toEqual(["wage", "unemployment"]));
    expect(button).toHaveFocus();
    expect(button).toHaveAttribute("aria-pressed", "true");
    expect(valueTile("失業率")).toHaveTextContent("グラフから外す");
    await user.keyboard(" ");
    expect(button).toHaveAttribute("aria-pressed", "false");
    expect(chartedKeys()).toEqual(["wage"]);
    expect(trackNavClickMock).toHaveBeenCalledTimes(1);
  });

  it("2 本あるときはどちらもロック表示にならない (ロックが効きすぎていない)", async () => {
    renderPanel({ defaultCheckedKeys: ["wage", "unemployment"] });
    await waitFor(() => expect(chartedKeys()).toEqual(["wage", "unemployment"]));
    expect(tile(/賃金/)).not.toHaveAttribute("aria-disabled");
    expect(tile(/失業率/)).not.toHaveAttribute("aria-disabled");
  });

  it("1 本だけのときチェックを外しても系列は消えない", async () => {
    renderPanel();
    await waitFor(() => expect(chartedKeys()).toEqual(["wage"]));
    toggleTile(/賃金/);
    await waitFor(() => expect(screen.getByTestId("line-chart")).toBeInTheDocument());
    expect(chartedKeys()).toEqual(["wage"]);
    expect(tile(/賃金/)).toHaveAttribute("aria-pressed", "true");
  });

  it("2 本あるときは片方を外せる (ロックが効きすぎていない)", async () => {
    renderPanel({ defaultCheckedKeys: ["wage", "unemployment"] });
    await waitFor(() => expect(chartedKeys()).toEqual(["wage", "unemployment"]));
    toggleTile(/賃金/);
    await waitFor(() => expect(chartedKeys()).toEqual(["unemployment"]));
  });
});

describe("MetricSwitcherPanel — 2 軸 (単位が混在するグループ)", () => {
  it("単位 2 種なら 2 本目の単位を右軸に回し rightUnit を渡す", async () => {
    render(
      <MetricSwitcherPanel
        metrics={[kpi("wage", { unit: "円" }), kpi("ratio", { unit: "倍" })]}
        tabLabels={{ wage: "賃金", ratio: "有効求人倍率" }}
        selectedPrefectureCode="13000"
        areaName="東京都"
        defaultCheckedKeys={["wage", "ratio"]}
      />,
    );
    await waitFor(() => expect(readChartData().lines).toHaveLength(2));
    const data = readChartData();
    expect(data.unit).toBe("円");
    expect(data.rightUnit).toBe("倍");
    expect(data.lines[0].yAxis).toBe("left");
    expect(data.lines[1].yAxis).toBe("right");
  });

  it("合計特殊出生率は出生数と別の軸に載る (単位を持たず、同じ「人」ではない)", async () => {
    // 「人」のままだと出生数と同じ左軸に載り、1.4 前後の線が 70 万前後の線の下で 0 に張り付いていた
    // (/areas/13000/population-dynamics)。2026-11-30 のオーナー判断で単位は出さない (空文字)。
    // 単位は指標の定義から読み、テストに文字列を写さない。
    expect(totalFertilityRate.unit).not.toBe("人");
    render(
      <MetricSwitcherPanel
        metrics={[
          kpi("births", { unit: "人" }),
          kpi("total-fertility-rate", { unit: totalFertilityRate.unit }),
        ]}
        tabLabels={{ births: "出生数", "total-fertility-rate": "合計特殊出生率" }}
        selectedPrefectureCode="13000"
        areaName="東京都"
        defaultCheckedKeys={["births", "total-fertility-rate"]}
      />,
    );
    await waitFor(() => expect(readChartData().lines).toHaveLength(2));
    const data = readChartData();
    expect(data.unit).toBe("人");
    expect(data.rightUnit).toBe(totalFertilityRate.unit);
    expect(data.lines[0].yAxis).toBe("left");
    expect(data.lines[1].yAxis).toBe("right");
  });

  it("出生数と単位が同じ「人」の指標は同じ軸に載る (率の型へ直した理由の対照)", async () => {
    render(
      <MetricSwitcherPanel
        metrics={[kpi("births", { unit: "人" }), kpi("deaths", { unit: "人" })]}
        tabLabels={{ births: "出生数", deaths: "死亡数" }}
        selectedPrefectureCode="13000"
        areaName="東京都"
        defaultCheckedKeys={["births", "deaths"]}
      />,
    );
    await waitFor(() => expect(readChartData().lines).toHaveLength(2));
    expect(readChartData().rightUnit).toBeUndefined();
  });

  it("数値タイルが兆円に寄せた指標は、推移の軸と値も兆円で描く (#1372)", async () => {
    const scale = { unit: "兆円", factor: 1e-6, decimals: 1 };
    fetchMock.mockResolvedValue({ points: points([6_000_000, 7_000_000]), source: "area" });
    render(
      <MetricSwitcherPanel
        metrics={[kpi("shipment", { unit: "百万円", displayScale: scale }), kpi("added", { unit: "百万円", displayScale: scale })]}
        defaultCheckedKeys={["shipment", "added"]}
        tabLabels={{}}
        selectedPrefectureCode="01000"
        areaName="北海道"
      />,
    );
    await waitFor(() => expect(chartedKeys()).toEqual(["shipment", "added"]));
    const data = readChartData();
    expect(data.unit).toBe("兆円");
    expect(data.data.map((row: { shipment: number }) => row.shipment)).toEqual([6, 7]);
  });

  it("同じ軸で寄せ方が違う指標は、元の単位のまま描く (片方だけ倍率が変わらない)", async () => {
    fetchMock.mockResolvedValue({ points: points([6_000_000, 7_000_000]), source: "area" });
    render(
      <MetricSwitcherPanel
        metrics={[kpi("shipment", { unit: "百万円", displayScale: { unit: "兆円", factor: 1e-6, decimals: 1 } }), kpi("small", { unit: "百万円" })]}
        defaultCheckedKeys={["shipment", "small"]}
        tabLabels={{}}
        selectedPrefectureCode="01000"
        areaName="北海道"
      />,
    );
    await waitFor(() => expect(chartedKeys()).toEqual(["shipment", "small"]));
    const data = readChartData();
    expect(data.unit).toBe("百万円");
    expect(data.data[1].shipment).toBe(7_000_000);
  });

  it("単位が 1 種なら右軸を作らない (単軸のまま)", async () => {
    renderPanel({ defaultCheckedKeys: ["wage", "unemployment"] });
    await waitFor(() => expect(readChartData().lines).toHaveLength(2));
    const data = readChartData();
    expect(data.rightUnit).toBeUndefined();
    expect(data.lines.every((l: { yAxis: string }) => l.yAxis === "left")).toBe(true);
  });

  it("`%` と `％` は同じ単位として 1 軸に載せる (全半角で軸を割らない)", async () => {
    render(
      <MetricSwitcherPanel
        metrics={[kpi("gap", { unit: "%" }), kpi("unemp", { unit: "％" })]}
        tabLabels={{ gap: "男女賃金格差", unemp: "失業率" }}
        selectedPrefectureCode="13000"
        areaName="東京都"
        defaultCheckedKeys={["gap", "unemp"]}
      />,
    );
    await waitFor(() => expect(readChartData().lines).toHaveLength(2));
    const data = readChartData();
    expect(data.rightUnit).toBeUndefined();
    expect(data.lines.every((l: { yAxis: string }) => l.yAxis === "left")).toBe(true);
  });

  it("右軸の指標だけを残したら左軸に戻す (目盛りだけの空軸を残さない)", async () => {
    // 全国 (00000) 側は空にして、1本に絞ったときの比較破線 (別テスト対象) を発生させない。
    // このテストの関心は軸割当だけなので、比較線の有無は無関係にする。
    fetchMock.mockImplementation((_key: string, area: string) =>
      Promise.resolve(
        area === "00000"
          ? { points: [], source: "none" }
          : { points: points([1, 2, 3]), source: "area" },
      ),
    );
    render(
      <MetricSwitcherPanel
        metrics={[kpi("wage", { unit: "円" }), kpi("ratio", { unit: "倍" })]}
        tabLabels={{ wage: "賃金", ratio: "有効求人倍率" }}
        selectedPrefectureCode="13000"
        areaName="東京都"
        defaultCheckedKeys={["wage", "ratio"]}
      />,
    );
    await waitFor(() => expect(readChartData().lines).toHaveLength(2));
    toggleTile(/賃金/);
    await waitFor(() => expect(readChartData().lines).toHaveLength(1));
    const data = readChartData();
    expect(data.unit).toBe("倍");
    expect(data.rightUnit).toBeUndefined();
    expect(data.lines[0].yAxis).toBe("left");
  });
});

describe("MetricSwitcherPanel — 年表記が違う指標の突合", () => {
  /**
   * 指標によって yearName が「2020年」と「2020年度」で割れている。
   * ラベルで突き合わせると同じ年が別カテゴリになり、x 軸に "2020年2020年度" と
   * 重なって出たうえ 2 系列が半目盛りずれる (2026-08-06 に labor-wages で実際に出た)。
   * 突合キーは 4 桁の年コードでなければならない。
   */
  const fiscal = (y: number) => ({ year: `${y}`, yearName: `${y}年度`, value: y - 2000 });
  const calendar = (y: number) => ({ year: `${y}`, yearName: `${y}年`, value: (y - 2000) * 10 });

  beforeEach(() => {
    fetchMock.mockImplementation((key: string) =>
      Promise.resolve({
        points:
          key === "wage"
            ? [fiscal(2020), fiscal(2021), fiscal(2022)]
            : [calendar(2020), calendar(2021), calendar(2022)],
        source: "national",
      }),
    );
  });

  it("同じ年は 1 行に統合する (年表記の違いで行が倍にならない)", async () => {
    renderPanel({ defaultCheckedKeys: ["wage", "unemployment"] });
    await waitFor(() => expect(readChartData().lines).toHaveLength(2));
    const rows = readChartData().data;
    expect(rows).toHaveLength(3);
    // 各行が両系列の値を持つ = 同じ x 位置に載っている
    for (const row of rows) {
      expect(typeof row.wage).toBe("number");
      expect(typeof row.unemployment).toBe("number");
    }
  });

  it("x 軸ラベルは編成順で先に来た系列の表記に揃える", async () => {
    renderPanel({ defaultCheckedKeys: ["wage", "unemployment"] });
    await waitFor(() => expect(readChartData().lines).toHaveLength(2));
    // metrics の定義順は wage が先 = 年度表記
    expect(readChartData().data.map((r: { year: string }) => r.year)).toEqual([
      "2020年度",
      "2021年度",
      "2022年度",
    ]);
  });
});

describe("MetricSwitcherPanel — 平均を「都道府県平均」と称す (「全国」ではない)", () => {
  /**
   * このラベリングが実際に効くのは「県を選んでいるが、その県自身の系列が取れない」
   * 退避経路 (国土数値情報など external 種)。県系列があるときは県名 (東京都) が
   * 優先されるので、あえて自地域 (13000) を空にして退避を発生させる。
   */
  it("source=average なら凡例が「都道府県平均」であり「全国」を含まない", async () => {
    fetchMock.mockImplementation((_key: string, area: string) =>
      Promise.resolve(
        area === "00000"
          ? { points: points([1, 2, 3]), source: "average" }
          : { points: [], source: "none" },
      ),
    );
    renderPanel();
    await waitFor(() => expect(screen.getByTestId("line-chart")).toBeInTheDocument());
    expect(readChartData().lines[0].name).toBe("都道府県平均");
    expect(screen.getByRole("status")).toHaveTextContent("賃金は都道府県平均の推移です。");
  });

  it("source=national なら凡例が「全国」", async () => {
    fetchMock.mockImplementation((_key: string, area: string) =>
      Promise.resolve(
        area === "00000"
          ? { points: points([1, 2, 3]), source: "national" }
          : { points: [], source: "none" },
      ),
    );
    renderPanel();
    await waitFor(() => expect(screen.getByTestId("line-chart")).toBeInTheDocument());
    expect(readChartData().lines[0].name).toBe("全国");
  });

  it("複数チェック時も R2 平均の系列は「（平均）」と明示する", async () => {
    fetchMock.mockResolvedValue({ points: [], source: "none" });
    render(
      <MetricSwitcherPanel
        metrics={[
          kpi("a", { series: [{ year: 2020, value: 5 }, { year: 2021, value: 6 }] }),
          kpi("b", { series: [{ year: 2020, value: 7 }, { year: 2021, value: 8 }] }),
        ]}
        tabLabels={{ a: "指標A", b: "指標B" }}
        selectedPrefectureCode="13000"
        areaName="東京都"
        defaultCheckedKeys={["a", "b"]}
      />,
    );
    await waitFor(() => expect(readChartData().lines).toHaveLength(2));
    expect(readChartData().lines.map((l: { name: string }) => l.name)).toEqual([
      "指標A（平均）",
      "指標B（平均）",
    ]);
  });
});

describe("MetricSwitcherPanel — 県選択時の比較系列", () => {
  const prefAndNational = (_key: string, area: string) =>
    Promise.resolve(
      area === "00000"
        ? { points: points([10, 11, 12]), source: "national" }
        : { points: points([1, 2, 3]), source: "area" },
    );

  it("1 本のときは 実線=県 / 破線=全国 の 2 系列になり、比較系列は点を描かない", async () => {
    fetchMock.mockImplementation(prefAndNational);
    renderPanel({ selectedPrefectureCode: "13000", areaName: "東京都" });

    await waitFor(() => expect(readChartData().lines).toHaveLength(2));
    const [primary, comparison] = readChartData().lines;
    expect(primary.name).toBe("東京都");
    expect(primary.strokeDasharray).toBeUndefined();
    expect(comparison.name).toBe("全国");
    expect(comparison.strokeDasharray).toBe("6,4");
    expect(comparison.hidePoints).toBe(true);
  });

  it("2 本以上チェックしたら比較破線は出さない (系列過密を避ける)", async () => {
    fetchMock.mockImplementation(prefAndNational);
    renderPanel({
      selectedPrefectureCode: "13000",
      areaName: "東京都",
      defaultCheckedKeys: ["wage", "unemployment"],
    });
    await waitFor(() => expect(readChartData().lines).toHaveLength(2));
    const lines = readChartData().lines;
    expect(lines.map((l: { dataKey: string }) => l.dataKey)).toEqual([
      "wage",
      "unemployment",
    ]);
    expect(lines.some((l: { strokeDasharray?: string }) => l.strokeDasharray)).toBe(
      false,
    );
    // 凡例は地域名ではなく指標名 (地域は見出しが言う)
    expect(lines.map((l: { name: string }) => l.name)).toEqual(["賃金", "失業率"]);
  });

  it("県選択時は自地域と全国の 2 本を取りに行く", async () => {
    renderPanel({ selectedPrefectureCode: "13000", areaName: "東京都" });
    await waitFor(() => expect(fetchMock).toHaveBeenCalledTimes(2));
    const areas = fetchMock.mock.calls.map((c) => c[1]).sort();
    expect(areas).toEqual(["00000", "13000"]);
  });
});

describe("MetricSwitcherPanel — チャートが空になる指標への退避", () => {
  /**
   * 国土数値情報など e-Stat パラメータを持たない external 種は、県を選ぶと
   * その県の系列が空で返る。旧実装は即「推移データがありません」にしていたが、
   * 全国系列があるならそれを描いた方が水準の文脈が残る。
   */
  it("県系列が空でも全国系列があればそれを描く", async () => {
    fetchMock.mockImplementation((_key: string, area: string) =>
      Promise.resolve(
        area === "00000"
          ? { points: points([10, 11, 12]), source: "national" }
          : { points: [], source: "none" },
      ),
    );
    renderPanel({ selectedPrefectureCode: "13000", areaName: "東京都" });

    await waitFor(() => expect(screen.getByTestId("line-chart")).toBeInTheDocument());
    const { lines } = readChartData();
    expect(lines).toHaveLength(1);
    expect(lines[0].name).toBe("全国");
  });

  it("複数選択した中で描けない指標の名前を明示する", async () => {
    fetchMock.mockImplementation((key: string) =>
      Promise.resolve(key === "wage"
        ? { points: points([10, 11, 12]), source: "area" }
        : { points: [], source: "none" }),
    );
    renderPanel({ defaultCheckedKeys: ["wage", "unemployment"] });
    expect(await screen.findByRole("status")).toHaveTextContent("失業率の推移データはありません。");
    await waitFor(() => expect(chartedKeys()).toEqual(["wage"]));
  });

  it("読めなかったときは「データがありません」と書かない", async () => {
    fetchMock.mockResolvedValue({ points: [], source: "none", unavailable: true });
    renderPanel({ selectedPrefectureCode: "13000", areaName: "東京都" });
    expect(await screen.findByText(/推移データを読み込めませんでした/)).toBeInTheDocument();
    expect(screen.queryByText(/推移データがありません/)).toBeNull();
  });

  it("県系列も全国系列も空なら空状態を出す", async () => {
    fetchMock.mockResolvedValue({ points: [], source: "none" });
    renderPanel({ selectedPrefectureCode: "13000", areaName: "東京都" });
    await waitFor(() =>
      expect(screen.getByText(/推移データがありません/)).toBeInTheDocument(),
    );
  });

  /**
   * 単年しか調査されていない指標 (鉄道駅数=2024年のみ 等) は、データが欠けているのでは
   * なく推移そのものが存在しない。取得失敗と同じ文面にすると読者が区別できない。
   */
  it("単年しかない指標は「単年データ」と理由を書く (取得失敗と区別する)", async () => {
    fetchMock.mockResolvedValue({ points: points([42]), source: "national" });
    renderPanel();

    await waitFor(() =>
      expect(screen.getByText(/2020年の単年データのため/)).toBeInTheDocument(),
    );
    // 汎用文言に潰していないこと
    expect(screen.queryByText("推移データがありません")).toBeNull();
    // チャート枠は出さない
    expect(screen.queryByTestId("line-chart")).toBeNull();
  });

  it("単年のときも重複するカード説明を追加しない", async () => {
    fetchMock.mockResolvedValue({ points: points([42]), source: "national" });
    renderPanel();
    await waitFor(() =>
      expect(screen.getByText(/2020年の単年データのため/)).toBeInTheDocument(),
    );
    expect(screen.queryByText("2020年時点の値")).toBeNull();
  });
});

describe("MetricSwitcherPanel — 指数系は全国比較線を出さない", () => {
  /**
   * 「全国=100」の地域差指数は全国が定義上どの年も 100。比較線を引くと
   * 情報ゼロの水平線が縦軸を占有し、県の変化が読みにくくなる。
   */
  it("unit が「(全国=100)」なら県選択時も比較破線を描かない", async () => {
    fetchMock.mockImplementation((_key: string, area: string) =>
      Promise.resolve(
        area === "00000"
          ? { points: points([100, 100, 100]), source: "national" }
          : { points: points([98, 99, 101]), source: "area" },
      ),
    );
    render(
      <MetricSwitcherPanel
        metrics={[kpi("cpi", { unit: "(全国=100)" }), kpi("other", { unit: "円" })]}
        tabLabels={{ cpi: "総合", other: "別指標" }}
        selectedPrefectureCode="13000"
        areaName="東京都"
        defaultCheckedKeys={["cpi"]}
      />,
    );
    await waitFor(() => expect(screen.getByTestId("line-chart")).toBeInTheDocument());
    const { lines } = readChartData();
    expect(lines).toHaveLength(1);
    expect(lines[0].name).toBe("東京都");
  });

  it("通常の単位なら比較破線を描く (抑制が効きすぎていない)", async () => {
    fetchMock.mockImplementation((_key: string, area: string) =>
      Promise.resolve(
        area === "00000"
          ? { points: points([10, 11, 12]), source: "national" }
          : { points: points([1, 2, 3]), source: "area" },
      ),
    );
    render(
      <MetricSwitcherPanel
        metrics={[kpi("wage", { unit: "円" }), kpi("other", { unit: "倍" })]}
        tabLabels={{ wage: "賃金", other: "別指標" }}
        selectedPrefectureCode="13000"
        areaName="東京都"
        defaultCheckedKeys={["wage"]}
      />,
    );
    await waitFor(() => expect(readChartData().lines).toHaveLength(2));
  });
});

describe("MetricSwitcherPanel — カード見出しと回遊と計測", () => {
  it("値は指標ごとの数値タイルを数値タイルの格子に並べ、タイルを押して系列を選ぶ", async () => {
    renderPanel();
    await waitFor(() => expect(screen.getByTestId("line-chart")).toBeInTheDocument());
    const grid = document.querySelector('[data-slot-kind="stat-tile-grid"]');
    expect(grid?.querySelectorAll('[data-slot-kind="stat-tile"]')).toHaveLength(3);
    // 県を選んでいるので値はその県の値 (100)。タイルごとに押せる切り替えボタンがあり、別の凡例の一覧は持たない
    expect(valueTile("賃金")).toHaveTextContent("100");
    expect(screen.getAllByRole("button", { pressed: true }).length + screen.getAllByRole("button", { pressed: false }).length).toBe(3);
    expect(screen.queryByRole("list", { name: "グラフに表示する指標" })).toBeNull();
    expect(screen.queryByRole("checkbox")).toBeNull();
  });

  it("title を渡すとカード見出しになる (グループ名)", async () => {
    renderPanel({ title: "賃金の水準" });
    await waitFor(() => expect(screen.getByText("賃金の水準")).toBeInTheDocument());
  });

  it("title 未指定なら代表指標の見出しを読み上げ用だけに残す", async () => {
    renderPanel();
    await waitFor(() => {
      expect(screen.getByRole("heading", { name: "wage タイトル" })).toHaveClass("sr-only");
    });
  });

  it("出典とランキングはタイルごとに出さず、チャートの下の Sheet 1 か所から全指標へ辿れる", async () => {
    renderPanel({ defaultCheckedKeys: ["unemployment", "job-ratio"] });
    await waitFor(() => expect(screen.getByTestId("line-chart")).toBeInTheDocument());
    for (const name of ["賃金", "失業率", "有効求人倍率"]) {
      expect(valueTile(name).querySelector('a[href^="/ranking/"]')).toBeNull();
    }
    const sources = screen.getByRole("button", { name: "出典・指標の定義" });
    expect(sources).toHaveTextContent("出典・指標の定義");
    fireEvent.click(sources);
    expect(trackNavClickMock).not.toHaveBeenCalled();
    const sheet = await screen.findByRole("dialog");
    for (const [key, name] of Object.entries(LABELS)) {
      expect(sheet.querySelector(`a[href="/ranking/${key}"]`)).toHaveAccessibleName(`${name}の定義・ランキングを見る`);
    }
  });

  it("チェック ON で nav_click を theme_kpi_switcher surface として送る", async () => {
    renderPanel();
    toggleTile(/失業率/);
    await waitFor(() => expect(trackNavClickMock).toHaveBeenCalled());
    expect(trackNavClickMock).toHaveBeenCalledWith({
      label: "unemployment",
      href: "/ranking/unemployment",
      surface: "theme_kpi_switcher",
    });
  });

  it("チェック OFF では nav_click を送らない (関心の表明ではない)", async () => {
    renderPanel({ defaultCheckedKeys: ["wage", "unemployment"] });
    await waitFor(() => expect(chartedKeys()).toEqual(["wage", "unemployment"]));
    trackNavClickMock.mockReset();
    toggleTile(/失業率/);
    await waitFor(() => expect(chartedKeys()).toEqual(["wage"]));
    expect(trackNavClickMock).not.toHaveBeenCalled();
  });
});

describe('監査後の表示契約', () => {
  it('第三の単位を左軸に押し込まない', async () => {
    renderPanel({ metrics: [kpi('wage', { unit: '円' }), kpi('unemployment', { unit: '%' }), kpi('job-ratio', { unit: '倍' })], defaultCheckedKeys: ['wage', 'unemployment'] });
    await waitFor(() => expect(chartedKeys()).toEqual(['wage', 'unemployment']));
    toggleTile(/有効求人倍率/);
    expect(tile(/有効求人倍率/)).toHaveAttribute('aria-disabled', 'true');
    expect(valueTile('有効求人倍率')).toHaveTextContent('単位は2種類まで');
    expect(tile(/有効求人倍率/)).toHaveAccessibleDescription('単位は2種類まで');
    expect(trackNavClickMock).not.toHaveBeenCalled();
    expect(chartedKeys()).toEqual(['wage', 'unemployment']);
  });
  it('章の詳細図が同じ系列を示す場合、タイルから二重fetchしない', async () => {
    renderPanel({ summaryOnly: true });
    expect(fetchMock).not.toHaveBeenCalled();
    expect(screen.queryByTestId('line-chart')).not.toBeInTheDocument();
    expect(valueTile('賃金')).toHaveTextContent('100');
    // 推移を描かないのでタイルは切り替えボタンにならず、出典は同じ章の詳細図の下に任せる
    expect(screen.queryByRole('button', { pressed: true })).toBeNull();
    expect(screen.queryByRole('button', { name: '出典・指標の定義' })).toBeNull();
  });
});
