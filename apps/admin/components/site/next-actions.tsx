"use client";

import { useState } from "react";

import { Cell, DataTable, Row, StatusBadge } from "@/components/admin-ui";
import type { CandidateRow } from "@/lib/search-growth";
import { Sheet, SheetContent, SheetDescription, SheetHeader, SheetTitle } from "@stats47/components";
import { SITE } from "@stats47/types";

const LINK = "font-medium underline-offset-4 hover:underline";

const num = (v: number | null) => (v == null ? "—" : v.toLocaleString("ja-JP"));
const pct = (v: number | null) => (v == null ? "—" : `${(v * 100).toFixed(2)}%`);
const pos = (v: number | null) => (v == null ? "—" : v.toFixed(1));

function Block({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section className="flex flex-col gap-1.5">
      <h3 className="m-0 text-xs font-semibold text-muted-foreground">{title}</h3>
      {children}
    </section>
  );
}

/** 候補の題名を押すと右から開く詳細。表には判断に要る数字だけを置き、根拠の期間・確かめ方・注意はここに出す */
export function CandidateDetail({ row, title }: { row: CandidateRow; title: string }) {
  const [open, setOpen] = useState(false);
  return (
    <>
      <button type="button" className={`${LINK} cursor-pointer text-left`} onClick={() => setOpen(true)}>
        {title}
      </button>
      <Sheet open={open} onOpenChange={setOpen}>
        <SheetContent className="w-full overflow-y-auto sm:max-w-md">
          <SheetHeader>
            <SheetTitle>{title}</SheetTitle>
            <SheetDescription>{row.action}</SheetDescription>
          </SheetHeader>
          <div className="flex flex-col gap-5 px-4 pb-6 text-sm">
            <Block title="検索の実績">
              <ul className="m-0 flex flex-col gap-1">
                <li className="flex justify-between gap-3">
                  <span>表示回数</span>
                  <span>{num(row.impressions)}</span>
                </li>
                <li className="flex justify-between gap-3">
                  <span>平均の順位</span>
                  <span>{pos(row.position)}</span>
                </li>
                <li className="flex justify-between gap-3">
                  <span>クリック率</span>
                  <span>{pct(row.ctr)}</span>
                </li>
                {row.period ? (
                  <li className="flex justify-between gap-3 text-muted-foreground">
                    <span>期間</span>
                    <span>{row.period}</span>
                  </li>
                ) : null}
              </ul>
            </Block>
            {row.expected ? (
              <Block title="見込み">
                <p className="m-0">{row.expected}</p>
              </Block>
            ) : null}
            {row.verification ? (
              <Block title="直し方と確かめ方">
                <p className="m-0">{row.verification}</p>
              </Block>
            ) : null}
            {row.limitations.length ? (
              <Block title="注意">
                <ul className="m-0 flex list-disc flex-col gap-1 pl-5">
                  {row.limitations.map((l) => (
                    <li key={l}>{l}</li>
                  ))}
                </ul>
              </Block>
            ) : null}
            <Block title="ページ">
              <a className={LINK} href={`${SITE.origin}${row.url}`} target="_blank" rel="noreferrer">
                公開サイトで開く
              </a>
            </Block>
          </div>
        </SheetContent>
      </Sheet>
    </>
  );
}

/**
 * 「次にやること」の表。検索成長の候補を、承認済みを先・点数の高い順に並べたものを受け取って出す。
 * titles は台帳のキー (slug・ランキングの key など) → 題名。無ければ URL を出す。extra は種類ごとの画面が足す 1 列。
 */
export function NextActions({
  rows,
  titles = {},
  extra,
  showArea = false,
}: {
  rows: CandidateRow[];
  titles?: Record<string, string>;
  extra?: { label: string; values: Record<string, string> };
  showArea?: boolean;
}) {
  if (rows.length === 0) return <p className="m-0 text-sm text-muted-foreground">候補はありません。</p>;
  const columns = ["対象", ...(showArea ? ["種類"] : []), "打ち手", ...(extra ? [extra.label] : []), "表示回数", "順位", "クリック率", "状態"];
  return (
    <DataTable columns={columns}>
      {rows.map((r) => (
        <Row key={r.id}>
          <Cell>
            <CandidateDetail row={r} title={titles[r.key] ?? r.url} />
            {/* 県別のページは題名がテーマ名と同じになるので、どの県のページかを URL で区別する */}
            {titles[r.key] && r.url.startsWith("/areas/") ? <span className="ml-2 text-xs text-muted-foreground">{r.url}</span> : null}
          </Cell>
          {showArea ? <Cell nowrap>{AREA_TEXT[r.area]}</Cell> : null}
          <Cell nowrap>{r.typeLabel}</Cell>
          {extra ? <Cell nowrap>{extra.values[r.key] ?? "—"}</Cell> : null}
          <Cell nowrap>{num(r.impressions)}</Cell>
          <Cell nowrap>{pos(r.position)}</Cell>
          <Cell nowrap>{pct(r.ctr)}</Cell>
          <Cell nowrap>
            <StatusBadge tone={r.status === "approved" ? "good" : "neutral"}>{r.status === "approved" ? "承認済み" : "審査前"}</StatusBadge>
          </Cell>
        </Row>
      ))}
    </DataTable>
  );
}

const AREA_TEXT: Record<CandidateRow["area"], string> = { blog: "ブログ", ranking: "ランキング", theme: "テーマ", area: "地域", other: "その他" };
