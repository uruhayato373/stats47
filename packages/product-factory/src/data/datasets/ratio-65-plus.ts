import data from "../../../../../data/products/packs/datasets/ratio-65-plus.json";
import { normalizeDataset, type Dataset, type DatasetInput } from "../dataset";

/** 65歳以上人口割合（2025・令和7年国勢調査の原数値）。47 県の実データ。P-01 の地域比較テンプレートと DC-05 の横断試作が使う。記録の正本は台帳 `products.pack-datasets` (キー ratio-65-plus)。 */
export const RATIO_65_PLUS_2025: Dataset = normalizeDataset(data as DatasetInput);
