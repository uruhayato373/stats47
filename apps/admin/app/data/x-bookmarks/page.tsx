import fs from "node:fs";
import path from "node:path";
import Link from "next/link";

import { Cell, DataTable, Row, StatCard, StatusBadge } from "@/components/admin-ui";
import type { Tone } from "@/components/admin-ui/status-badge";
import { Grid, Stack } from "@/components/layout-primitives";
import { PageHeading } from "@/components/ops/primitives";
import { projectRoot } from "@/lib/server/project-root";

import { datasetPath } from "../../../../../config/datasets.mjs";

export const dynamic = "force-dynamic";
export const metadata = { title: "X のブックマーク — stats47 admin" };

const PAGE = "/data/x-bookmarks";
const LINK = "font-medium underline-offset-4 hover:underline";

type Verdict = "untriaged" | "adopt" | "reference" | "not-applicable";
type Bookmark = {
  id: string;
  url: string;
  author: string;
  postedAt?: string;
  bookmarkedWeek: string;
  linkedUrls: string[];
  driveFolder: string;
  summary?: string;
  kind?: string;
  verdict: Verdict;
  reason?: string;
  triagedAt?: string;
  destination?: { ledger: string; id: string };
};

const VERDICTS: { id: Verdict; label: string; tone: Tone }[] = [
  { id: "untriaged", label: "未判定", tone: "warn" },
  { id: "adopt", label: "採用", tone: "good" },
  { id: "reference", label: "参考", tone: "info" },
  { id: "not-applicable", label: "対象外", tone: "neutral" },
];
const KIND_LABEL: Record<string, string> = {
  "data-source": "データ源",
  visualization: "見せ方",
  "analysis-angle": "切り口",
  "tool-technique": "道具・手法",
  other: "その他",
};
const LEDGER_LABEL: Record<string, string> = { "open-data.datasets": "外部データの台帳", backlog: "やること" };

function filterHref(verdict?: string, kind?: string): string {
  const params = new URLSearchParams();
  if (verdict) params.set("verdict", verdict);
  if (kind) params.set("kind", kind);
  const q = params.toString();
  return q ? `${PAGE}?${q}` : PAGE;
}

/** X のブックマークの台帳 (読み取り専用)。判定の件数 → 絞り込み → 一覧。判定は週次レビューで台帳を書き換える */
export default async function XBookmarksPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | undefined>>;
}) {
  const params = await searchParams;
  const source = datasetPath("x.bookmarks");
  const ledger = JSON.parse(fs.readFileSync(path.join(projectRoot(), source), "utf8")) as { bookmarks: Bookmark[] };
  const all = ledger.bookmarks;
  const count = (v: Verdict) => all.filter((b) => b.verdict === v).length;
  const verdict = VERDICTS.find((v) => v.id === params.verdict)?.id;
  const kind = params.kind && KIND_LABEL[params.kind] ? params.kind : undefined;
  const rows = all.filter((b) => (!verdict || b.verdict === verdict) && (!kind || b.kind === kind));
  const kinds = Object.keys(KIND_LABEL).filter((k) => all.some((b) => b.kind === k && (!verdict || b.verdict === verdict)));

  return (
    <Stack gap="lg">
      <PageHeading title="X のブックマーク" source={source}>
        <p className="mt-2 max-w-3xl text-sm text-muted-foreground">ブックマークした投稿のうち、stats47 に何を取り入れるか。</p>
      </PageHeading>

      <Grid min="sm">
        <StatCard label="全件" value={all.length} />
        {VERDICTS.map((v) => (
          <StatCard key={v.id} label={v.label} value={count(v.id)} tone={v.id === "untriaged" && count(v.id) > 0 ? "warn" : "neutral"} />
        ))}
      </Grid>

      <div className="flex flex-wrap items-center gap-x-4 gap-y-2 text-sm">
        <span className="text-muted-foreground">判定</span>
        <Link className={LINK} href={filterHref(undefined, kind)} aria-current={!verdict ? "page" : undefined}>
          {!verdict ? <strong>すべて</strong> : "すべて"}
        </Link>
        {VERDICTS.map((v) => (
          <Link key={v.id} className={LINK} href={filterHref(v.id, kind)} aria-current={verdict === v.id ? "page" : undefined}>
            {verdict === v.id ? <strong>{v.label}</strong> : v.label} ({count(v.id)})
          </Link>
        ))}
        <span className="ml-4 text-muted-foreground">種類</span>
        <Link className={LINK} href={filterHref(verdict)}>
          {!kind ? <strong>すべて</strong> : "すべて"}
        </Link>
        {kinds.map((k) => (
          <Link key={k} className={LINK} href={filterHref(verdict, k)}>
            {kind === k ? <strong>{KIND_LABEL[k]}</strong> : KIND_LABEL[k]}
          </Link>
        ))}
      </div>

      <p className="text-sm text-muted-foreground">{rows.length} 件</p>
      <DataTable columns={["判定", "種類", "要約", "理由・渡した先", "投稿", "リンク先"]}>
        {rows.map((b) => {
          const v = VERDICTS.find((x) => x.id === b.verdict);
          return (
            <Row key={b.id}>
              <Cell nowrap>{v && <StatusBadge tone={v.tone}>{v.label}</StatusBadge>}</Cell>
              <Cell nowrap muted>{b.kind ? KIND_LABEL[b.kind] : "—"}</Cell>
              <Cell className="min-w-64">{b.summary ?? "—"}</Cell>
              <Cell className="min-w-56">
                {b.reason ?? "—"}
                {b.destination && (
                  <div className="mt-1 text-xs text-muted-foreground">
                    →{" "}
                    {b.destination.ledger === "backlog" ? (
                      <Link className={LINK} href={`/plan/backlog?id=${encodeURIComponent(b.destination.id)}`}>
                        {LEDGER_LABEL.backlog}
                      </Link>
                    ) : (
                      <Link className={LINK} href="/data/open-data">
                        {LEDGER_LABEL[b.destination.ledger] ?? b.destination.ledger}
                      </Link>
                    )}
                  </div>
                )}
              </Cell>
              <Cell nowrap>
                <a className={LINK} href={b.url} target="_blank" rel="noreferrer">
                  @{b.author}
                </a>
                <div className="text-xs text-muted-foreground">{b.postedAt?.slice(0, 10) ?? b.bookmarkedWeek}</div>
              </Cell>
              <Cell className="max-w-72">
                {b.linkedUrls.length === 0
                  ? "—"
                  : b.linkedUrls.map((u) => (
                      <div key={u} className="truncate">
                        <a className={LINK} href={u} target="_blank" rel="noreferrer" title={u}>
                          {u.replace(/^https?:\/\//, "")}
                        </a>
                      </div>
                    ))}
              </Cell>
            </Row>
          );
        })}
      </DataTable>

      <p className="max-w-3xl text-sm text-muted-foreground">
        毎週土曜の週次収集が新しいブックマークを未判定で足し、週次レビューで判定する (手順 .claude/skills/sns/x-bookmarks/SKILL.md)。
        判定はこの画面ではなく台帳を書き換えて直す。投稿の本文・画像・リンク先の原本は Google Drive の stats47/Xブックマーク/ にあり、
        この画面には載せない。
      </p>
    </Stack>
  );
}
