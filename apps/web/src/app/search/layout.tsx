import type { Metadata } from "next";

export const metadata: Metadata = {
  description: "都道府県・市区町村のランキングとブログ記事を横断検索できます。",
};

export default function SearchLayout({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}
