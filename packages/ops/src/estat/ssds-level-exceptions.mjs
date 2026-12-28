// 県版候補の例外の判断 (data/estat/ssds-level-exceptions/decisions.json) を読む。
// merge / hold / exclude (確かめたうえで載せない) は拡充の次バッチから外し、independent の単位表記差だけ検査の単位差異から外す。

const FINANCE_ISSUE = "県集計の純計・総計を確認";

/** 次バッチに出さない候補 ID (統合先がある・保留・対象外)。 */
export function excludedIds(ledger) {
  return new Set(ledger.decisions.filter(d => d.decision !== "independent").map(d => d.id));
}

/** 台帳が同一と確かめた単位の表記差か。観測値の単位と市区町村の単位が両方一致したときだけ true。 */
export function unitAccepted(ledger, id, observed, city) {
  const d = ledger.decisions.find(x => x.id === id);
  return !!d && d.decision === "independent" && !!d.unitAccepted &&
    d.unitAccepted.observed === observed && d.unitAccepted.city === city;
}

/**
 * 台帳の整合を返す (空なら通過)。
 * - 候補 ID はキューに実在し、重複しない
 * - merge は統合先が実在する metric key、hold は再検査条件を持つ
 * - 根拠は 1 件以上で、取得日付き
 * - 判断時の検査の issues が、今の検査結果と食い違えば再判断が要る
 * - merge / hold / exclude が検査を通過扱い (verifiedProposal) になっていない
 * settledIds: 候補でなくなった (定義にして公開した) 項目の ID。検査は候補だけを対象にするので、検査結果が無くてよい
 */
export function validateLedger(ledger, { queueIds, audit, metricKeys, verifiedProposal, settledIds = new Set() }) {
  const errors = [];
  const seen = new Set();
  for (const d of ledger.decisions) {
    const at = `${d.id} ${d.title}`;
    if (seen.has(d.id)) errors.push(`${at}: 重複`);
    seen.add(d.id);
    if (!queueIds.has(d.id)) errors.push(`${at}: キューに無い`);
    if (!d.evidence?.length || d.evidence.some(e => !/^\d{4}-\d{2}-\d{2}$/.test(e.retrievedAt ?? ""))) errors.push(`${at}: 根拠か取得日が無い`);
    if (d.decision === "merge") {
      if (!d.mergeInto?.length) errors.push(`${at}: 統合先が無い`);
      for (const k of d.mergeInto ?? []) if (!metricKeys.has(k)) errors.push(`${at}: 統合先 ${k} が実在しない`);
    }
    if (d.decision === "hold" && !d.recheck?.condition) errors.push(`${at}: 保留に再検査条件が無い`);
    if (d.decision === "independent" && d.unitAccepted && !d.evidence.length) errors.push(`${at}: 単位の根拠が無い`);
    const check = audit.checks[d.id];
    if (!check) { if (!settledIds.has(d.id)) errors.push(`${at}: 検査結果が無い`); continue; }
    const now = new Set(check.issues);
    const known = new Set(d.auditIssues);
    const stale = [...now].filter(i => !known.has(i));
    if (stale.length) errors.push(`${at}: 判断時に無かった検査の指摘 ${stale.join("・")} (再判断)`);
    if (d.decision !== "independent" && verifiedProposal(check)) errors.push(`${at}: ${d.decision} なのに検査を通過している (再判断)`);
  }
  for (const c of ledger.indicatorCandidates) {
    const at = `候補 ${c.slug}`;
    if (!c.evidence?.length) errors.push(`${at}: 根拠が無い`);
    if (c.decision === "merge" && !c.mergeInto?.length) errors.push(`${at}: 統合先が無い`);
    for (const k of c.mergeInto ?? []) if (!metricKeys.has(k)) errors.push(`${at}: 統合先 ${k} が実在しない`);
    if (c.decision === "hold" && !c.recheck?.condition) errors.push(`${at}: 保留に再検査条件が無い`);
  }
  // 市町村財政: 合計との突き合わせが済んだ noted だけ audit の指摘が外れ、hold と未分類には残る
  const flagged = new Set(Object.entries(audit.checks).filter(([, c]) => c.issues.includes(FINANCE_ISSUE)).map(([id]) => id));
  const classified = new Set();
  for (const f of ledger.finance.items) {
    const at = `財政 ${f.id} ${f.title}`;
    if (classified.has(f.id)) errors.push(`${at}: 重複`);
    classified.add(f.id);
    if (f.decision === "noted" && !f.comparison) errors.push(`${at}: 市区町村の合計と突き合わせずに採用可にしている`);
    if (f.decision === "noted" && flagged.has(f.id)) errors.push(`${at}: 検査の結果が古い (npm run estat:expansion-audit)`);
    if (f.decision === "hold" && (!f.reason || !f.recheck?.condition)) errors.push(`${at}: 保留に理由か再検査条件が無い`);
    if (f.decision === "exclude" && !f.reason) errors.push(`${at}: 対象外に理由が無い`);
    if (f.decision === "hold" && audit.checks[f.id] && !flagged.has(f.id)) errors.push(`${at}: 保留なのに検査の指摘が無い`);
  }
  for (const id of flagged) if (!classified.has(id)) errors.push(`財政 ${id}: 未分類`);
  if (!ledger.finance.basis.evidence?.length) errors.push("財政: 根拠が無い");
  return errors;
}

/** 市町村財政の県の値に付ける注記。突き合わせ済み (noted) でなければ null (audit が保留のまま残す) */
export function financeNote(ledger, id) {
  const item = ledger.finance.items.find(f => f.id === id);
  return item?.decision === "noted" ? ledger.finance.basis.noteText : null;
}
