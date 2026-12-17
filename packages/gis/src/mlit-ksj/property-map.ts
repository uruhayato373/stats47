/**
 * KSJ プロパティ名 → 人間可読名のマッピング
 *
 * 取り込みが付け替える属性名 (N02_001 → railwayType など) の正本は、属性の原典台帳 `geo.ksj-attributes`
 * (data/geo/attributes/<dataId>.json) の `distributedName`。ここは台帳から引くだけで、対応表を持たない。
 * 参照: https://nlftp.mlit.go.jp/ksj/gml/codelist/shape_property_table2.xlsx
 */
import { ksjPropertyRenames } from "./attributes";

export function getPropertyMap(dataId: string): Record<string, string> {
  return ksjPropertyRenames(dataId);
}
