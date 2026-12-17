import { findGeoQuestion, geoQuestionHref, isGeoQuestionPublished } from '@stats47/gis/geo-questions';

import type { Metadata } from 'next';

/**
 * 問いのページの metadata。文言・公開の状態は問いの台帳 (data/geo/questions) が決める。
 * 公開 (status が first) の問いだけ索引に出し、試作は noindex のまま (canonical は常に自分の URL)。
 */
export function geoQuestionMetadata(slug: string): Metadata {
  const question = findGeoQuestion(slug);
  return {
    title: question?.question ?? '地域分析',
    description: question?.lead,
    alternates: { canonical: geoQuestionHref(slug) },
    robots: question && isGeoQuestionPublished(question) ? undefined : 'noindex, follow',
  };
}
