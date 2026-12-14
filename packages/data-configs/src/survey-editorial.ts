/**
 * 調査ハブ (/survey/<id>) の編集コンテンツ。
 *
 * 記録の正本は `data/surveys/editorial/editorial.json` (カタログの surveys.editorial。JSON Schema 付き)。
 * ここは型・読み込み・問いの必須数の関数だけを持つ。調査 id と指標キーの実在は check-datasets が refs で止める。
 * web の調査ハブは apps/web/src/features/survey/survey-editorial.ts を通してここを読む。
 */
import editorial from '../../../data/surveys/editorial/editorial.json';

export interface SurveyReaderQuestion {
  question: string;
  rankingKey: string;
  /** ランキングの見せ方 (?norm=)。転送済みの旧キーの問いを、転送先の見せ方へ繋ぐ。省略時は既定の見せ方 */
  norm?: string;
}

/**
 * 調査の実施周期 (毎年でない調査だけ書く)。実施年 = anchorYear から intervalYears の倍数だけ離れた年。
 * ハブ冒頭の最新年を、掲載データの年のうち実施年に当たる年から出すのに使う。
 */
export interface SurveyCycle {
  intervalYears: number;
  anchorYear: number;
}

/**
 * 調査そのものの仕様。公式ページで確かめたものだけを持つ (指標の定義から推測して埋めない)。
 * period は、その調査の指標の yearFormat (年度か暦年か) を確かめる根拠になる。
 */
export interface SurveySpec {
  method: 'census' | 'sample' | 'administrative' | 'derived';
  frequency: 'monthly' | 'quarterly' | 'annual' | 'periodic' | 'irregular';
  period: 'calendar-year' | 'fiscal-year' | 'point-in-time' | 'other';
  referenceDate?: string;
  target: string;
  sources: ReadonlyArray<{ title: string; url: string; observedAt: string }>;
}

export interface SurveyEditorialContent {
  summary: string;
  whatYouCanLearn: readonly string[];
  readerQuestions: readonly SurveyReaderQuestion[];
  caveats: readonly string[];
  /** ハブ冒頭の地域の表記。省略時は「47都道府県」。都市別の値を集める調査はここで言い換える */
  areaLabel?: string;
  /** 調査の実施周期。省略時は毎年の調査として、ハブ冒頭に掲載データの最新年を出す */
  surveyCycle?: SurveyCycle;
  /** 「この調査を使う記事」の先頭に置く記事 (公開済みのものだけ出る)。残りは公開日の新しい順 */
  relatedArticleSlugs?: readonly string[];
  /** 調査の仕様 (公式ページで確かめた調査だけ) */
  spec?: SurveySpec;
}

export function requiredSurveyReaderQuestionCount(
  activeRankingCount: number
): number {
  return Math.min(3, Math.max(0, activeRankingCount));
}

const SURVEY_EDITORIAL_BY_ID: ReadonlyMap<string, SurveyEditorialContent> =
  new Map(
    (editorial.entries as ReadonlyArray<SurveyEditorialContent & { surveyId: string }>).map(
      ({ surveyId, ...content }) => [surveyId, content]
    )
  );

export function getSurveyEditorialContent(
  surveyKey: string
): SurveyEditorialContent | null {
  return SURVEY_EDITORIAL_BY_ID.get(surveyKey) ?? null;
}
