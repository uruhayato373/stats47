export const checks = {
  accuracy: '統計・年・地域と着地先が一致',
  readable: 'スマホ・無音で判読できる',
  useful: 'サイトで続きを比較する理由がある',
  rights: '出典・利用条件を確認済み',
};
export const judgments = { keep: '採用候補', revise: '要修正', drop: '見送り' };
export type Assessment = {
  result: keyof typeof judgments;
  reason: string;
  reviewedAt: string;
  sha256: string;
  checks: (keyof typeof checks)[];
};
