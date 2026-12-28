import { hrefFor } from '@stats47/data-configs/content/href';

import { ExternalAnchor } from '@/components/atoms/ExternalAnchor';
import Link from '@/components/atoms/SiteLink';
import { ContentDisclosure, FaqSection } from '@/components/content';
import { PanelGrid } from '@/components/layout';
import { ValueTable } from '@/components/surface';

import guide from '../../../../../../data/themes/local-finance-guide.json';
import lessons from '../../../../../../data/themes/local-finance-lessons.json';

import { GuideGlossary, GuideLessonLink, GuideReader, GuideRegionLink, GuideRegionPicker } from './GuideControls';

const chapters = [...new Set(lessons.map((lesson) => lesson.chapter))];
const linkClass = 'text-primary underline underline-offset-4';
const rankingLinks = new Map([
  [7, [['local-allocation-tax-prefecture', '交付税の総額'], ['local-allocation-tax-ratio-pref-finance', '歳入に占める割合']]],
  [9, [['fiscal-strength-index-prefecture', '財政力指数']]],
  [15, [['current-balance-ratio', '経常収支比率']]],
  [18, [['real-public-debt-service-ratio', '実質公債費比率'], ['future-burden-ratio', '将来負担比率']]],
]);

function Lesson({ lesson }: { lesson: (typeof lessons)[number] }) {
  const { id, title, answer, paragraphs, example, question, solution, caution, sources } = lesson;
  const visual = guide.visuals.find((item) => item.lesson === id);
  if (!visual) throw new Error(`Missing finance guide table for lesson ${id}`);
  const rankings = rankingLinks.get(id);
  const related = guide.terms.filter((entry) => entry.lesson === id);
  return (
    <ContentDisclosure
      title={title}
      headingLevel={3}
      leading={<span className="inline-block min-w-12 text-xs tabular-nums text-muted-foreground">第{id}講</span>}
      bordered={false}
    >
      <div id={`lesson-${id}`} className="min-w-0 scroll-mt-32 space-y-4 leading-7 [overflow-wrap:anywhere]">
        <p className="font-semibold">{answer}</p>
        {paragraphs.map((paragraph) => <p key={paragraph}>{paragraph}</p>)}
        <ValueTable
          caption={visual.caption}
          ariaLabel={visual.caption}
          scrollRegion
          columns={visual.headers.map((header, i) => {
            const numeric = i > 0 && visual.rows.every((row) =>
              /^[+−△-]?[0-9,.]+(?:円|万円|億円|%|％|人|位|倍)?$/.test(row[i])
            );
            return {
              key: String(i), header, rowHeader: i === 0,
              align: numeric ? undefined : 'left',
              className: numeric ? undefined : 'whitespace-normal!',
            };
          })}
          rows={visual.rows.map((cells, i) => ({ key: String(i), cells }))}
        />
        <p>{example}</p>
        <p className="border-l-2 border-primary pl-3"><strong>読み違えやすい点　</strong>{caution}</p>
        <div className="space-y-2 bg-muted/50 p-4">
          <h4 className="font-semibold">自分で確かめる</h4>
          <p>{question}</p>
          <GuideRegionLink lesson={id} />
          <ContentDisclosure title="解答と考え方" headingLevel={3} bordered={false}>
            <p>{solution}</p>
          </ContentDisclosure>
        </div>
        {rankings && (
          <div className="flex flex-wrap gap-x-4" data-nav-surface="theme_ranking">
            <span>都道府県ランキング</span>
            {rankings.map(([rankingKey, name]) => (
              <Link key={rankingKey} href={hrefFor('ranking', { rankingKey })} className={linkClass}>{name}</Link>
            ))}
          </div>
        )}
        {related.length > 0 && (
          <ContentDisclosure title={`この講の用語（${related.length}語）`} headingLevel={3} bordered={false}>
            <dl className="space-y-2">
              {related.map(({ term, definition }) => (
                <div key={term}><dt className="font-semibold">{term}</dt><dd>{definition}</dd></div>
              ))}
            </dl>
          </ContentDisclosure>
        )}
        <div className="space-y-1 text-sm">
          <h4 className="font-medium">出典・参考資料</h4>
          <ul className="space-y-1" data-nav-surface="theme_evidence">
            {sources.map(({ label, url }) => (
              <li key={label + url}><ExternalAnchor className={linkClass} href={url}>{label}<span className="sr-only">（新しいタブ）</span></ExternalAnchor></li>
            ))}
          </ul>
        </div>
        <nav className="flex flex-wrap justify-between gap-3 border-t pt-3" aria-label={`第${id}講の前後`} data-nav-surface="theme_section">
          {id > 1 && <GuideLessonLink className={linkClass} lesson={id - 1}>前の講へ</GuideLessonLink>}
          <a href="#contents" className={linkClass}>目次へ</a>
          {id < lessons.length && <GuideLessonLink className={linkClass} lesson={id + 1}>第{id + 1}講へ進む</GuideLessonLink>}
        </nav>
      </div>
    </ContentDisclosure>
  );
}

/** 24講と演習はHTMLに残し、展開した講だけが画面の高さを使う。 */
export function FinanceGuide() {
  return (
    <GuideReader>
      <PanelGrid>
        <div id="contents" className="scroll-mt-20 space-y-4">
          <GuideRegionPicker />
          <nav className="flex flex-wrap items-baseline gap-x-5 gap-y-2 text-sm" aria-label="集計単位別の指標索引" data-nav-surface="theme_ranking">
            <span className="font-medium">指標を探す</span>
            <Link className={linkClass} href={hrefFor('theme', { themeSlug: 'local-finance' }) + '#theme-metrics'}>
              都道府県別の全指標・出典調査
            </Link>
            <Link className={linkClass} href={hrefFor('municipality-theme', { themeSlug: 'local-finance' })}>
              全国の市区町村別の指標一覧
            </Link>
          </nav>
          <nav className="flex flex-wrap gap-x-5 gap-y-2 text-sm" aria-label="読み始めるところ" data-nav-surface="theme_section">
            <GuideLessonLink className={linkClass} lesson={1}>最初から学ぶ</GuideLessonLink>
            <GuideLessonLink className={linkClass} lesson={7}>交付税を比べる</GuideLessonLink>
            <GuideLessonLink className={linkClass} lesson={15}>黒字と財政の余裕</GuideLessonLink>
            <GuideLessonLink className={linkClass} lesson={24}>決算カードの実習</GuideLessonLink>
            <a className={linkClass} href="#questions">よくある質問</a>
            <a className={linkClass} href="#terms">用語を調べる</a>
          </nav>
        </div>
        {chapters.map((chapter, i) => (
          <section key={chapter} className="min-w-0 [&_summary]:scroll-mt-20">
            <h2 className="mb-2 flex items-baseline gap-3 font-semibold">
              <span className="text-sm font-medium text-muted-foreground">第{i + 1}章</span>
              {chapter}
            </h2>
            <div className="divide-y divide-border">
              {lessons.filter((lesson) => lesson.chapter === chapter).map((lesson) => (
                <Lesson key={lesson.id} lesson={lesson} />
              ))}
            </div>
          </section>
        ))}
        <div id="questions" className="scroll-mt-20">
          <FaqSection
            title="地方財政のよくある質問"
            items={guide.questions}
            renderAnswer={(answer, item) => {
              const question = guide.questions.find(({ question }) => question === item.question);
              return <p>{answer} {question && <GuideLessonLink className={linkClass} lesson={question.lesson}>第{question.lesson}講で確かめる</GuideLessonLink>}</p>;
            }}
          />
        </div>
        <GuideGlossary terms={guide.terms} />
      </PanelGrid>
    </GuideReader>
  );
}
