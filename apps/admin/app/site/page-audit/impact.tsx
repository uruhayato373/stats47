import Link from "next/link";
import { CONTENT_GROUPS, type ContentGroup } from "../../../../web/src/lib/analytics/page-context";
import { Button, Input, NativeSelect, buttonVariants } from "@stats47/components";
import { Cell, DataTable, Row } from "@/components/admin-ui";
import { Section } from "@/components/layout-primitives";
import { ErrorNote } from "@/components/ops/primitives";
import { auditImpact } from "@/lib/server/page-audit";
import { hasError } from "@/lib/server/state-io";

const devices: Record<string, string> = {
  "High-end mobile devices": "スマートフォン",
  Desktop: "パソコン",
  Tablets: "タブレット",
  "Connected TV": "テレビ",
};

const screens: Record<ContentGroup, string> = {
  home: "ホーム",
  ranking: "都道府県ランキング",
  ranking_index: "ランキング一覧",
  municipality_ranking: "市区町村ランキング",
  municipality_index: "市区町村一覧",
  municipality_theme: "市区町村テーマ",
  theme: "テーマ",
  theme_index: "テーマ一覧",
  area: "都道府県",
  area_theme: "都道府県テーマ",
  area_index: "都道府県一覧",
  city: "市区町村",
  blog: "ブログ記事",
  blog_index: "ブログ一覧",
  tag: "タグ",
  survey: "調査",
  survey_index: "調査一覧",
  category: "カテゴリ",
  geo: "地域分析",
  japan: "全国",
  product: "商品",
  search: "検索",
  other: "その他",
};

type Metric = number | null | undefined;
const format = (v: Metric) => (v == null ? "—" : v.toLocaleString("ja-JP", { maximumFractionDigits: 1 }));
const rpm = (v: { yen: number; pv: number } | null) => (v?.pv ? (v.yen * 1000) / v.pv : null);

function Compare({ label, a, b }: { label: string; a: Metric; b: Metric }) {
  const diff = a != null && b != null ? b - a : null;
  return (
    <Row>
      <Cell>{label}</Cell>
      <Cell nowrap>{format(a)}</Cell>
      <Cell nowrap>{format(b)}</Cell>
      <Cell nowrap>
        {diff !== null && diff > 0 ? "+" : ""}
        {format(diff)}
      </Cell>
    </Row>
  );
}

export function Impact({ release = "", platform = "", group = "", followUp = false }: { release?: string; platform?: string; group?: string; followUp?: boolean }) {
  const data = auditImpact(release, platform, group, followUp);
  const reset = (
    <Link href="/site/page-audit?tab=impact" className={buttonVariants({ variant: "outline", size: "sm" })}>
      直近の比較に戻す
    </Link>
  );
  if (hasError(data))
    return (
      <>
        <ErrorNote error={data.error} />
        {reset}
      </>
    );
  const { before, after } = data;
  const title = release ? (followUp ? "公開前4週間と公開後5〜8週目" : "公開前後の28日間") : "直近28日間とその前の28日間";
  const first = release ? "公開前" : "前期";
  const second = release ? (followUp ? "公開後5〜8週" : "公開後1〜4週") : "直近";
  const cards=[...new Set([...(before.cards??[]),...(after.cards??[])].map(r=>r.key))].sort();
  const columns = ["指標", first, second, "差"];
  const actions = new Map<string, number[]>();
  [before, after].forEach((period, index) => {
    for (const row of period.actionRows) {
      const action = row.ui_action === "detail_open" && row.ui_target
        ? `detail_open_${row.ui_target}` : String(row.ui_action);
      const pair = actions.get(action) ?? [];
      pair[index] = (pair[index] ?? 0) + Number(row.eventCount);
      actions.set(action, pair);
    }
  });
  const labels: Record<string, string> = {
    year_change: "年を変更",
    color_view_change: "地図の色分けを変更",
    tab_switch: "タブを切り替え",
    detail_open: "詳細を開く",
    detail_open_search: "地域選択から詳細を開く",
    detail_open_map: "地図から詳細を開く",
    detail_open_table: "表から詳細を開く",
    region_select: "地域を選択",
    basis_change: "比較基準を変更",
  };
  return (
    <>
      <Section
        title={title}
        note="公開日を含む日曜〜土曜は除外します。流入元や広告単価、計測対象の変更も影響するため、差だけでは改善の効果を断定できません。"
      >
        <form method="get" className="flex flex-wrap items-end gap-3">
          <input type="hidden" name="tab" value="impact" />
          <label className="text-sm">
            本番公開日（任意）
            <Input name="release" type="date" defaultValue={release} />
          </label>
          <div className="text-sm">
            <label htmlFor="post-period">公開日指定時の比較先</label>
            <NativeSelect id="post-period" name="period" defaultValue={followUp ? "second" : "first"}>
              <option value="first">翌週から4週間</option>
              <option value="second">5〜8週目の4週間</option>
            </NativeSelect>
          </div>
          <div className="text-sm">
            <label htmlFor="ad-platform">広告の端末</label>
            <NativeSelect id="ad-platform" name="platform" defaultValue={platform}>
              <option value="">全端末</option>
              {data.platforms.map((d) => (
                <option key={d} value={d}>
                  {devices[d] ?? d}
                </option>
              ))}
            </NativeSelect>
          </div>
          <div className="text-sm">
            <label htmlFor="ga4-group">GA4の対象画面</label>
            <NativeSelect id="ga4-group" name="group" defaultValue={group}>
              <option value="">全画面</option>
              {CONTENT_GROUPS.map((key) => (
                <option key={key} value={key}>
                  {screens[key]}
                </option>
              ))}
            </NativeSelect>
          </div>
          <Button type="submit" size="sm">
            比較する
          </Button>
          {reset}
          <Link className="text-sm underline" href="/strategy/effects">
            施策の記録を確認
          </Link>
          <Link className="text-sm underline" href="/strategy/revenue">掲載面別の収益</Link>
          <Link className="text-sm underline" href="/plan/reviews/analyses?domain=site">サイトの分析記録</Link>
        </form>
        <div className="flex flex-wrap gap-x-6 gap-y-1 text-sm">
          <span>
            {first}　{before.start} 〜 {before.end}
          </span>
          <span>
            {second}　{after.start} 〜 {after.end}
          </span>
        </div>
      </Section>
      <Section
        title={`AdSense · 全画面 · ${devices[platform] ?? (platform || "全端末")}`}
        note="全地域の推定収益です。ページRPMは同期間の推定収益 ÷ AdSenseのPV × 1,000。4週がそろわない期間や分母が0の指標は「—」です。"
      >
        <DataTable columns={columns}>
          <Compare
            label="計測できた週数（全4週）"
            a={before.weekly.filter((w) => w.values).length}
            b={after.weekly.filter((w) => w.values).length}
          />
          <Compare label="推定収益（円）" a={before.totals?.yen} b={after.totals?.yen} />
          <Compare label="PV" a={before.totals?.pv} b={after.totals?.pv} />
          <Compare label="ページRPM（円）" a={rpm(before.totals)} b={rpm(after.totals)} />
        </DataTable>
      </Section>
      <Section
        title={`GA4 · ${screens[group as ContentGroup] ?? "全画面"} · 日本国内の全端末`}
        note="操作は延べ回数です。サイト内に参照元を持つ内部遷移は全画面の選択時のみ表示します。対象の行がない操作や期間を確認できない値は「—」です。"
      >
        <DataTable columns={columns}>
          <Compare label="国内PV" a={before.pv} b={after.pv} />
          {!group && <Compare label="内部遷移（PV）" a={before.transitions} b={after.transitions} />}
          <Compare label="操作回数" a={before.actions} b={after.actions} />
          <Compare label="1,000 PVあたりの操作回数" a={before.actionsPer1000} b={after.actionsPer1000} />
          {(!group || group === "ranking" || before.opensPer1000 != null || after.opensPer1000 != null) && (
            <Compare label="1,000 PVあたりの詳細表示（全経路）" a={before.opensPer1000} b={after.opensPer1000} />
          )}
          {(!group || group.includes("theme")) && (
            <>
              <Compare label="テーマのグラフに指標を追加（別集計）" a={before.metricSwitches} b={after.metricSwitches} />
              <Compare label="1,000 PVあたりの指標追加" a={before.switchesPer1000} b={after.switchesPer1000} />
            </>
          )}
          {[...actions].map(([key, pair]) => (
            <Compare key={key} label={labels[key] ?? key} a={pair[0]} b={pair[1]} />
          ))}
        </DataTable>
      </Section>
      <Section id="cards" title="関連記事カードの表示とクリック" note="国内GA4。画面の絞り込みを適用し、掲載位置・型・端末が同じ行を比較します。率はクリック回数÷表示回数。行の欠測や表示0件では率を出しません。">
        {cards.length ? <DataTable columns={["掲載位置 / 型 / 端末",first+" 表示",first+" クリック",first+" 率",second+" 表示",second+" クリック",second+" 率","差（ポイント）"]}>
          {cards.map(key=>{
            const a=before.cards?.find(r=>r.key===key), b=after.cards?.find(r=>r.key===key);
            const rate=(v:Metric)=>v==null?"—":v.toFixed(2)+"%";
            return <Row key={key}><Cell>{key}</Cell><Cell>{format(a?.shown)}</Cell><Cell>{format(a?.clicks)}</Cell><Cell>{rate(a?.rate)}</Cell><Cell>{format(b?.shown)}</Cell><Cell>{format(b?.clicks)}</Cell><Cell>{rate(b?.rate)}</Cell><Cell>{a?.rate!=null && b?.rate!=null?(b.rate-a.rate).toFixed(2):"—"}</Cell></Row>
          })}
        </DataTable> : <p>比較対象のカードの計測記録がありません。</p>}
        <Link className="text-sm underline" href="/strategy/effects?id=RELATED-ARTICLES-EFFECT-01">改善の判定条件を見る</Link>
      </Section>
      <Section title="週ごとの広告実績">
        <DataTable columns={["区分", "集計期間", "推定収益（円）", "PV", "ページRPM（円）"]}>
          {[...before.weekly, ...after.weekly].reverse().map((w) => (
            <Row key={w.week}>
              <Cell>{w.from >= after.start ? second : first}</Cell>
              <Cell nowrap>
                {w.from} 〜 {w.to}
              </Cell>
              <Cell>{format(w.values?.yen)}</Cell>
              <Cell>{format(w.values?.pv)}</Cell>
              <Cell>{format(rpm(w.values))}</Cell>
            </Row>
          ))}
        </DataTable>
      </Section>
    </>
  );
}
