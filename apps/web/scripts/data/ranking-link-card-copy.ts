/**
 * ランキングの共有画像だけに使う短い見出し。ページの題名 (data/metrics の title) は変えない。
 * 画像の見出しは 5 行・64px に収まらないと resolveLinkCardTitleLayout が例外を投げ、
 * 1 件でも落ちると公開の一覧の作り直し (sync-ranking-keys.yml) 全体が止まる。
 */
export const RANKING_LINK_CARD_COPY: Readonly<Record<string, { sourceTitle: string; title: string }>> = {
  'main-households-nearest-elderly-day-service-250-500m': {
    sourceTitle: '最寄りの老人デイサービスセンターまでの距離が250～500m未満の住宅に住んでいる主世帯数',
    title: '老人デイサービスセンターまで250～500m未満の主世帯数',
  },
  'main-households-nearest-elderly-day-service-500-1000m': {
    sourceTitle: '最寄りの老人デイサービスセンターまでの距離が500～1000m未満の住宅に住んでいる主世帯数',
    title: '老人デイサービスセンターまで500～1000m未満の主世帯数',
  },
  'main-households-nearest-elderly-day-service-1000-2000m': {
    sourceTitle: '最寄りの老人デイサービスセンターまでの距離が1,000～2,000m未満の住宅に住んでいる主世帯数',
    title: '老人デイサービスセンターまで1～2km未満の主世帯数',
  },
  'main-households-nearest-elderly-day-service-2000m-plus': {
    sourceTitle: '最寄りの老人デイサービスセンターまでの距離が2,000m以上の住宅に住んでいる主世帯数',
    title: '老人デイサービスセンターまで2km以上の主世帯数',
  },
  'ordinary-households-nearest-elderly-day-service-250-500m': {
    sourceTitle: '最寄りの老人デイサービスセンターまでの距離が250～500m未満の住宅に住んでいる普通世帯数',
    title: '老人デイサービスセンターまで250～500m未満の普通世帯数',
  },
  'ordinary-households-nearest-elderly-day-service-500-1000m': {
    sourceTitle: '最寄りの老人デイサービスセンターまでの距離が500～1000m未満の住宅に住んでいる普通世帯数',
    title: '老人デイサービスセンターまで500～1000m未満の普通世帯数',
  },
  'ordinary-households-nearest-elderly-day-service-1000-2000m': {
    sourceTitle: '最寄りの老人デイサービスセンターまでの距離が1,000～2,000m未満の住宅に住んでいる普通世帯数',
    title: '老人デイサービスセンターまで1～2km未満の普通世帯数',
  },
  'ordinary-households-nearest-elderly-day-service-2000m-plus': {
    sourceTitle: '最寄りの老人デイサービスセンターまでの距離が2,000m以上の住宅に住んでいる普通世帯数',
    title: '老人デイサービスセンターまで2km以上の普通世帯数',
  },
  'ordinary-households-nearest-elderly-day-service-under-250m': {
    sourceTitle: '最寄りの老人デイサービスセンターまでの距離が250m未満の住宅に住んでいる普通世帯数',
    title: '老人デイサービスセンターまで250m未満の普通世帯数',
  },
  'fixed-term-temporary-worker-share-other-services': {
    sourceTitle: '廃棄物処理・警備・人材派遣などのサービス業で働く人に占める有期雇用・臨時雇用の割合',
    title: '廃棄物処理・警備・派遣などで働く人の有期・臨時雇用の割合',
  },
};

export function resolveRankingLinkCardTitle(key: string, title: string): string {
  const copy = RANKING_LINK_CARD_COPY[key];
  if (!copy) return title;
  if (title !== copy.sourceTitle) {
    throw new Error(`${key}: ranking title changed; review the short link-card title`);
  }
  return copy.title;
}
