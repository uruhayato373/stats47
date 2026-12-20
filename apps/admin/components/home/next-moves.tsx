import Link from "next/link";

import { Section, Stack } from "@/components/layout-primitives";
import { ErrorNote } from "@/components/ops/primitives";
import { NextActions } from "@/components/site/next-actions";
import { AREA_LABEL, type CandidateArea } from "@/lib/search-growth";
import { noteCirculation } from "@/lib/server/note-circulation";
import { searchGrowth } from "@/lib/server/search-growth";
import { hasError } from "@/lib/server/state-io";

const LINK = "font-medium underline-offset-4 hover:underline";
const TOP_PENDING = 3;
const AREA_HREF: Partial<Record<CandidateArea, string>> = { blog: "/site/blog", ranking: "/site/rankings", theme: "/site/themes" };

export function NextMoves() {
  const growth = searchGrowth();
  if (hasError(growth)) return <ErrorNote error={growth.error} />;
  const approved = growth.rows.filter((r) => r.status === "approved");
  const pending = growth.rows.filter((r) => r.status === "pending").slice(0, TOP_PENDING);
  const note = noteCirculation();
  const areas = (Object.keys(AREA_LABEL) as CandidateArea[]).filter((a) => growth.counts[a] > 0);
  return (
    <Section title="検索流入の改善候補" note={growth.stale ? `候補が古い (${growth.generatedAt.slice(0, 10)} 作成)。週次の取得が止まっていないか確かめる。` : undefined}>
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
      </Stack>
    </Section>
  );
}
