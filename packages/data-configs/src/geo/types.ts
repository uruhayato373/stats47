export const GEO_WORK_STATUSES = [
  'ready',
  'in-progress',
  'blocked',
  'gated',
  'candidate',
] as const;

/** 作業の状態 (ready / in-progress / blocked / gated / candidate)。Geo の分析・商品・公開計画が使う。 */
export type GeoWorkStatus = (typeof GEO_WORK_STATUSES)[number];

export type GeoContentSurfaceStatus =
  | 'ready'
  | 'draft'
  | 'gated';

export type GeoLaunchRole =
  | 'commercial-lead'
  | 'public-utility'
  | 'decision-support'
  | 'evidence-hub';

export interface GeoLaunchPlan {
  readonly order: number;
  readonly role: GeoLaunchRole;
  readonly audience: string;
  readonly readerJob: string;
  readonly promise: string;
  readonly hook: string;
  readonly borrowedPatterns: readonly string[];
  readonly surfaceOrder: readonly string[];
  readonly reusableOutputs: readonly string[];
  readonly evaluationWindowDays: 28;
  readonly successGate: string;
  readonly stopCondition: string;
}

/**
 * 1つのGeo分析を無料閲覧だけで終わらせず、記事・テーマ・県・SNS・有料再利用物へ
 * 接続する公開ライフサイクル。数値の正典は常にcanonical Geo分析とR2 artifactに置く。
 */
export interface GeoContentLifecycle {
  readonly contentId: string;
  readonly analysisId: string;
  readonly analysisSlug: string;
  readonly title: string;
  readonly themeKeys: readonly string[];
  readonly launch: GeoLaunchPlan;
  readonly free: {
    readonly canonicalPath: string;
    readonly dataPath: string;
    readonly methodPath: '/geo/method';
    readonly areaPathPattern: '/areas/{NN}';
    readonly status: GeoContentSurfaceStatus;
  };
  readonly editorial: {
    readonly topicKey: string;
    readonly blogSlug: string;
    readonly blogPath: string;
    readonly suggestedTitle: string;
    readonly status: GeoContentSurfaceStatus;
  };
  readonly social: {
    readonly campaign: string;
    readonly canonicalPolicy: string;
    readonly status: GeoContentSurfaceStatus;
  };
  /** 有料 note 記事。有料記事は分析と独立に管理するので、無い分析は null (geo-analysis-standards.md)。 */
  readonly paid: {
    readonly productId: string;
    readonly articleKey: string;
    readonly channel: 'note';
    readonly priceYen: number;
    readonly readerOutcome: string;
    readonly deliverables: readonly string[];
    readonly status: GeoContentSurfaceStatus;
  } | null;
  readonly publicationGates: readonly string[];
}

export interface GeoAnalysis {
  readonly id: string;
  readonly contentId: string;
  readonly slug: string;
  readonly title: string;
  readonly question: string;
  /** 単一指標の入口か、複数レイヤーから導く空間分析か。 */
  readonly analysisKind: 'baseline' | 'spatial-cross';
  /** 投稿・管理画面がランキングとの違いを機械判定する入力レイヤー。 */
  readonly sourceLayers: readonly {
    readonly id: string;
    readonly label: string;
    readonly geometry: 'prefecture' | 'mesh' | 'point' | 'polygon';
    /** 計算に使う層か、説明用に並べるだけの補助層かを混在させない。 */
    readonly role: 'calculation-input' | 'context-only';
    readonly usedInCalculation: boolean;
  }[];
  /** 数値を導いた決定的処理。AIに計算・空間判定を委ねない。 */
  readonly spatialOperations: readonly string[];
  readonly primaryMetricKey: string;
  /** snapshotで配信するmetric。投稿のclaimMetricKeyはこの集合外を参照できない。 */
  readonly metricKeys: readonly string[];
  readonly rankingKey?: string;
  /**
   * 空間分析の主指標を、単独のランキングとして公開している指標key。
   * ランキングページから分析の canonical 着地へ接続する。baseline の rankingKey とは別（こちらは分析自体がランキング）。
   */
  readonly relatedRankingKey?: string;
  /** R2 配信用 snapshot。ランキングを直接読む分析では省略する。 */
  readonly r2Key?: string;
  /** 入力SHA・途中artifact・集計値のlineage。細粒度地図を配信する分析で必須。 */
  readonly evidenceManifestKey?: string;
  readonly detailR2KeyPattern?: string;
  readonly status: GeoWorkStatus;
  readonly geography: 'prefecture';
  readonly comparisonLimit: number;
  readonly expectedObservationCount: number;
  readonly dataVersion: string;
  readonly evidenceCheckedAt: string;
  readonly sourceName: string;
  readonly sourceUrl: string;
  readonly caveats: readonly string[];
}

export interface GeoNoteProduct {
  readonly id: string;
  readonly articleKey: string;
  readonly title: string;
  readonly priceYen: number;
  readonly sourceContentIds: readonly string[];
  readonly readerOutcome: string;
  readonly deliverables: readonly string[];
  readonly status: GeoWorkStatus;
  readonly readinessGate: string;
}
