import Link from "next/link";
import { Button, Collapsible, CollapsibleContent, CollapsibleTrigger, Input, NativeSelect } from "@stats47/components";
import { SITE } from "@stats47/types";
import { Cell, DataTable, Row, StatCard, StatusBadge } from "@/components/admin-ui";
import { Grid, Section, Stack } from "@/components/layout-primitives";
import { PageHeading } from "@/components/ops/primitives";
import { indexCoverage, stale } from "@/lib/server/index-coverage";
import { datasetPath } from "../../../../../config/datasets.mjs";

export const dynamic = "force-dynamic";
export const metadata = { title: "検索インデックス — stats47 admin" };

const PAGE = "/site/index-coverage";
const num = (n?: number | null) => n == null ? "—" : n.toLocaleString("ja-JP");
const link = "underline underline-offset-4 break-all";
const filters = { all: "追跡対象すべて", fixed: "毎週の固定対象", missing: "検出・未登録", crawled: "クロール済み・未登録", unknown: "Google未認識", indexed: "登録済み", skipped: "未検査・取得失敗" };
const sourceLabels: Record<string, string> = { ranking: "追跡中", repaired: "ソフト404修正済み", "not-found-404": "404", "soft-404": "ソフト404", "server-error-5xx": "5xx" };

export default async function Page({ searchParams }: { searchParams: Promise<Record<string, string | undefined>> }) {
  const { repairs, period, submitted, auth, overview, legacy, watch, latest, previous, change, fixedCount, rows, issues, rechecked } = indexCoverage();
  const end = submitted.at(-1), prev = submitted.at(-2);
  const all = overview?.index_status;
  const live = watch.live;
  const params = await searchParams;
  const group = typeof params.group === "string" && Object.hasOwn(filters, params.group) ? params.group : "all";
  const q = typeof params.q === "string" ? params.q.trim() : "";
  const found = rows.filter(r => {
    if (!r.path.includes(q)) return false;
    switch (group) {
      case "fixed": return r.fixed;
      case "missing": return r.state.startsWith("検出");
      case "crawled": return r.state.startsWith("クロール済");
      case "unknown": return r.state.includes("認識されていません");
      case "indexed": return r.indexed;
      case "skipped": return ["今回未検査", "検査エラー"].includes(r.state);
      default: return true;
    }
  });
  const size = 25, pages = Math.max(1, Math.ceil(found.length / size));
  const page = Math.min(pages, Math.max(1, Math.floor(Number(params.page) || 1)));
  const href = (n: number) => PAGE + "?" + new URLSearchParams({ group, q, page: String(n) }) + "#urls";
  return (
    <Stack gap="lg">
      <PageHeading title="検索インデックス" source={datasetPath("gsc.coverage-submitted") + " ・ " + datasetPath("gsc.index-watch")}>
        Search Console の送信済みページ、サイト全体、個別のURL検査を分けて表示します。公開ページの検査だけではGoogleへの登録は確定しません。
      </PageHeading>
      <div className="flex flex-wrap items-center gap-2 text-sm">
        <StatusBadge tone={stale(end?.day) ? "warn" : "good"}>{stale(end?.day) ? "送信済みの集計は更新待ち" : "送信済みの集計は8日以内"}</StatusBadge>
        {auth?.status === "failed" && <Link className={link} href="/ops/auth">
          {new Date(auth.observedAt).toLocaleDateString("ja-JP", { timeZone: "Asia/Tokyo" })} の取得失敗（{auth.code === "auth_required" ? "再ログインが必要" : auth.code}）
        </Link>}
        <span>最終取得 {end?.day ?? "未取得"}</span>
      </div>
      <Grid min="sm">
        <StatCard label="送信済み登録率" value={end?.rate ?? "—"} sub={prev ? "前回 " + prev.rate : "比較待ち"} />
        <StatCard label="送信済み・登録済み" value={num(end?.indexed)} sub={end?.day} />
        <StatCard label="送信済み・未登録" value={num(end?.missing)} sub={prev ? "前回 " + num(prev.missing) + " 件" : "比較待ち"} />
        <StatCard label="公開状態の要確認" value={live ? issues.length : "—"} sub={live ? live.day + " 検査 " + live.checks.length + " 件" : "未検査"} tone={!live || stale(live.day) || issues.length ? "warn" : "good"} />
      </Grid>
      <Section title="送信済みページの未登録理由" note="理由別の合計と未登録総数に差があるときは差分をそのまま表示します。空欄や未取得はゼロに含めません。">
        {end && <p className="text-sm">集計対象日　前回 {prev?.asOf ?? "記録なし"} ／ 今回 {end.asOf ?? "記録なし"}。表の日付は取得日です。</p>}
        {end ? <DataTable columns={["理由", prev?.day ?? "前回", end.day, "増減", "前回の検証", "今回の検証"]}>
          {end.counts.map(({ label, value }, i) => {
            const before = prev?.counts[i]?.value;
            const delta = value == null || before == null ? null : value - before;
            return <Row key={label}><Cell>{label}</Cell><Cell>{num(before)}</Cell><Cell>{num(value)}</Cell>
              <Cell>{delta != null && delta > 0 ? "+" : ""}{num(delta)}</Cell>
              <Cell>{prev?.counts[i]?.validation ?? "—"}</Cell><Cell>{end.counts[i].validation ?? "—"}</Cell></Row>;
          })}
          <Row><Cell>総数と内訳の差</Cell><Cell>{num(prev?.remainder)}</Cell><Cell>{num(end.remainder)}</Cell><Cell>—</Cell><Cell>—</Cell><Cell>—</Cell></Row>
        </DataTable> : <p>取得できた週がありません。</p>}
      </Section>
      <Section title="サイト全体と過去の404" note="404・410で削除済みのURLや転送元は、Googleが再確認する間もレポートに残ることがあります。移転先が正しいか、現行リンクが残っていないかを確認します。">
        <p className="text-sm">全体の未登録 {num(all?.not_indexed)} 件（{all?.date ?? "未取得"}）。送信済み以外の旧URLや配布ファイルも含みます。{stale(all?.date) && " 集計の更新待ちです。"}</p>
        <p className="text-sm">Googleが404と報告した標本 {num(legacy.size)} 件の応答。取得 {legacy.source}、HTTP検査 {legacy.dates[0]}{legacy.dates.length > 1 && " 〜 " + legacy.dates.at(-1)}。</p>
        <DataTable columns={["410 削除済み", "404", "転送", "200", "応答不明"]}>
          <Row>{[legacy.gone, legacy.missing, legacy.redirected, legacy.ok, legacy.unknown].map((n, i) => <Cell key={i}>{num(n)}</Cell>)}</Row>
        </DataTable>
        <p className="text-sm">クロール済み未登録の標本 {num(legacy.crawled)} 件中、配布用ファイルなどの検索対象外は {num(legacy.resources)} 件です。標本の割合は全体に適用できません。</p>
      </Section>
      <Section title="同じURLで比較">
        <p className="text-sm">{change && change.matched ? `${previous} → ${latest} の両方で検査できた ${change.matched} 件中、新たに登録 ${change.gained} 件、登録から外れたもの ${change.lost} 件。` : "比較できる共通URLがありません。"}{stale(latest) && " URL検査の更新待ちです。"}</p>
        <p className="text-sm">{watch.baseline} に未登録だったランキング {rows.length} 件を追跡。そのうち {fixedCount} 件を毎週検査します。固定分がそろった回だけを比較してください。</p>
        <DataTable columns={["URL検査日", "固定分の登録 / 検査", "追跡全体の登録 / 検査", "未検査・検査失敗"]}>
          {watch.history.slice(-8).reverse().map(h => <Row key={h.day}><Cell>{h.day}</Cell>
            <Cell>{num(h.fixedIndexed)} / {num(h.fixedChecked)} {h.fixedChecked !== fixedCount && <StatusBadge tone="warn">不完全</StatusBadge>}</Cell>
            <Cell>{num(h.indexed)} / {num(h.checked)}</Cell><Cell>{rows.length - h.checked}</Cell></Row>)}
        </DataTable>
      </Section>
      <Section title="公開中のページを再確認" count={issues.length}>
        {live ? <p className="text-sm">{live.day} のサイトマップ {num(live.sitemapSize)} 件と照合。ランキングとソフト404修正分に加え、{live.queueDate} の404・ソフト404・5xxのうち掲載中の {rechecked.length} 件を検査。{stale(live.day) && " 検査結果は更新待ちです。"}</p> : <p>未検査です。</p>}
        {!!issues.length && <DataTable columns={["URL", "元の分類", "確認点"]}>
          {issues.map(r => <Row key={r.path}><Cell><a className={link} href={SITE.origin + r.path}>{r.path}</a></Cell><Cell>{sourceLabels[r.source]}</Cell><Cell>{r.issues.join("・")}</Cell></Row>)}
        </DataTable>}
        {rechecked.length > 0 && <Collapsible>
          <CollapsibleTrigger className="cursor-pointer text-sm underline">過去にエラーのあった現行URLを表示（{rechecked.length} 件）</CollapsibleTrigger>
          <CollapsibleContent>
            <DataTable columns={["現行URL", "過去の分類", "今回のHTTP", "確認点"]}>
              {rechecked.map(r => <Row key={r.path}><Cell><a className={link} href={SITE.origin + r.path}>{r.path}</a></Cell>
                <Cell>{sourceLabels[r.source]}</Cell><Cell>{r.status || "取得不能"}</Cell><Cell>{r.issues.join("・") || "なし"}</Cell></Row>)}
            </DataTable>
          </CollapsibleContent>
        </Collapsible>}
      </Section>
      {repairs.length > 0 && <Section title="ソフト404の修正後" count={repairs.length}>
        <p className="text-sm">修正後の再クロールと登録を確認できたのは {repairs.filter(r => r.confirmed).length} 件です。両方を確認するまで週次検査を続けます。</p>
        <Collapsible>
          <CollapsibleTrigger className="cursor-pointer text-sm underline">修正日とURLごとの確認状況を表示</CollapsibleTrigger>
          <CollapsibleContent>
            <DataTable columns={["URL", "修正日", "公開検査", "URL検査日", "最終クロール", "Googleの判定"]}>
              {repairs.map(r => <Row key={r.path}><Cell><a className={link} href={SITE.origin + r.path}>{r.path}</a></Cell>
                <Cell>{r.deployed.slice(0, 10)}</Cell><Cell>{r.check ? r.check.issues.join("・") || "200・正規URL一致" : "未検査"}</Cell>
                <Cell>{r.day ?? "—"}</Cell><Cell>{r.crawl?.slice(0, 10) || "—"}</Cell><Cell>{r.state || "検査待ち"}</Cell></Row>)}
            </DataTable>
          </CollapsibleContent>
        </Collapsible>
      </Section>}
      <Section id="urls" title="追跡中のランキング" count={found.length}>
        <p className="text-sm">{period ? `検索表示・クリックは ${period.periodStart} 〜 ${period.periodEnd} の集計です。「—」は記録がありません。` : "検索実績の対象期間は未取得です。"}{period && period.periodEnd < watch.baseline && " 追跡開始より前の実績です。"}</p>
        <form key={group + ":" + q} action={PAGE + "#urls"} className="flex flex-wrap gap-2">
          <NativeSelect name="group" defaultValue={group} aria-label="検査結果">{Object.entries(filters).map(([id, label]) => <option key={id} value={id}>{label}</option>)}</NativeSelect>
          <Input name="q" aria-label="URLを検索" placeholder="URLの一部" defaultValue={q} className="w-60" />
          <Button type="submit" variant="outline">絞り込む</Button><Link className="self-center text-sm underline" href={PAGE + "#urls"}>解除</Link>
        </form>
        {found.length ? <DataTable columns={["ランキング", "開始時", latest ?? "最新検査", "最終クロール", "公開検査", "検索表示", "クリック"]}>
          {found.slice((page - 1) * size, page * size).map(r => <Row key={r.path}>
            <Cell>{r.fixed && <StatusBadge tone="info">固定</StatusBadge>} <a className={link} href={r.url}>{r.path.slice(9)}</a></Cell>
            <Cell>{r.initial}</Cell><Cell>{r.state}</Cell><Cell nowrap>{r.crawl}</Cell>
            <Cell>{r.check ? r.check.issues.join("・") || "200・正規URL一致" : "未検査"}</Cell>
            <Cell>{num(r.traffic?.impressions)}</Cell><Cell>{num(r.traffic?.clicks)}</Cell>
          </Row>)}
        </DataTable> : <p>該当するURLはありません。</p>}
        <nav className="flex justify-center gap-4 text-sm" aria-label="URL一覧のページ">
          {page > 1 && <Link href={href(page - 1)} className={link}>前へ</Link>}{page} / {pages}
          {page < pages && <Link href={href(page + 1)} className={link}>次へ</Link>}
        </nav>
      </Section>
    </Stack>
  );
}
