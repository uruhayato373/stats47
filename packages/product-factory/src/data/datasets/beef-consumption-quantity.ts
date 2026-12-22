import data from "../../../../../data/products/packs/datasets/beef-consumption-quantity.json";
import { normalizeDataset, type Dataset, type DatasetInput } from "../dataset";

/** 牛肉消費量（2025）。47 地域 (都道府県庁所在市) の二人以上世帯の実データ。P-14 の地域比較テンプレートが使う。記録の正本は台帳 `products.pack-datasets` (キー beef-consumption-quantity)。 */
export const BEEF_CONSUMPTION_QUANTITY_2025: Dataset = normalizeDataset(data as DatasetInput);
