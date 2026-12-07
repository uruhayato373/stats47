import { GisCatalog } from "@/components/content/geo-sections";
import { PageHeading } from "@/components/ops/primitives";
import { gisCatalogData } from "@/lib/server/geo-catalog";

export const dynamic = "force-dynamic";
export const metadata = { title: "GIS カタログ — stats47 admin" };

/** /data/gis — どの GIS データを取得済みで、利用条件はどうか。Geo 分析の品揃えは /content/geo */
export default function DataGisPage() {
  return (
    <>
      <PageHeading title="GIS カタログ" source="GIS 取得・ライセンスカタログ (R2 app/geo/data-catalog のローカルの写し)" />
      <GisCatalog catalog={gisCatalogData()} />
    </>
  );
}
