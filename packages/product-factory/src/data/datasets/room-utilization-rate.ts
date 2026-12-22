import data from "../../../../../data/products/packs/datasets/room-utilization-rate.json";
import { normalizeDataset, type Dataset, type DatasetInput } from "../dataset";

/** 客室稼働率（2024）。47 県の実データ。P-03 の地域比較テンプレートと DC-02 が使う。記録の正本は台帳 `products.pack-datasets` (キー room-utilization-rate)。 */
export const ROOM_UTILIZATION_RATE_2024: Dataset = normalizeDataset(data as DatasetInput);
