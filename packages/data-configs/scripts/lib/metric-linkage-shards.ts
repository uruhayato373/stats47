import { createHash } from 'node:crypto';
import type { MetricLinkageEntry, MetricLinkageIndex } from '../../src/metric-linkage';

/** 変えると全項目の置き場が変わり、索引の全ファイルが 1 度書き換わる。1 ファイルの上限に近づいたときだけ増やす。 */
export const METRIC_LINKAGE_SHARD_COUNT = 160;
const MAX_SHARD_BYTES = 1_048_576;

/**
 * 指標の置き場はキーだけで決める。件数で区切ると、指標が 1 件増えただけで後ろの項目がすべて次のファイルへずれ、
 * 差分が数十万行になっていた (2026-12-25)。
 */
export function metricLinkageShardName(metricKey: string): string {
  const shard = createHash('sha256').update(metricKey).digest().readUInt32BE(0) % METRIC_LINKAGE_SHARD_COUNT;
  return `linkage-${String(shard).padStart(3, '0')}.json`;
}

/** ファイル名 → 中身。項目は入力の並び (キー順) のまま入れる。 */
export function buildMetricLinkageShards(entries: readonly MetricLinkageEntry[]): Map<string, string> {
  const grouped = new Map<string, MetricLinkageEntry[]>();
  for (const entry of entries) {
    const name = metricLinkageShardName(entry.metricKey);
    const group = grouped.get(name);
    if (group) group.push(entry);
    else grouped.set(name, [entry]);
  }
  return new Map([...grouped].sort(([a], [b]) => a.localeCompare(b, 'en')).map(([name, group]) => {
    const content = JSON.stringify({ version: 1, entries: group } satisfies MetricLinkageIndex, null, 2) + '\n';
    if (Buffer.byteLength(content) > MAX_SHARD_BYTES)
      throw new Error('Metric linkage shard exceeds repository size budget: ' + name);
    return [name, content];
  }));
}
