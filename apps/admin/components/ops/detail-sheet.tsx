"use client";

import { useState, type ReactNode } from "react";

import { Sheet, SheetContent, SheetDescription, SheetHeader, SheetTitle } from "@stats47/components";

/**
 * 表の行の名前を押すと右から開く詳細のパネル。表には判断に要る列だけを置き、条件・補足・履歴・出典はここへ出す
 * (表の 1 マスに詰めない。.claude/rules/ui-components.md「表示する文」。見本は components/strategy/lane-detail.tsx)。
 * 中身 (children) はサーバーで組み立てて渡す。
 */
export function DetailSheet({
  label,
  title,
  description,
  badge,
  children,
}: {
  /** 表の中に出す、パネルを開くボタンの文字 */
  label: string;
  title: string;
  description?: string;
  /** タイトルの右に並べる状態のバッジ */
  badge?: ReactNode;
  children: ReactNode;
}) {
  const [open, setOpen] = useState(false);
  return (
    <>
      <button type="button" className="cursor-pointer text-left font-semibold underline-offset-4 hover:underline" onClick={() => setOpen(true)}>
        {label}
      </button>
      <Sheet open={open} onOpenChange={setOpen}>
        <SheetContent className="w-full overflow-y-auto sm:max-w-md">
          <SheetHeader>
            <SheetTitle className="flex items-center gap-2">
              {title}
              {badge}
            </SheetTitle>
            {description ? <SheetDescription>{description}</SheetDescription> : null}
          </SheetHeader>
          <div className="flex flex-col gap-5 px-4 pb-6 text-sm">{children}</div>
        </SheetContent>
      </Sheet>
    </>
  );
}

/** パネルの 1 区画 (小見出し + 中身) */
export function SheetBlock({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section className="flex flex-col gap-1.5">
      <h3 className="m-0 text-xs font-semibold text-muted-foreground">{title}</h3>
      {children}
    </section>
  );
}
