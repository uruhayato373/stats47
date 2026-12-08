import Link from "next/link";

import { Cell, DataTable, Row } from "@/components/admin-ui";
import { Section, Stack } from "@/components/layout-primitives";
import { ErrorNote } from "@/components/ops/primitives";
import { NextActions } from "@/components/site/next-actions";
import { kpiIdOf } from "@/lib/improvements-by-kpi";
import { AREA_LABEL, type CandidateArea } from "@/lib/search-growth";
import { noteCirculation } from "@/lib/server/note-circulation";
import { searchGrowth } from "@/lib/server/search-growth";
import { hasError } from "@/lib/server/state-io";
import { todoBoard } from "@/lib/server/todo";

const LINK = "font-medium underline-offset-4 hover:underline";
const TOP_PENDING = 3;
const SEARCH_KPI = "search-clicks";
const AREA_HREF: Partial<Record<CandidateArea, string>> = { blog: "/site/blog", ranking: "/site/rankings", theme: "/site/themes" };

/** 台帳の題名は経緯まで書いた長文なので、タグを除いた最初の 1 文だけを出す (全文は効果の判定待ちの画面) */
function firstSentence(title: string): string {
  const text = title.replace(/\[[^\]]*\]/g, "").trim();
  const end = text.indexOf("。");
  return end < 0 ? text : text.slice(0, end + 1);
}

/** ホームの「今週の一手」: 検索流入を増やす候補のうち、承認済みと次に審査する上位、効果の判定待ちを 1 か所に出す */
export function NextMoves() {
  const growth = searchGrowth();
  if (hasError(growth)) return <ErrorNote error={growth.error} />;
  const approved = growth.rows.filter((r) => r.status === "approved");
  const pending = growth.rows.filter((r) => r.status === "pending").slice(0, TOP_PENDING);
  const effects = todoBoard().improvements.filter((r) => kpiIdOf(r.title) === SEARCH_KPI);
  const note = noteCirculation();
  const areas = (Object.keys(AREA_LABEL) as CandidateArea[]).filter((a) => growth.counts[a] > 0);
  return (
    <Section title="今週の一手" note={growth.stale ? `候補が古い (${growth.generatedAt.slice(0, 10)} 作成)。週次の取得が止まっていないか確かめる。` : undefined}>
      <Stack>
        <p className="m-0 text-sm text-muted-foreground">
          検索流入を増やす候補は{" "}
          {areas.map((a, i) => (
            <span key={a}>
              {i > 0 ? "・" : ""}
              {AREA_HREF[a] ? (
                <Link className={LINK} href={AREA_HREF[a] as string}>
                  {AREA_LABEL[a]} {growth.counts[a].toLocaleString("ja-JP")}
                </Link>
              ) : (
                `${AREA_LABEL[a]} ${growth.counts[a].toLocaleString("ja-JP")}`
              )}
            </span>
          ))}{" "}
          件。承認済みを先に、次に審査する上位 {TOP_PENDING} 件を続けて出す。
        </p>
        <NextActions rows={[...approved, ...pending]} showArea />
        {!hasError(note) && note.summary.sessions != null ? (
          <p className="m-0 text-sm text-muted-foreground">
            note からサイトへ来た訪問は {note.summary.sessions.toLocaleString("ja-JP")}{note.ga4Period ? ` (${note.ga4Period})` : ""}。導線が弱い記事が{" "}
            <Link className={LINK} href="/channel/note">
              {note.summary.weakCount} 本
            </Link>{" "}
            ある。
          </p>
        ) : null}
        {effects.length ? (
          <DataTable columns={["効果の判定待ち (検索のクリック)", "判定日"]}>
            {effects.map((e) => (
              <Row key={e.id}>
                <Cell>
                  <Link className={LINK} href="/strategy/effects">
                    {firstSentence(e.title)}
                  </Link>
                </Cell>
                <Cell nowrap>{e.due || "—"}</Cell>
              </Row>
            ))}
          </DataTable>
        ) : null}
      </Stack>
    </Section>
  );
}
