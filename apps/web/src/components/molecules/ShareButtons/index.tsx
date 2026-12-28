"use client";

import { Button } from "@stats47/components/atoms/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@stats47/components/atoms/ui/dropdown-menu";
import { LazyTooltip } from "@stats47/components/molecules/lazy-select";
import { Check, Facebook, Link as LinkIcon, Share2 } from "lucide-react";

import { trackShare } from "@/lib/analytics/events";

import { useClipboard } from "./hooks/use-clipboard";
import { formatCitation, type ShareCitation } from "./utils/format-citation";
import { generateShareLinks } from "./utils/generate-share-links";

interface ShareButtonsProps {
  title: string;
  url?: string;
  variant?: "simple" | "prominent" | "menu";
  /** X用のカスタムシェア文（省略時はtitle + #stats47） */
  shareText?: string;
  /** 統計名・対象・年・単位・出典。渡すと menu に「出典つきでコピー」を出す (いま画面に出ている年と計算方法を渡す) */
  citation?: ShareCitation;
  /** 表示するプラットフォーム名でフィルタ（省略時は全表示） */
  platforms?: string[];
}

interface ShareButtonIconProps {
  name: string;
  isProminent: boolean;
}

/** X のマーク。lucide の Twitter (旧ロゴの鳥) は現行の X と別物なので自前で描く。 */
function XMarkIcon({ className }: { className: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true" className={className}>
      <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z" />
    </svg>
  );
}

/**
 * シェアボタンのアイコンコンポーネント
 */
function ShareButtonIcon({ name, isProminent }: ShareButtonIconProps) {
  const iconSize = isProminent ? "size-5" : "size-4";

  switch (name) {
    case "X (Twitter)":
      return <XMarkIcon className={iconSize} />;
    case "Facebook":
      return <Facebook className={iconSize} aria-hidden="true" />;
    case "LINE":
      // 吹き出しのアイコンでは LINE と分からないので文字で描く。ボタンの幅に収まるよう字を詰める
      return (
        <span
          aria-hidden="true"
          className={`inline-flex items-center justify-center font-bold leading-none ${isProminent ? "text-xs" : "text-[10px]"}`}
        >
          LINE
        </span>
      );
    case "はてなブックマーク":
      return (
        <span
          aria-hidden="true"
          className={`inline-flex ${iconSize} items-center justify-center text-xs font-bold leading-none`}
        >
          B!
        </span>
      );
    default:
      return null;
  }
}

/**
 * シェアボタンの並び。テンプレートの Button (outline・icon) を並べる。
 * prominent はブログ記事末尾などの大きい版で、各サービスの色の地を使う。
 */
export function ShareButtons({
  title,
  url,
  variant = "simple",
  shareText,
  citation,
  platforms,
}: ShareButtonsProps) {
  // URL を渡さないページは、押したときの URL (年・計算方法・開いた県の ?year= / ?norm= / ?pref= を含む) を共有する。
  // 開いたときの URL を覚えておくと、その後に条件を変えても古い条件のリンクになっていた (2026-12-21)
  const resolveShareUrl = () => url || window.location.href;
  const { copied, copy: copyToClipboard } = useClipboard(resolveShareUrl);
  // コピーも共有の 1 つとして数える (共有先のボタンと同じ share イベント。URL・検索語は送らない)。
  // 条件のリンクのコピーだけ計測が無く、条件からの再開を数えられなかった (2026-12-21)
  const copy = () => {
    trackShare({ method: "リンクをコピー", contentType: "page" });
    void copyToClipboard();
  };
  const { copied: citationCopied, copy: copyCitationToClipboard } = useClipboard(() =>
    citation ? formatCitation(citation, resolveShareUrl(), new Date()) : "",
  );
  const copyCitation = () => {
    trackShare({ method: "出典つきでコピー", contentType: "page" });
    void copyCitationToClipboard();
  };
  const isProminent = variant === "prominent";

  // 並べる共有先の一覧 (名前と色)。リンク先の URL は押したときに作り直す
  const allLinks = generateShareLinks(title, url ?? "", shareText);
  const shareLinks = platforms
    ? allLinks.filter((l) => platforms.includes(l.name))
    : allLinks;

  // URL が決まる前 (サーバー描画と最初の描画) もボタンを描く。URL は押したときにしか使わず、
  // 空のときに描かないと、ハイドレーション後に高さ 36px のボタンが現れて下の地図と表を押し下げる
  // (2026-12-21 実測: ランキングのスマホで CLS 0.034・都道府県のランキング・市区町村の全国ページ・ブログ記事で共通)。

  const size = isProminent ? "icon-lg" : "icon";
  const share = (link: (typeof shareLinks)[number]) => {
    trackShare({ method: link.name, contentType: "page" });
    const href = generateShareLinks(title, resolveShareUrl(), shareText).find((l) => l.name === link.name)!.href;
    window.open(href, "_blank", "width=600,height=400");
  };

  if (variant === "menu") {
    return (
      <DropdownMenu>
        <DropdownMenuTrigger render={<Button variant="outline" />}>
          {copied || citationCopied ? <Check aria-hidden="true" /> : <Share2 aria-hidden="true" />}
          {copied || citationCopied ? "コピーしました" : "共有"}
        </DropdownMenuTrigger>
        <DropdownMenuContent align="end" className="w-48">
          {shareLinks.map((link) => (
            <DropdownMenuItem key={link.name} onClick={() => share(link)}>
              {link.name}
            </DropdownMenuItem>
          ))}
          <DropdownMenuSeparator />
          <DropdownMenuItem onClick={copy}>
            リンクをコピー
          </DropdownMenuItem>
          {citation && <DropdownMenuItem onClick={copyCitation}>出典つきでコピー</DropdownMenuItem>}
        </DropdownMenuContent>
      </DropdownMenu>
    );
  }

  return (
    <div className={`flex items-center ${isProminent ? "gap-3" : "gap-1"}`}>
      <span className="mr-1 hidden text-xs text-muted-foreground sm:inline">シェア:</span>
      {/* 補助ラベル (Tooltip) の JS は hover / キーボードの focus で読む (配信サイズ策 D・LazyTooltip) */}
      {shareLinks.map((link) => (
        <LazyTooltip
          key={link.name}
          content={link.name}
          render={
            <Button
              variant={isProminent ? "default" : "outline"}
              size={size}
              className={isProminent ? link.prominentClass : undefined}
              onClick={() => share(link)}
            />
          }
        >
          <ShareButtonIcon name={link.name} isProminent={isProminent} />
          <span className="sr-only">{link.name}</span>
        </LazyTooltip>
      ))}

      <LazyTooltip
        content={copied ? "コピーしました！" : "URLをコピー"}
        render={<Button variant="outline" size={size} onClick={copy} />}
      >
        {copied ? (
          <Check aria-hidden="true" className={`text-positive ${isProminent ? "size-5" : "size-4"}`} />
        ) : (
          <LinkIcon aria-hidden="true" className={isProminent ? "size-5" : "size-4"} />
        )}
        <span className="sr-only">URLをコピー</span>
      </LazyTooltip>
    </div>
  );
}
