// 同一投稿の反応とタグ経由の観測を並べる。比較期間や共有リンクをまたいで合算しない。
export const scopes = {
  x: 'X・投稿リンク',
  profile: 'Instagram・題材リンク',
  food: 'Instagram・食費から各表',
} as const;
export type Scope = keyof typeof scopes;
export interface WindowResult {
  days: number;
  periodStart: string;
  periodEnd: string;
  due: string;
  state: string;
  at?: string;
  traffic: { sessions: number; engaged: number; views: number } | null;
  ads: { impressions: number; yen: number } | null;
  adsFailed: boolean;
}
export interface ImpactRow {
  id: number;
  scope: Scope;
  title: string;
  caption: string;
  time: string;
  url: string | null;
  status: string;
  landing: string;
  social: {
    at: string;
    exposure: number;
    shares: number;
    likes: number | null;
    comments: number | null;
    saves: number | null;
  } | null;
  windows: WindowResult[];
  next: {
    question: string;
    href: string;
    clicks: number | null;
    impressions: number | null;
  } | null;
}
export const ratio = (
  n: number | null | undefined,
  d: number | null | undefined,
  scale = 1
) => (n != null && d != null && d > 0 ? (n / d) * scale : null);
export function decision(row: ImpactRow, w: WindowResult) {
  if (!row.url) return row.status === '公開未確認' ? '公開を照合' : '公開待ち';
  if (!w.traffic) return w.state === '集計待ち' ? '集計待ち' : '流入を確認';
  if (!w.traffic.sessions)
    return row.scope === 'x' ? '誘導文を改善' : 'プロフィールを改善';
  if (!w.traffic.engaged) return '着地先を改善';
  if (!w.ads) return w.adsFailed ? '広告集計を確認' : '広告行を確認';
  if (!w.ads.impressions) return '広告表示を確認';
  if (!row.social?.exposure) return '反応を確認';
  // 再検証を提案するための運用上の下限。統計的な有意差や増収の判定ではない。
  if (w.days !== 7 || w.traffic.engaged < 3 || !w.ads.yen) return '観測を継続';
  return '関連題材を試す';
}
export const advice: Record<ReturnType<typeof decision>, string> = {
  公開を照合: '本人の投稿URLと時刻を確認。二重投稿を避け、再送しない。',
  公開待ち: '公開を確認してから集計を開始します。',
  集計待ち:
    '初週は公開日から7暦日。反応は公開から168〜192時間の記録を使います。',
  流入を確認:
    '計測用リンクと国内GA4の取得履歴を確認。行がなければ判断を保留します。',
  誘導文を改善:
    '地図から読み取れない地元の順位をリンク先で確かめられると明記する。',
  プロフィールを改善:
    '動画の最後にプロフィールのリンク名と、表で探す語を表示する。',
  着地先を改善: 'スマホで目的の統計表や地元の順位まで何回操作するか確認する。',
  広告集計を確認: 'GA4の取得履歴・AdSenseとの連携・通貨設定を確認する。',
  広告行を確認:
    '該当する広告の記録がありません。ゼロ円と判断せず、再取得結果を確認する。',
  広告表示を確認:
    '表示回数とページ上の広告の読み込みを確認する。設定は自動変更しません。',
  反応を確認: '媒体の表示・再生と共有の取得日時を確認する。',
  観測を継続:
    '初週の関与と収益を再確認。少数の訪問や公開前を含む28日だけでは採用を決めません。',
  関連題材を試す:
    '同じ形式と誘導先の設定で、関連題材の反応と国内流入をもう一度検証する。',
};
export function compare(row: ImpactRow, period: number) {
  const w = row.windows.find((t) => t.days === period);
  if (!w) throw Error('比較期間を確認 #' + row.id);
  return {
    row,
    w,
    action: decision(row, w),
    shares: ratio(row.social?.shares, row.social?.exposure, 100),
    sessions: w.traffic?.sessions ?? null,
    engaged: w.traffic?.engaged ?? null,
    views: w.traffic?.views ?? null,
    yen: w.ads?.yen ?? null,
    rpm: ratio(w.ads?.yen, w.traffic?.views, 1000),
  } as const;
}
export type Comparison = ReturnType<typeof compare>;
export function shortlist(rows: Comparison[]) {
  // 異なる計測単位を競わせず、各導線で次の検証候補を1件まで。
  return Object.keys(scopes).flatMap((scope) =>
    rows
      .filter(
        (r) =>
          r.row.scope === scope && r.action === '関連題材を試す' && r.row.next
      )
      .sort(
        (a, b) =>
          (b.yen ?? 0) - (a.yen ?? 0) ||
          (b.engaged ?? 0) - (a.engaged ?? 0) ||
          (b.row.next?.clicks ?? -1) - (a.row.next?.clicks ?? -1) ||
          a.row.id - b.row.id
      )
      .slice(0, 1)
  );
}
