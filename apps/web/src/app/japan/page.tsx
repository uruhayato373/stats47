import { hrefFor } from '@stats47/data-configs/content/href';
import { japanThemeDestination, listJapanCatalogThemes } from '@stats47/data-configs/geo-scope';
import { THEME_CATALOGS } from '@stats47/data-configs/theme-catalog';
import { ChevronRight } from 'lucide-react';

import { PageShell, PageHeader, Breadcrumbs } from '@/components/layout';
import { StatisticsScopeNav } from '@/components/navigation';
import { SurfaceLinkCard } from '@/components/surface';

import { generateOGMetadata } from '@/lib/metadata/og-generator';

import { DEFAULT_OGP_IMAGE_PATH } from '@/config/site';

import type { Metadata } from 'next';

/**
 * `/japan` ハブ (GEO-SCOPE-SEPARATION-01 WP4)。地域の段 (全国・都道府県・市区町村) の「全国」の入口。
 * 2026-11-12 オーナー決定で日本全体のテーマ (/japan/<テーマ>) を全国のテーマへまとめたので、一覧は転送先の全国のテーマ
 * (`/themes/<テーマ>`。県を選んでいないときは公式の全国の値を見せる) へつなぐ。転送先は転送表 site.theme-redirects が正本。
 *
 * ★このページは「日本」を主語にする唯一の面。`/themes/*` (47都道府県比較) とは
 * 別のデータ契約 (`app/japan/<metric>/series.json`、公式全国値のみ) を持つ。
 * `/themes` のようなランキング件数・47県要約は出さない (複製しない、doc 43 §7 WP4 step 3)。
 */
export function generateMetadata(): Metadata {
  const title = '日本の統計 | 都道府県ではなく全国の推移';
  const description =
    '都道府県比較ではなく、日本全国の公式統計値がどう推移してきたかをテーマ別に確認できます。';
  return {
    title,
    description,
    alternates: { canonical: '/japan' },
    ...generateOGMetadata({ title, description, imageUrl: DEFAULT_OGP_IMAGE_PATH }),
  };
}

export default function JapanHubPage() {
  // 転送先の全国のテーマを、日本全体のテーマの並び順で重ねずに並べる (家計の品目の 6 件は「食卓と家計の支出」1 件にまとまる)
  const themes = [
    ...new Set(listJapanCatalogThemes().map((theme) => japanThemeDestination(theme.themeSlug) ?? theme.themeSlug)),
  ].flatMap((key) => {
    const catalog = THEME_CATALOGS[key];
    return catalog ? [{ themeSlug: key, title: catalog.title, description: catalog.description, metricCount: catalog.metrics.length }] : [];
  });

  return (
    <PageShell>
      <Breadcrumbs
        items={[{ label: 'ホーム', href: '/' }, { label: '日本' }]}
      />
      <StatisticsScopeNav current="japan" />
      <PageHeader
        title="日本の統計"
      />

      {themes.length === 0 ? (
        <p className="text-sm text-muted-foreground">
          現在公開しているテーマはありません。
        </p>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {themes.map((theme) => (
            <SurfaceLinkCard
              key={theme.themeSlug}
              href={hrefFor('theme', { themeSlug: theme.themeSlug })}
              className="block"
            >
              <h3 className="text-base font-semibold text-foreground">
                {theme.title}
              </h3>
              {/* 説明は注記を含むので途中で切らない (2 行で切ると 44 枚中 29 枚が文の途中で終わっていた。UI-FIX-OTHER-JAPAN-20261212) */}
              <p className="mt-1 text-sm text-muted-foreground">
                {theme.description}
              </p>
              <p className="mt-2 flex items-center justify-between text-xs text-muted-foreground">
                <span>{theme.metricCount} 指標</span>
                <span className="flex items-center text-primary" aria-hidden="true">
                  テーマを見る
                  <ChevronRight className="size-3.5" />
                </span>
              </p>
            </SurfaceLinkCard>
          ))}
        </div>
      )}
    </PageShell>
  );
}
