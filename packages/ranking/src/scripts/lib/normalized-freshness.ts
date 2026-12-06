/**
 * 正規化 snapshot の鮮度判定 (純関数)。
 *
 * 監査本体 (`audit-ranking-data-integrity.ts`) は import した時点で main が走るので、
 * 判定だけをここに置いてテストできるようにする (`empty-values-alarm.ts` と同じ形)。
 */

/**
 * 正規化 snapshot が values.json より古いときの許容日数 (values.json の generatedAt − 正規化の generatedAt)。
 * sync-snapshots は週次なので 8 日あれば正常運用では絶対に超えない。
 *
 * 向きは片側だけを見る。values.json の generatedAt は「中身が最後に変わった生成の時刻」で、
 * 前回配信と同じ中身なら引き継がれる (generate-ranking-values.ts)。年次の統計は数か月変わらないので、
 * 毎週作り直す正規化 snapshot のほうが新しいのが正常で、差の絶対値で見るとその全件が違反になる。
 * 違反にするのは「values.json は変わったのに、正規化がそれより 8 日を超えて古いまま」の向きだけ。
 * 正規化の writer が止まったこと自体は、sync-snapshots の run の失敗で見える (下の注記)。
 */
export const NORMALIZED_STALE_DAYS = 8;

/*
 * 2026-12-06 に「現在から 30 日を超えたら違反」とする絶対鮮度 (07-29 追加) を外した。
 * 前提だった「writer は sync-snapshots のたびに全 target を上書きする」が、11-14 の時刻の引き継ぎ
 * (中身が同じなら前回の generatedAt を残す。4d4b0436c) で成り立たなくなり、中身の変わらない snapshot が
 * 31 日目にそろって違反になった (12-05 の監査で 359 件。書き手は 11-30 も failed=0 で動いていた)。
 * writer が止まったことは sync-snapshots の run の失敗 (failed>0 で exitCode=1) で見え、値が変わったのに
 * 追従しないことは下の相対鮮度が捕まえる。
 */

export interface StaleArtifact {
  key: string;
  artifact: string;
  ageDays: number;
  kind: "relative";
}

/**
 * 正規化 artifact の鮮度を検査する: values.json は変わったのに、正規化がそれより 8 日を超えて古いままか。
 */
export function checkFreshness(
  key: string,
  artifact: string,
  baseGeneratedAt: string | undefined,
  artifactGeneratedAt: string | undefined,
): StaleArtifact[] {
  const rel = daysBehind(baseGeneratedAt, artifactGeneratedAt);
  if (rel !== null && rel > NORMALIZED_STALE_DAYS) {
    return [{ key, artifact, ageDays: Math.round(rel), kind: "relative" }];
  }
  return [];
}

/** artifact が base より何日古いか (base − artifact)。artifact のほうが新しければ負。パース不能なら null */
function daysBehind(base: string | undefined, artifact: string | undefined): number | null {
  if (!base || !artifact) return null;
  const baseAt = Date.parse(base);
  const artifactAt = Date.parse(artifact);
  if (!Number.isFinite(baseAt) || !Number.isFinite(artifactAt)) return null;
  return (baseAt - artifactAt) / 86_400_000;
}
