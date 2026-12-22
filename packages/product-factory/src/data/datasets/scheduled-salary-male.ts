import data from "../../../../../data/products/packs/datasets/scheduled-salary-male.json";
import { normalizeDataset, type Dataset, type DatasetInput } from "../dataset";

/** 所定内給与額（男・2024）。47 県の実データ。P-02 の地域比較テンプレートが使う。記録の正本は台帳 `products.pack-datasets` (キー scheduled-salary-male)。 */
export const SCHEDULED_SALARY_MALE_2024: Dataset = normalizeDataset(data as DatasetInput);
