import Link from "next/link";
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from "@stats47/components";

import { Cell, DataTable, Row } from "@/components/admin-ui";
import { Section } from "@/components/layout-primitives";
import { ErrorNote } from "@/components/ops/primitives";
import { snsContext, snsReferrals } from "@/lib/server/sns-referrals";
import { hasError } from "@/lib/server/state-io";

const show = (n?: number | null) => n == null ? "—" : n.toLocaleString("ja-JP");

function Metric({ value, previous }: { value: number | null; previous?: number | null }) {
  return (
    <Cell nowrap className="tabular-nums">
      {show(value)}
      {previous !== undefined && <span className="block text-xs text-muted-foreground">前 {show(previous)}</span>}
    </Cell>
  );
}

function ReferralTable() {
  const data = snsReferrals();
  if (hasError(data)) return <ErrorNote error={data.error} />;
  const { current, previous, tagged } = data;
  const prior = previous && !hasError(previous) ? previous : null;
  return (
    <>
      <p className="text-sm">
        国内の訪問　{current.periodStart} 〜 {current.periodEnd}
        {prior && <span className="text-muted-foreground">　前の28日間　{prior.periodStart} 〜 {prior.periodEnd}</span>}
      </p>
      {previous && hasError(previous) && <ErrorNote error={previous.error} />}
      {!previous && <p className="text-sm text-muted-foreground">直前の28日間は同じ条件の記録がありません。</p>}
      <DataTable columns={["媒体", "投稿", "訪問", "うち関与あり", "PV"]}>
        {current.media.map((row, i) => {
          const before = prior?.media[i];
          return (
            <Row key={row.name}>
              <Cell nowrap>{row.name}</Cell>
              <Metric value={row.posts} previous={before?.posts} />
              <Metric value={row.sessions} previous={before?.sessions} />
              <Metric value={row.engaged} previous={before?.engaged} />
              <Metric value={row.views} previous={before?.views} />
            </Row>
          );
        })}
      </DataTable>
      <p className="text-xs text-muted-foreground">
        投稿数は台帳で公開済みの行を日本時間の投稿日で集計。訪問とPVは GA4 の流入元別で、過去の投稿や第三者の共有を含みます。
        「関与あり」はエンゲージのあったセッション。「—」は該当する記録なし。個別投稿の効果や広告収益はこの表からは判定できません。
      </p>
      {hasError(tagged) ? <ErrorNote error={tagged.error} /> : !tagged ?
        <p className="text-sm">同じ期間のUTM別集計は未取得です。</p> :
        <Collapsible className="text-sm">
          <CollapsibleTrigger className="cursor-pointer underline">計測用リンク別の訪問とPV（{tagged.length} 組）</CollapsibleTrigger>
          <CollapsibleContent>
          <p className="my-2">国内・同期間の social リンク。再利用や共有も含むため、投稿別に配分せず、上の表にも加算しません。</p>
          {tagged.length>0&&<DataTable columns={["媒体", "企画", "型", "訪問", "うち関与あり", "PV"]}>
            {tagged.map(r=><Row key={[r.source,r.campaign,r.content].join("/")}>
              <Cell>{r.source}</Cell><Cell className="break-all">{r.campaign}</Cell><Cell className="break-all">{r.content}</Cell>
              <Metric value={r.sessions}/><Metric value={r.engaged}/><Metric value={r.views}/>
            </Row>)}
          </DataTable>}
          </CollapsibleContent>
        </Collapsible>}
      <div className="text-xs text-muted-foreground">
        <p>今回の集計に含めた流入元</p>
        {current.media.map((row) => <p key={row.name}>{row.name}　{row.sources.join("、") || "—"}</p>)}
      </div>
    </>
  );
}

export function SnsReferrals() {
  const context = snsContext();
  return (
    <Section id="referrals" title="SNSからサイトへの訪問">
      {hasError(context) ? <ErrorNote error={context.error} /> : (
        <>
          {context.lane && (
            <div className="text-sm">
              <p>{context.lane.aim}</p>
              <ul className="list-disc pl-5">
                {context.lane.notes.map((note) => <li key={note}>{note}</li>)}
                <li>{context.lane.gate}</li>
              </ul>
            </div>
          )}
          <p className="text-sm text-muted-foreground">
            SNS指標の最終保存日（GA4とは別に取得）　{context.measurements.map((m) =>
              `${m.name} ${m.date}（${m.rows}行中、投稿IDなし ${m.unlinked}行）`
            ).join("、") || "未記録"}
          </p>
        </>
      )}
      <ReferralTable />
      <div className="flex flex-wrap gap-4 text-sm">
        <Link className="underline" href="/strategy/lanes">運用方針</Link>
        <Link className="underline" href="/channel/buzz-map">地図の企画と根拠</Link>
        <Link className="underline" href="/channel/image-templates/review#experiments">静止画と動画の比較</Link>
        <Link className="underline" href="/channel/quality">品質の確認</Link>
      </div>
    </Section>
  );
}
