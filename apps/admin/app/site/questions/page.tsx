import Link from "next/link";

import { DataGrid, type GridColumn, type GridRow } from "@/components/admin-ui";
import { ErrorNote, PageHeading } from "@/components/ops/primitives";
import { hasError } from "@/lib/server/state-io";
import { QUESTION_STAGES, type QuestionRow } from "@/lib/question-progress";
import { questionProgress } from "@/lib/server/question-progress";

export const dynamic = "force-dynamic";
export const metadata = { title: "問い — stats47 admin" };

const LINK = "font-medium underline-offset-4 hover:underline";

const QUESTION_COLUMNS: GridColumn[] = [
  { id: "question", header: "問い", sortable: true },
  { id: "stage", header: "段階", sortable: true, nowrap: true },
  { id: "site", header: "サイト", numeric: true, sortable: true },
  { id: "note", header: "note", numeric: true, sortable: true },
  { id: "sns", header: "SNS", numeric: true, sortable: true },
  { id: "products", header: "商品", numeric: true, sortable: true },
];

const wired = (r: QuestionRow) => r.products * 1000 + r.figures * 100 + r.answers;

function toQuestionRow(r: QuestionRow): GridRow {
  return {
    id: r.id,
    facet: r.stage,
    search: `${r.id} ${r.question}`,
    sort: [r.question, r.stage, r.answers + r.evidence, r.relatedNotes, r.relatedPosts, r.products],
    cells: [
      <Link key="question" className={LINK} href={`/site/questions/${encodeURIComponent(r.id)}`}>
        {r.question}
      </Link>,
      r.stage,
      r.answers + r.evidence,
      r.relatedNotes,
      r.relatedPosts,
      r.products,
    ],
  };
}

/** 問いの一覧 (型 B)。問いごとに、配線された記事・note・SNS・商品の数と、どの段階で止まっているかを並べる。中身は問いの詳細で見る */
export default function QuestionsPage() {
  const data = questionProgress();
  return (
    <>
      <PageHeading title="問い" source="問いの台帳 + issue-links / 図の台帳 / external">
        <p className="m-0 text-sm text-muted-foreground">どの問いが、答えの記事から配信までのどこで止まっているか。</p>
      </PageHeading>
      {hasError(data) ? (
        <ErrorNote error={data.error} />
      ) : (
        <DataGrid
          columns={QUESTION_COLUMNS}
          rows={[...data.rows].sort((a, b) => wired(b) - wired(a)).map(toQuestionRow)}
          searchPlaceholder="問いを検索…"
          facets={QUESTION_STAGES.map((stage) => ({ value: stage, label: stage }))}
        />
      )}
    </>
  );
}
