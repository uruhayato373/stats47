import { PageHeading } from "@/components/ops/primitives";
import { GeoAnalyses, GeoLifecycle, GisCatalog } from "@/components/content/geo-sections";
import { geoCatalogData } from "@/lib/server/geo-catalog";

export const dynamic = "force-dynamic";
export const metadata = { title: "Geo 分析 — stats47 admin" };

/** /content/geo — Geo 分析の品揃え・公開ライフサイクル・GIS カタログ。 */
export default function DataGeoPage() {
  const data = geoCatalogData();

  return (
    <>
      <PageHeading title="Geo 分析" source="Geo 分析の台帳 (geo.analyses・geo.content-lifecycle) + GIS カタログ" />
      <GeoAnalyses data={data} />
      <GeoLifecycle data={data} />
      <GisCatalog data={data} />
    </>
  );
}
