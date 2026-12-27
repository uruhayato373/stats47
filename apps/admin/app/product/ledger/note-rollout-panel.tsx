import Link from "next/link";
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from "@stats47/components";
import { readNoteRollout } from "@stats47/ops/products/lib/note-rollout.mjs";

import { PanelCard, StatusBadge } from "@/components/admin-ui";
import { ErrorNote } from "@/components/ops/primitives";
import { projectRoot } from "@/lib/server/project-root";
import { hasError, wrap } from "@/lib/server/state-io";

type Idea = {
  key: string; productId: string; headline: string; views: number | null; buyer: string;
  free: { state: string; url?: string; views?: number | null }; action: string;
  related: { url: string | null; title: string }; draft: string | null; sample: string | null;
  feedback: string; units: number | null; salesPeriod: string | null; clicks: number | null; impressions: number | null;
  productIdea?: string; outcome: string; product: string; productViews: number | null; salesYen: number | null;
  version?: string; exampleVersion?: string; practice: { state: string }; member: string; question: string;
};
type Topic = { key: string; title: string; views: number; url: string };

const views = (n?: number | null) => n == null ? "未計測" : n.toLocaleString() + "閲覧";

export function NoteRolloutPanel() {
  const r = wrap(() => readNoteRollout(projectRoot()));
  if (hasError(r)) return <PanelCard id="note-rollout" title="note配信計画"><ErrorNote error={r.error} /></PanelCard>;
  const free = r.ideas.find((c: Idea) => c.key === r.nextFree);
  const lesson = r.lessons.find((l) => l.key === r.nextLesson);
  return (
    <PanelCard id="note-rollout" title="無料記事・商品・会員実習の配信計画"
      description="関連記事の閲覧は題材選びの参考値です。商品ページの閲覧、売上、会員の継続は別々に確認します。">
      <div className="space-y-4 text-sm leading-6 [overflow-wrap:anywhere]">
        {r.failures.map((message) => <ErrorNote key={message} error={message} />)}
        <div>
          <p><StatusBadge tone="info">次の無料記事</StatusBadge> {free ? <Link className="underline" href={"#" + free.key}>{free.headline}</Link> : "候補なし"}</p>
          <p><StatusBadge tone="info">次の連載</StatusBadge> {lesson ? <Link className="underline" href={"#" + lesson.key}>{lesson.topic}</Link> : "連載の公開記録あり"}</p>
          <p><StatusBadge tone="neutral">商品導線の点検</StatusBadge> {r.productChecks.join("・") || "販売・遷移の記録なし"}　販売または購入先への遷移があった商品を確認します。</p>
          <p>{r.membership}。<Link className="underline" href="/plan/backlog?id=MEMBERSHIP-LAUNCH-01">開始手順</Link></p>
        </div>
        <p className="text-muted-foreground">
          noteの集計期間 {r.period ? r.period.start + "〜" + r.period.end : "未取得"} {r.complete ? "" : "（一部欠測または未取得）"}。
          見出しを開くと制作案が読めます。公開・予約は行いません。
        </p>
        <div>
          <h3 className="font-semibold">無料記事から商品の作成例へ</h3>
          {r.ideas.map((c: Idea) => (
            <Collapsible key={c.key} id={c.key} className="scroll-mt-20 border-b py-2">
              <CollapsibleTrigger className="w-full cursor-pointer text-left">
                <span className="font-medium">{c.productId}　{c.headline}</span>
                <span className="ml-2 text-muted-foreground">{c.free.state} · 関連記事 {views(c.views)}</span>
              </CollapsibleTrigger>
              <CollapsibleContent className="space-y-2 py-3">
                <p>{c.buyer}向け。{c.action}。</p>
                {c.related.url && <p>関連記事　<a className="underline" href={c.related.url}>{c.related.title}</a></p>}
                {c.draft && <p className="whitespace-pre-wrap bg-muted p-3">{c.draft}</p>}
                {c.free.url && <p><a href={c.free.url} className="underline">公開した記事</a>　{views(c.free.views)}</p>}
                <p>{c.sample && <a className="underline" href={c.sample}>作成例を開く</a>}　{c.outcome}</p>
                <p>{c.product}の販売記事　{views(c.productViews)} ／ 売上 {c.salesYen == null ? "未計測" : "¥" + c.salesYen.toLocaleString()}</p>
                <p>購入案内（{r.week ?? "未計測"}）　表示 {c.impressions ?? "未計測"} ／ noteへの遷移 {c.clicks ?? "未計測"}</p>
                <p>販売 {c.units ?? "未計測"}（{c.salesPeriod ?? "期間未確認"}）　{c.feedback}</p>
                <p>見本 {c.exampleVersion} ／ 販売版 {c.version}。図・出典・許諾は現行版で確認。</p>
                {c.productIdea && <p>商品改訂で検討する課題（設計時点）　{c.productIdea}</p>}
                <p>会員実習案（{c.practice.state}）　{c.member}</p>
                <p>掲示板で聞くこと　{c.question}</p>
                <code>npm run -s note:rollout -- --key {c.productId}</code>
              </CollapsibleContent>
            </Collapsible>
          ))}
          <p className="mt-2 text-muted-foreground">{r.excluded.join("。")}</p>
        </div>
        <div>
          <h3 className="font-semibold">公務員AIノート　月2本の連載と別枠の実習</h3>
          {r.lessons.map((l) => (
            <Collapsible key={l.key} id={l.key} className="scroll-mt-20 border-b py-2">
              <CollapsibleTrigger className="w-full cursor-pointer text-left">
                {l.number ? "第" + l.number + "回" : "別枠"}　{l.topic}　<StatusBadge tone="neutral">{l.state}</StatusBadge>
              </CollapsibleTrigger>
              <CollapsibleContent className="space-y-2 py-3">
                <p>{l.deliverable}</p>
                <p>掲示板で聞くこと　{l.question}</p>
                {l.source?.url && <p><a className="underline" href={l.source.url}>{l.source.title}</a>　{views(l.source.views)}</p>}
                <p>{l.action}　{l.gates.join(" ／ ")}</p>
                <code>npm run -s note:rollout -- --key {l.key}</code>
              </CollapsibleContent>
            </Collapsible>
          ))}
        </div>
        <Collapsible>
          <CollapsibleTrigger className="w-full cursor-pointer text-left font-semibold">次に検討する題材　未採用の無料記事から{r.discover.length}本</CollapsibleTrigger>
          <CollapsibleContent>
            {r.discover.map((d: Topic) => <p key={d.key}><a className="underline" href={d.url}>{d.title}</a>　{views(d.views)}</p>)}
          </CollapsibleContent>
        </Collapsible>
        <p><Link href="/channel/note" className="underline">原稿と表紙の確認</Link>　<Link href="#rollout" className="underline">販売版と採算の確認</Link></p>
      </div>
    </PanelCard>
  );
}
