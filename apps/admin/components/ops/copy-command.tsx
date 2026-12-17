"use client";

import { useState } from "react";
import { Button } from "@stats47/components";

/** 復旧コマンドを 1 回で写すボタン。管理画面からコマンドを実行する機能は持たない */
export function CopyCommand({ command, label }: { command: string; label: string }) {
  const [message, setMessage] = useState("");
  return (
    <div className="flex min-w-0 flex-wrap items-center gap-2">
      <code className="select-all break-all font-mono text-xs">{command}</code>
      <Button
        type="button"
        variant="outline"
        size="sm"
        aria-label={`${label}の復旧コマンドをコピー`}
        onClick={async () => {
          try {
            await navigator.clipboard.writeText(command);
            setMessage("コピーした");
          } catch {
            setMessage("左の文字を選んでコピーする");
          }
        }}
      >
        コピー
      </Button>
      <span role="status" className="text-xs text-muted-foreground">{message}</span>
    </div>
  );
}
