"use client";

import Link from "next/link";
import { useState } from "react";

import { Cell, DataTable, Row } from "@/components/admin-ui";
import type { ThemeAudit, ThemeDetailData } from "@/lib/theme-board";
import { Sheet, SheetContent, SheetDescription, SheetHeader, SheetTitle } from "@stats47/components";

const LINK = "font-medium underline-offset-4 hover:underline";

const num = (v: number | null) => (v == null ? "—" : v.toLocaleString("ja-JP"));

function Block({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section className="flex flex-col gap-1.5">
      <h3 className="m-0 text-xs font-semibold text-muted-foreground">{title}</h3>
      {children}
    </section>
  );
}

function Pair({ label, value }: { label: string; value: string }) {
  return (
    <li className="flex justify-between gap-3">
      <span>{label}</span>
      <span>{value}</span>
    </li>
  );
}

/**
 * テーマの名前を押すと右から開く詳細。表には運用段階と全ルート合計の検索実績だけを置き、
 * ルート別の内訳・指標とチャートの数・仮説・次の見直し日・カタログ監査の件数・関連画面へのリンクはここに出す
 * (.claude/rules/ui-components.md「表示する文」)。
 */
export function ThemeDetail({
  themeKey,
  title,
  siteHref,
  detail,
  audit,
}: {
  themeKey: string;
  title: string;
  /** 公開サイトのページ (ローカルの開発サーバー) */
  siteHref: string;
  detail: ThemeDetailData;
  audit: ThemeAudit | null;
}) {
  const [open, setOpen] = useState(false);
  return (
    <>
      <button type="button" className={`${LINK} cursor-pointer text-left`} onClick={() => setOpen(true)}>
        {title}
      </button>
      <Sheet open={open} onOpenChange={setOpen}>
        <SheetContent className="w-full overflow-y-auto sm:max-w-lg">
          <SheetHeader>
            <SheetTitle>{title}</SheetTitle>
            <SheetDescription>直近 28 日の検索の実績は、ルートごとに分けて出す。</SheetDescription>
          </SheetHeader>
          <div className="flex flex-col gap-5 px-4 pb-6 text-sm">
            <Block title="ルート別の検索の実績 (直近 28 日)">
              {detail.routes.length ? (
                <DataTable columns={["ルート", "ページ数", "クリック", "表示回数"]}>
                  {detail.routes.map((r) => (
                    <Row key={r.label}>
                      <Cell>{r.label}</Cell>
                      <Cell nowrap>{num(r.pages)}</Cell>
                      <Cell nowrap>{num(r.clicks)}</Cell>
                      <Cell nowrap>{num(r.impressions)}</Cell>
                    </Row>
                  ))}
                </DataTable>
              ) : (
                <p className="m-0 text-muted-foreground">記録がありません。</p>
              )}
            </Block>
            <Block title="指標とチャートの数">
              <ul className="m-0 flex flex-col gap-1">
                <Pair label="主指標" value={num(detail.primaryMetrics)} />
                <Pair label="副指標" value={num(detail.secondaryMetrics)} />
                <Pair label="文脈の指標" value={num(detail.contextMetrics)} />
                <Pair label="チャート" value={num(detail.charts)} />
              </ul>
            </Block>
            <Block title="仮説">
              <p className="m-0">{detail.hypothesis ?? "未設定"}</p>
            </Block>
            <Block title="次の見直し日">
              <p className="m-0">{detail.nextReviewAt ?? "未設定"}</p>
            </Block>
            <Block title="カタログ監査">
              {audit ? (
                <ul className="m-0 flex flex-col gap-1">
                  <Pair label="エラー" value={num(audit.errorCount)} />
                  <Pair label="警告" value={num(audit.warnCount)} />
                </ul>
              ) : (
                <p className="m-0 text-muted-foreground">監査の対象にありません。</p>
              )}
            </Block>
            <Block title="関連する画面">
              <ul className="m-0 flex flex-col gap-1">
                <li>
                  <a className={LINK} href={siteHref} target="_blank" rel="noreferrer">
                    公開サイトのページ
                  </a>
                </li>
                <li>
                  <Link className={LINK} href={`/data/theme-viewpoints?theme=${encodeURIComponent(themeKey)}#hits`}>
                    指標を選ぶ視点の該当箇所 (規則ごとに切り替えて見る)
                  </Link>
                </li>
                <li>
                  <Link className={LINK} href="/data/catalog-audit">
                    カタログ監査
                  </Link>
                </li>
              </ul>
            </Block>
          </div>
        </SheetContent>
      </Sheet>
    </>
  );
}
