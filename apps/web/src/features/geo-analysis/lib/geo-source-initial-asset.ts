import type { GeoSourceAsset } from './geo-source-catalog';

/**
 * 配布ファイルが地域ごとに分かれていて、1 つだけ開くとページの題名の範囲と食い違うデータ。
 * 最初の表示で全ファイルをまとめて描く。extent は最初に合わせる範囲 (離島を含めると本土が小さくなるため)。
 */
export interface GeoSourceCombinedView {
  label: string;
  extent: readonly [west: number, south: number, east: number, north: number];
  /** 一度に描く地物の上限。全ファイルの地物が欠けずに収まる数 */
  maxVisible: number;
}
const COMBINED_VIEWS: Readonly<Record<string, GeoSourceCombinedView>> = {
  A03: {
    label: '三大都市圏すべて（首都圏・中部圏・近畿圏）',
    extent: [134.2, 33.4, 140.9, 37.9],
    maxVisible: 5000,
  },
};

export function findGeoSourceCombinedView(
  dataId: string
): GeoSourceCombinedView | null {
  return COMBINED_VIEWS[dataId] ?? null;
}

const MAX_INITIAL_BYTES = 8_000_000;

/** Open one bounded-size file; mesh 5339 avoids starting on remote ocean tiles. */
export function findGeoSourceInitialAsset(assets: GeoSourceAsset[]) {
  const candidates = assets.filter(
    (asset) => asset.bytes > 0 && asset.bytes < MAX_INITIAL_BYTES
  );
  return (
    candidates.find((asset) => /\/5339(?:[.-]|\/)/.test(asset.key)) ??
    candidates.find((asset) => /\/13(?:[./])/.test(asset.key)) ??
    candidates.find((asset) => asset.bytes > 100_000) ??
    candidates[0] ??
    null
  );
}
