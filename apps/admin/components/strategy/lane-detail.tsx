"use client";

import Link from "next/link";
import { useState } from "react";

import { StatusBadge } from "@/components/admin-ui";
import { Sheet, SheetContent, SheetDescription, SheetHeader, SheetTitle } from "@stats47/components";

/** 詳細のパネルに渡す 1 領域分 (サーバーで組み立てた表示用の値だけ。シリアライズできる形) */
export interface LaneDetailData {
  name: string;
  stance: string;
  stanceTone: "good" | "neutral" | "bad";
  aim: string;
  gate: string;
  notes: string[];
  kpis: { label: string; value: string | null; target: string | null }[];
  refs: { title: string; href: string | null }[];
  basis: { text: string; href: string } | null;
  cardsHref: string;
  cardCount: number;
}

const LINK = "font-medium underline-offset-4 hover:underline";

function Block({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section className="flex flex-col gap-1.5">
      <h3 className="m-0 text-xs font-semibold text-muted-foreground">{title}</h3>
      {children}
    </section>
  );
}

/**
 * 領域の名前を押すと右から開く詳細。表には狙いの 1 文だけを置き、条件・補足・KPI の目標・関連カード・出典はここに出す
 * (表の 1 マスに詰めない。.claude/rules/ui-components.md「表示する文」)。
 */
export function LaneDetail({ lane }: { lane: LaneDetailData }) {
  const [open, setOpen] = useState(false);
  return (
    <>
      <button type="button" className={`${LINK} cursor-pointer text-left font-semibold`} onClick={() => setOpen(true)}>
        {lane.name}
      </button>
      <Sheet open={open} onOpenChange={setOpen}>
        <SheetContent className="w-full overflow-y-auto sm:max-w-md">
          <SheetHeader>
            <SheetTitle className="flex items-center gap-2">
              {lane.name}
              <StatusBadge tone={lane.stanceTone}>{lane.stance}</StatusBadge>
            </SheetTitle>
            <SheetDescription>{lane.aim}</SheetDescription>
          </SheetHeader>
          <div className="flex flex-col gap-5 px-4 pb-6 text-sm">
            <Block title="構えを変える条件">
              <p className="m-0">{lane.gate}</p>
            </Block>
            {lane.notes.length ? (
              <Block title="補足">
                <ul className="m-0 flex list-disc flex-col gap-1 pl-5">
                  {lane.notes.map((n) => (
                    <li key={n}>{n}</li>
                  ))}
                </ul>
              </Block>
            ) : null}
            {lane.kpis.length ? (
              <Block title="KPI">
                <ul className="m-0 flex flex-col gap-1">
                  {lane.kpis.map((k) => (
                    <li key={k.label} className="flex justify-between gap-3">
                      <span>{k.label}</span>
                      <span className="text-muted-foreground">
                        今週 {k.value ?? "—"}
                        {k.target ? ` ・目標 ${k.target}` : ""}
                      </span>
                    </li>
                  ))}
                </ul>
              </Block>
            ) : null}
            {lane.refs.length ? (
              <Block title="関連するカード・施策">
                <ul className="m-0 flex flex-col gap-1">
                  {lane.refs.map((r) => (
                    <li key={r.title}>
                      {r.href ? (
                        <Link className={LINK} href={r.href}>
                          {r.title}
                        </Link>
                      ) : (
                        <span className="text-muted-foreground">{r.title} (台帳に無い)</span>
                      )}
                    </li>
                  ))}
                </ul>
              </Block>
            ) : null}
            <Block title="この領域のカード">
              <Link className={LINK} href={lane.cardsHref}>
                {lane.cardCount} 枚を領域の概要で見る
              </Link>
            </Block>
            {lane.basis ? (
              <Block title="出典">
                <Link className={LINK} href={lane.basis.href}>
                  {lane.basis.text}
                </Link>
              </Block>
            ) : null}
          </div>
        </SheetContent>
      </Sheet>
    </>
  );
}
