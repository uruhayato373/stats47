import Link from "next/link";

import { Cell, DataTable, PanelCard, Row, StatusBadge } from "@/components/admin-ui";
import { MarkdownArticle } from "@/components/markdown-article";
import { ErrorNote, PageHeading } from "@/components/ops/primitives";
import { filterAnalyses, lookupTasks, rewriteBodyLinks, sortAnalyses, type TaskLookup } from "@/lib/analyses";
import { listAnalyses, taskPlaceSource } from "@/lib/server/analyses";
import { buttonVariants } from "@stats47/components";
import { datasetDir } from "../../../../../../config/datasets.mjs";

export const dynamic = "force-dynamic";
export const metadata = { title: "分析記録 — stats47 admin" };

const BASE = "/plan/reviews/analyses";
const SOURCE = datasetDir("business.analyses");

type Params = { q?: string; domain?: string; f?: string };
const one = (v: string | string[] | undefined) => (Array.isArray(v) ? v[0] : v);

function TaskTable({ lookups }: { lookups: TaskLookup[] }) {
  if (lookups.length === 0) return <p className="m-0 text-sm text-muted-foreground">tasks に原票 ID が無い。</p>;
  return (
    <DataTable columns={["原票 ID", "所在", "場所"]}>
      {lookups.map((t) => (
        <Row key={t.id}>
          <Cell nowrap>
            <code className="font-mono text-xs">{t.id}</code>
          </Cell>
          <Cell nowrap>
            {t.state === "found" ? (
              <StatusBadge tone={t.duplicate ? "warn" : "info"}>{t.duplicate ? `同名 ID が ${t.places.length} か所` : t.places[0].layerLabel}</StatusBadge>
            ) : t.state === "not-found" ? (
              <StatusBadge tone="warn">台帳に見つからない</StatusBadge>
            ) : (
              <StatusBadge tone="neutral">判定不可</StatusBadge>
            )}
          </Cell>
          <Cell muted>
            {t.state === "found" ? (
              t.places.map((p) => (
                <div key={`${p.path}:${p.line}`} className="text-xs">
                  {p.layerLabel} <code className="font-mono">{p.path}:{p.line}</code>
                </div>
              ))
            ) : t.state === "not-found" ? (
              <span className="text-xs">完了・統合・ID の誤記のどれかは、この画面では区別できない。完了とは見なさない</span>
            ) : (
              <span className="text-xs">{t.reason}</span>
            )}
          </Cell>
        </Row>
      ))}
    </DataTable>
  );
}

export default async function Page({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  const sp = await searchParams;
  const params: Params = { q: one(sp.q)?.trim(), domain: one(sp.domain)?.trim(), f: one(sp.f) };
  const { records, error } = listAnalyses();
  const all = sortAnalyses(records);
  const head = <PageHeading title="分析記録" source={SOURCE} />;
  if (error) {
    return (
      <>
        {head}
        <ErrorNote error={error} />
      </>
    );
  }
  const broken = all.filter((r) => r.problems.length > 0);
  const known = all.map((r) => r.file);

  if (params.f) {
    const rec = all.find((r) => r.file === params.f);
    if (!rec) {
      return (
        <>
          {head}
          <ErrorNote error={`${params.f} は分析記録の一覧にありません`} />
          <Link href={BASE} className={buttonVariants({ variant: "outline", size: "sm" })}>一覧へ戻る</Link>
        </>
      );
    }
    const lookups = lookupTasks(rec.tasks, taskPlaceSource());
    return (
      <>
        <PageHeading title={rec.title || rec.file} source={`${SOURCE}/${rec.file}`}>
          <p className="text-xs text-muted-foreground">
            {rec.date || "日付なし"} ・ {rec.domain || "領域なし"} ・ {rec.author || "作成者なし"}
          </p>
        </PageHeading>
        <Link href={BASE} className={buttonVariants({ variant: "outline", size: "sm" })}>一覧へ戻る</Link>
        {rec.problems.length > 0 ? (
          <PanelCard title="記録の不備" description="frontmatter を直すまで、一覧の絞り込みと原票の照合は不完全">
            <ul className="m-0 list-disc pl-5 text-sm">
              {rec.problems.map((p) => (
                <li key={p}>{p}</li>
              ))}
            </ul>
          </PanelCard>
        ) : null}
        <PanelCard title="原票の現在地" description="backlog・improvements・annual などの台帳を読んだ結果。進捗はここで持たない">
          <TaskTable lookups={lookups} />
        </PanelCard>
        <MarkdownArticle>{rewriteBodyLinks(rec.body, known, BASE)}</MarkdownArticle>
      </>
    );
  }

  const domains = [...new Set(all.map((r) => r.domain).filter(Boolean))].sort();
  const shown = filterAnalyses(all, params);
  return (
    <>
      <PageHeading title="分析記録" source={SOURCE}>
        <p className="text-xs text-muted-foreground">事業運営の分析と提案の判断根拠。題名・本文・原票 ID で検索し、記録が指す原票の現在地を確かめる。</p>
      </PageHeading>
      {broken.length > 0 ? (
        <PanelCard title={`記録の不備 ${broken.length} 件`} description="frontmatter が壊れた記録。一覧に出し、詳細で内容を確かめる">
          <ul className="m-0 list-disc pl-5 text-sm">
            {broken.map((r) => (
              <li key={r.file}>
                <Link className="underline" href={`${BASE}?f=${encodeURIComponent(r.file)}`}>{r.file}</Link>: {r.problems.join(" / ")}
              </li>
            ))}
          </ul>
        </PanelCard>
      ) : null}
      <form method="get" action={BASE} className="flex flex-wrap items-end gap-2">
        <label className="flex flex-col gap-1 text-xs text-muted-foreground">
          検索 (題名・本文・原票 ID)
          <input name="q" defaultValue={params.q ?? ""} className="h-9 w-64 max-w-full rounded-md border bg-background px-2 text-sm text-foreground" />
        </label>
        <label className="flex flex-col gap-1 text-xs text-muted-foreground">
          領域
          <select name="domain" defaultValue={params.domain ?? ""} className="h-9 rounded-md border bg-background px-2 text-sm text-foreground">
            <option value="">すべて</option>
            {domains.map((d) => (
              <option key={d} value={d}>{d}</option>
            ))}
          </select>
        </label>
        <button type="submit" className={buttonVariants({ size: "sm" })}>絞り込む</button>
        <Link href={BASE} className={buttonVariants({ variant: "outline", size: "sm" })}>解除</Link>
      </form>
      <p className="text-xs text-muted-foreground">
        {shown.length} 件 / 全 {all.length} 件
      </p>
      {all.length === 0 ? (
        <p className="text-sm text-muted-foreground">{SOURCE} に記録が 1 件も無い。</p>
      ) : (
        <DataTable columns={["日付", "題名", "領域", "原票", "状態"]}>
          {shown.map((r) => (
            <Row key={r.file}>
              <Cell nowrap muted>{r.date || "—"}</Cell>
              <Cell>
                <Link className="font-semibold underline-offset-4 hover:underline" href={`${BASE}?f=${encodeURIComponent(r.file)}`}>{r.title || r.file}</Link>
              </Cell>
              <Cell nowrap>{r.domain || "—"}</Cell>
              <Cell muted><span className="text-xs">{r.tasks.join(", ") || "—"}</span></Cell>
              <Cell nowrap>{r.problems.length > 0 ? <StatusBadge tone="bad">不備 {r.problems.length}</StatusBadge> : <StatusBadge tone="good">正常</StatusBadge>}</Cell>
            </Row>
          ))}
        </DataTable>
      )}
    </>
  );
}
