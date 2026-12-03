import data from '../../../../data/products/geo-note-products.json';
import type { GeoNoteProduct } from '../geo/types';

/**
 * Geo 分析の再現手順を売る note の有料記事。記録の正本は台帳 `products.geo-note-products`
 * (data/products/geo-note-products.json + Schema)。ここは型を付けて export するだけ。
 * 配列の並びが商品の並びなので、台帳の並びのまま出す。
 */
export const GEO_NOTE_PRODUCTS: readonly GeoNoteProduct[] =
  data.products as readonly GeoNoteProduct[];
