// e-Stat カタログの差分 plan・索引 upsert・manifest 更新 (純粋関数)。
// ネットワーク・fs に触れない。テスト: packages/ops/src/estat/__tests__/estat-catalog.test.mjs

/** manifest.failed の再試行上限。到達したら quarantined へ移す */
export const MAX_ATTEMPTS = 5;

/**
 * 今回の L1 クロールと既存索引を突き合わせ、getMetaInfo すべき statsDataId を決める。
 *
 * @param {object} p
 * @param {object[]} p.existingTables 既存 index/tables/<statCode>.json を統合した現在の行
 * @param {Map<string, object>} p.freshRows 今回の L1 (getStatsList 全 collectArea) を正規化した行。key=statsDataId
 * @param {object} p.manifest 直前の manifest ({ failed, quarantined })
 * @param {number[]} p.metaScope meta を取る collectArea (例 [2,3]。0 = 該当なし)
 * @param {string[]} [p.metaStatCodes] collectArea に関係なく meta を取る調査コード (例 家計調査 "00200561")
 * @param {string[]} [p.metaTableIds] collectArea に関係なく meta を取る表 (指標が参照する表。表の写しが目録を要る)
 * @param {number} [p.maxMeta] 今回 fetch する上限件数
 */
export function buildPlan({ existingTables, freshRows, manifest, metaScope, metaStatCodes = [], metaTableIds = [], maxMeta = Infinity }) {
  const existingById = new Map(existingTables.map((t) => [t.statsDataId, t]));
  const statCodes = new Set(metaStatCodes);
  const tableIds = new Set(metaTableIds);
  const inScope = (row) =>
    (row.collectAreas ?? [row.collectArea]).some((ca) => metaScope.includes(Number(ca))) ||
    statCodes.has(row.statCode) || tableIds.has(row.statsDataId);
  const quarantined = new Set((manifest.quarantined ?? []).map((q) => q.id));
  const failedById = new Map((manifest.failed ?? []).map((f) => [f.id, f]));

  const newRows = [];
  const updatedRows = [];
  const seenIds = new Set();

  for (const [id, row] of freshRows) {
    seenIds.add(id);
    const existing = existingById.get(id);
    if (!existing || existing.removedAt) {
      newRows.push(row);
    } else if (
      existing.meta
        ? existing.meta.sourceUpdatedDate !== row.updatedDate
        : // meta の無い表は、取得対象か一覧の更新日が変わったときだけ動かす。対象外の表 (該当なし約 20 万件) を
          // 毎回 updated にすると、全 shard を毎月書き直すことになる
          inScope(row) || existing.updatedDate !== row.updatedDate
    ) {
      updatedRows.push(row);
    }
  }

  const removedIds = [...existingById.keys()].filter((id) => !seenIds.has(id));

  const queuedIds = new Set([...newRows, ...updatedRows].map((r) => r.statsDataId));
  const retryRows = [...failedById.entries()]
    .filter(([id, f]) => !quarantined.has(id) && f.attempts < MAX_ATTEMPTS && !queuedIds.has(id))
    .sort((a, b) => a[1].attempts - b[1].attempts)
    .map(([id]) => freshRows.get(id))
    .filter(Boolean);

  // 地域の軸の判定規則が変わる前に保存した meta (regionStatus を持たない) は、表が更新されなくても取り直して判定し直す。
  // 新規・更新・再試行の後ろに並べるので、時間予算の余りで数回の run に分けて進む。順番は、誤って 47 県の表と
  // 数えていた可能性のある表 (has47Pref) → 地域を読めなかった表 (複合軸に地域が入っている可能性) → 残り。
  // 取得に失敗している表は再試行の枠 (回数の上限つき) だけで扱い、ここでは並べない。
  const rejudgeOrder = (meta) => (meta.has47Pref ? 0 : meta.areaKind === "unknown" ? 1 : 2);
  const rejudgeRows = [...freshRows.entries()]
    .map(([id, row]) => ({ row, existing: existingById.get(id) }))
    .filter(({ row, existing }) =>
      existing?.meta && !existing.removedAt && existing.meta.regionStatus === undefined &&
      !queuedIds.has(row.statsDataId) && !failedById.has(row.statsDataId) && !quarantined.has(row.statsDataId) && inScope(row))
    .sort((a, b) => rejudgeOrder(a.existing.meta) - rejudgeOrder(b.existing.meta))
    .map(({ row }) => row);

  const toFetchMeta = [...[...newRows, ...updatedRows, ...retryRows].filter(inScope), ...rejudgeRows].slice(0, maxMeta);

  return { newRows, updatedRows, removedIds, retryRows, rejudgeRows, toFetchMeta };
}

/**
 * 一覧 (L1) の取得行数を e-Stat が示した総件数 (getStatsList の NUMBER) と照合する。
 * NUMBER は表の数ではなく行の数 (複数の集計地域区分を持つ表は区分ごとに 1 行) なので、重複を除く前の行数と比べる。
 * 合わなければ索引を書かずに止める (fail-closed)。件数を照合していなかったため、集計地域区分「該当なし」の
 * 約 20 万表と全国区分の約 8 千表が欠けたまま 1 か月以上気づかれなかった (2026-11-02)。
 * crawl 中に e-Stat 側で表が増減するとずれることがあるが、許容幅は設けない (翌回の run で再取得する)。
 */
export function checkListCompleteness({ expectedTotal, fetchedRows }) {
  if (!Number.isFinite(expectedTotal) || expectedTotal <= 0) {
    return { ok: false, expectedTotal, fetchedRows, reason: "e-Stat の総件数 (NUMBER) を読めない" };
  }
  if (fetchedRows !== expectedTotal) {
    return { ok: false, expectedTotal, fetchedRows, reason: `取得 ${fetchedRows} 行 ≠ e-Stat の総件数 ${expectedTotal} 行` };
  }
  return { ok: true, expectedTotal, fetchedRows, reason: null };
}

/** meta 取得結果 (成功/未実施/既存流用) を表行にマージする */
export function upsertTableRow(existingRow, freshRow, metaResult) {
  const row = { ...freshRow, removedAt: null };
  if (metaResult?.ok) {
    row.meta = metaResult.meta;
  } else if (existingRow?.meta) {
    row.meta = existingRow.meta;
  } else {
    row.meta = null;
  }
  return row;
}

/** L1 から消えた表に removedAt を付ける (meta は保持し削除しない) */
export function markRemoved(existingRow, now) {
  return { ...existingRow, removedAt: now };
}

export function recordFetchSuccess(manifest, id) {
  return { ...manifest, failed: (manifest.failed ?? []).filter((f) => f.id !== id) };
}

export function recordFetchFailure(manifest, id, error, now) {
  const failed = [...(manifest.failed ?? [])];
  const quarantined = [...(manifest.quarantined ?? [])];
  const idx = failed.findIndex((f) => f.id === id);
  const attempts = (idx >= 0 ? failed[idx].attempts : 0) + 1;
  const lastError = String(error).slice(0, 200);
  if (attempts >= MAX_ATTEMPTS) {
    if (idx >= 0) failed.splice(idx, 1);
    quarantined.push({ id, attempts, lastError, lastAttemptAt: now });
    return { ...manifest, failed, quarantined };
  }
  const entry = { id, attempts, lastError, lastAttemptAt: now };
  if (idx >= 0) failed[idx] = entry;
  else failed.push(entry);
  return { ...manifest, failed, quarantined };
}

/** 索引行から調査 (statCode) 単位の名簿を集計する */
export function computeSurveysSummary(tables) {
  const bySt = new Map();
  for (const t of tables) {
    if (t.removedAt || !t.statCode) continue;
    if (!bySt.has(t.statCode)) {
      bySt.set(t.statCode, {
        statCode: t.statCode,
        statName: t.statName,
        govOrg: t.govOrg,
        tablesByCollectArea: {},
        metaFetched: 0,
      });
    }
    const s = bySt.get(t.statCode);
    const ca = String(t.collectArea ?? "unknown");
    s.tablesByCollectArea[ca] = (s.tablesByCollectArea[ca] ?? 0) + 1;
    if (t.meta) s.metaFetched++;
  }
  return [...bySt.values()].sort((a, b) => a.statCode.localeCompare(b.statCode));
}
