import { Cell, DataTable, Row, StatCard } from "@/components/admin-ui";
import { Grid, Section, Stack } from "@/components/layout-primitives";
import { ErrorNote } from "@/components/ops/primitives";
import { WEAK_LABEL } from "@/lib/note-circulation";
import { noteCirculation } from "@/lib/server/note-circulation";
import { hasError } from "@/lib/server/state-io";

const LINK = "font-medium underline-offset-4 hover:underline";
const LIMIT = 20;
const num = (v: number | null) => (v == null ? "—" : v.toLocaleString("ja-JP"));

/** note の画面の「サイトへの送客」: note から stats47 へ来た数と、導線が弱い記事を閲覧数の多い順に出す */
export function NoteCirculationPanel() {
  const data = noteCirculation();
  if (hasError(data)) return <ErrorNote error={data.error} />;
  const s = data.summary;
  return (
    <Section title="サイトへの送客" count={`導線が弱い記事 ${s.weakCount} 本`}>
      <Stack>
        <Grid min="sm">
          <StatCard label="note からサイトへ来た訪問" value={num(s.sessions)} sub={s.siteViews == null ? "記録なし" : `サイトで ${num(s.siteViews)} ページ・国内${data.ga4Period ? `・${data.ga4Period}` : ""}`} />
          <StatCard label="note の記事の閲覧" value={num(s.noteViews)} sub={data.noteMissing ? `${data.notePeriod}・未取得 ${data.noteMissing} 本` : data.notePeriod} />
          <StatCard label="サイトへ来た割合" value={s.rate == null ? "—" : `${(s.rate * 100).toFixed(1)}%`} sub="国内の訪問 ÷ note の全閲覧。期間も少しずれる目安" />
          <StatCard label="導線が弱い記事の閲覧" value={num(s.weakViews)} sub="カードを足すと送客が増える余地" />
        </Grid>
        <DataTable columns={["記事", "導線", "閲覧数", "サイトへのリンク"]}>
          {data.rows.slice(0, LIMIT).map((r) => (
            <Row key={r.key}>
              <Cell>
                <a className={LINK} href={r.noteUrl} target="_blank" rel="noreferrer">
                  {r.title}
                </a>
              </Cell>
              <Cell nowrap>{WEAK_LABEL[r.weak]}</Cell>
              <Cell nowrap>{num(r.pageViews)}</Cell>
              <Cell nowrap>{r.siteLinks}</Cell>
            </Row>
          ))}
        </DataTable>
        <p className="m-0 text-xs text-muted-foreground">
          無料の記事のうち、リンクカードが 1 枚も無いものを閲覧数の多い順に {LIMIT} 本 (note 内へのカードだけの記事は入らない)。どの記事から来たかは GA4 に残らないので、効果は訪問の合計で見る。回遊監査 {data.auditDate}
          {data.ga4Week ? `・GA4 ${data.ga4Week}` : ""}。
        </p>
      </Stack>
    </Section>
  );
}
