/**
 * 問いの台帳 (data/geo/questions/questions.json) の意味の検査 (GEO-QUESTION-DESIGN-01)。
 * 形は同じ場所の JSON Schema、dataId・metricKey の実在は check-datasets の refs が見る。ここは両方で見えない決まりを見る:
 * 問いが分析の型を持つこと・公開するのは 1 本ずつ決めること・因果を断定する言い回しが無いこと・検算が書いてあること。
 */
export interface LedgerAnalysisType {
  id: string;
  groupings: string[];
  measureForms: string[];
  invariants: string[];
}
export interface LedgerQuestion {
  slug: string;
  analysisType: string;
  publication: { status: string };
  notClaimed: string;
  lead: string;
  cautions: string[];
  inputs: { role: string }[];
}
export interface QuestionLedger {
  analysisTypes: LedgerAnalysisType[];
  questions: LedgerQuestion[];
}

/** ページの文言に書いてはいけない因果の断定 (「〜とは言っていません」は notClaimed に書くので notClaimed は対象外) */
export const CAUSAL_CLAIM_PATTERNS: readonly RegExp[] = [/のおかげ/, /が原因/, /により(増え|減っ|伸び)/, /ため(人口|出荷額|宿泊者)が(増|減|伸)/, /効果があ(る|った)/];

export function validateQuestionLedger(ledger: QuestionLedger, options: { maxFirstPublished?: number } = {}): string[] {
  const errors: string[] = [];
  const maxFirst = options.maxFirstPublished ?? 1;
  const typeIds = ledger.analysisTypes.map((type) => type.id);
  if (new Set(typeIds).size !== typeIds.length) errors.push("analysisTypes の id が重複している");
  if (ledger.analysisTypes.length > 2) errors.push(`分析の型は 2 つに絞る (2026-11-30 オーナー判断): 現在 ${ledger.analysisTypes.length}`);
  for (const type of ledger.analysisTypes) {
    if (type.invariants.length === 0) errors.push(`${type.id}: 検算 (invariants) が無い`);
  }
  const slugs = ledger.questions.map((question) => question.slug);
  if (new Set(slugs).size !== slugs.length) errors.push("questions の slug が重複している");
  const used = new Set<string>();
  for (const question of ledger.questions) {
    if (!typeIds.includes(question.analysisType)) errors.push(`${question.slug}: 分析の型 ${question.analysisType} が analysisTypes に無い`);
    used.add(question.analysisType);
    if (!question.inputs.some((input) => input.role === "grouping")) errors.push(`${question.slug}: 組の決め方の入力 (role=grouping) が無い`);
    if (!question.inputs.some((input) => input.role === "measure")) errors.push(`${question.slug}: 値の入力 (role=measure) が無い`);
    for (const text of [question.lead, ...question.cautions]) {
      for (const pattern of CAUSAL_CLAIM_PATTERNS) {
        if (pattern.test(text)) errors.push(`${question.slug}: 因果を断定する言い回し ${pattern} が本文にある: ${text.slice(0, 30)}`);
      }
    }
    if (!question.notClaimed.includes("言っていません")) errors.push(`${question.slug}: notClaimed が「言っていません」で終わる形ではない`);
  }
  for (const id of typeIds) if (!used.has(id)) errors.push(`分析の型 ${id} を使う問いが無い`);
  const firstCount = ledger.questions.filter((question) => question.publication.status === "first").length;
  if (firstCount > maxFirst) errors.push(`最初に公開する問い (status=first) は ${maxFirst} 本まで: 現在 ${firstCount}`);
  return errors;
}
