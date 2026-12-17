import { CloseSidebarOnNavigate } from "@/components/close-sidebar-on-navigate";
import { ConsoleSidebar } from "@/components/console-nav";
import { SiteHeader } from "@/components/site-header";
import { SidebarInset, SidebarProvider } from "@stats47/components";

import { GeistMono } from "geist/font/mono";
import { GeistSans } from "geist/font/sans";
import type { Metadata } from "next";
import Script from "next/script";

import "./globals.css";

/**
 * 全画面をリクエストごとに描く (台帳をその場で読むローカルの道具なので静的化の得が無い)。
 * 上部バーとメニューは useSearchParams を使う。静的なページのために Suspense で包むと、そこだけ組み立て (hydration) が
 * 後回しになり、その間に画面を移ると移動先の現在地で描かれてサーバーの HTML と食い違う (2026-12-16 UI-FOLLOWUP-02)。
 */
export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "stats47 管理コンソール",
  description:
    "コンテンツ・SNS・画像資産・調査・収益・品質・CI/台帳・TODO の横断管理 (ローカル専用)",
};

/**
 * 描画前に .dark を確定させる (これが無いと初回描画でライトが一瞬出る = FOUC)。
 *
 * 既定はライト。OS 設定には追従しない — 「基本はライトモード」という運用方針を
 * 明示選択が無いときの既定として素直に表現する (追従させると OS がダークの人には
 * 既定がダークになり方針と食い違う)。
 */
const THEME_INIT = `(function(){try{var t=localStorage.getItem('stats47-console-theme');document.documentElement.classList.toggle('dark',t==='dark');}catch(e){}})();`;

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="ja" suppressHydrationWarning className={`${GeistSans.variable} ${GeistMono.variable}`}>
      <head>
        {/* 素の <script> を JSX に置くと React が警告を出すため next/script で head へ入れる
            (beforeInteractive なので実行は hydration 前 = 同じタイミング)。 */}
        <Script id="console-theme-init" strategy="beforeInteractive">
          {THEME_INIT}
        </Script>
      </head>
      <body>
        {/* 見本 (shadcndashboard.dev) と同じ外枠: inset のサイドバー + 角の無い 1px 枠の本文 + sticky の上部バー + p-4 の本文 */}
        <SidebarProvider className="[--header-height:calc(var(--spacing)*12)]">
          <CloseSidebarOnNavigate />
          <ConsoleSidebar />
          <SidebarInset className="min-w-0 outline outline-border lg:peer-data-[variant=inset]:rounded-none lg:peer-data-[variant=inset]:shadow-none">
            <SiteHeader />
            {/* 共通部品の SidebarInset は div なので、本文の main はここで置く (公開サイトの layout と同じ) */}
            <main className="@container/main flex min-w-0 flex-1 flex-col overflow-x-hidden wrap-break-word">
              <div className="mx-auto flex w-full max-w-screen-2xl flex-col gap-4 p-4">{children}</div>
            </main>
          </SidebarInset>
        </SidebarProvider>
      </body>
    </html>
  );
}
