/** 原典照合を通った候補 (repair-source-areas.ts --candidates) を、台帳の rollout.repairs へ昇格する。 */

export interface AreaCandidate {
  dataId: string;
  version: string;
  archive: string;
  sha256: string;
  files: { file: string; hash: string; bytes: number; features: number }[];
}
export interface AreaRepair {
  archive: string;
  sha256: string;
  files: { file: string; hash: string; bytes: number }[];
}

/**
 * 既存の承認済み区画はそのまま残し、無い ZIP だけを足す。版違い・同じ ZIP や区画の食い違い・空の区画は受け付けない。
 */
export function mergeAreaCandidates(
  dataId: string,
  version: string,
  current: readonly AreaRepair[],
  candidates: readonly AreaCandidate[]
): AreaRepair[] {
  const merged = new Map(current.map((r) => [r.archive, r]));
  for (const c of candidates) {
    if (c.dataId !== dataId || c.version !== version)
      throw Error(`候補の種類か版が違います ${c.dataId}/${c.version}`);
    if (!c.files.length || c.files.some((f) => !(f.features > 0)))
      throw Error(`地物の無い区画を含みます ${c.archive}`);
    const files = c.files.map(({ file, hash, bytes }) => ({ file, hash, bytes }));
    const known = merged.get(c.archive);
    if (known) {
      const same =
        known.sha256 === c.sha256 &&
        known.files.every((f) =>
          files.some((n) => n.file === f.file && n.hash === f.hash)
        );
      if (!same) throw Error(`承認済みの区画と一致しません ${c.archive}`);
    }
    merged.set(c.archive, { archive: c.archive, sha256: c.sha256, files });
  }
  const result = [...merged.values()].sort((a, b) =>
    a.archive.localeCompare(b.archive)
  );
  const names = result.flatMap((r) => r.files.map((f) => f.file));
  if (new Set(names).size !== names.length)
    throw Error(`同じ区画が複数のZIPにあります ${dataId}`);
  return result;
}
