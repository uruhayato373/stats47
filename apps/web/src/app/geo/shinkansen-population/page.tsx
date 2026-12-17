import { QuestionPage, geoQuestionMetadata } from '@/features/geo-questions';

import type { Metadata } from 'next';

const SLUG = 'shinkansen-population';

// 計算結果は R2 を実行時に読むので静的化しない (nextjs-ssg-preservation.md)
export const dynamic = 'force-dynamic';

// 文言・公開の状態は問いの台帳 (data/geo/questions)。公開は status が first の問いだけ、試作は noindex
export function generateMetadata(): Metadata {
  return geoQuestionMetadata(SLUG);
}

export default function Page() {
  return <QuestionPage slug={SLUG} />;
}
