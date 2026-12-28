import Link from "next/link";

import { Cell, DataTable, PanelCard, Row, StatusBadge, TrendChart } from "@/components/admin-ui";
import { Grid, Section, Stack } from "@/components/layout-primitives";
import { ErrorNote } from "@/components/ops/primitives";
import { DECLINE_FLAGS, DECLINE_SORTS, DECLINE_STATUSES, FLAG_KEYS, STATUS_KEYS, ctrOf, declineHref, filterDecline, nextStep, parseDeclineState, plainText, sortDecline, type DeclineRow, type DeclineState, type Pair, type SearchRecord } from "@/lib/search-decline";
import { SITE } from "@/lib/server/project-root";
import { dueLookup, pageEvidence, searchDecline, statusLookup, weeklySeries } from "@/lib/server/search-decline";
import { hasError } from "@/lib/server/state-io";
import { Button, Input, NativeSelect, buttonVariants } from "@stats47/components";
import { fetchPrefectures } from "@stats47/area";

const LINK = "font-medium underline underline-offset-4";
const PAGE_SIZE = 50;
const num = (n: number | null | undefined, digits = 0) => (n == null ? "記録なし" : n.toLocaleString("ja-JP", { maximumFractionDigits: digits }));
const pct = (n: number | null) => (n === null ? "—" : `${(n * 100).toFixed(2)}%`);
const signed = (n: number | null) => (n === null ? "比べられない" : `${n > 0 ? "+" : ""}${n.toLocaleString("ja-JP")}`);
const span = (p: { periodStart: string; periodEnd: string }) => `${p.periodStart}〜${p.periodEnd}`;
const day = (iso: string | null) => (iso ? new Intl.DateTimeFormat("sv-SE", { timeZone: "Asia/Tokyo" }).format(new Date(iso)) : "不明");
const pair = (p: Pair<SearchRecord>, read: (r: SearchRecord) => string) => `${p.before ? read(p.before) : "記録なし"} → ${p.after ? read(p.after) : "記録なし"}`;

function Flags({ row }: { row: DeclineRow }) {
  if (!row.flags.length) return <StatusBadge>該当なし</StatusBadge>;
  return (
    <span className="flex flex-wrap gap-1">
      {row.flags.map((f) => (
        <StatusBadge key={f} tone={f === "unmeasured" ? "neutral" : "warn"}>{DECLINE_FLAGS[f].label}</StatusBadge>
      ))}
    </span>
  );
}

/** ページ品質監査の「検索の減少」。減った URL を種類別に絞り、同じ期間・地域のまま 1 ページの根拠と確認日へ進む */
export function Decline({ params }: { params: Record<string, string | string[] | undefined> }) {
  const requested = parseDeclineState(params);
  const data = searchDecline(requested);
  if (hasError(data)) {
    return (
      <Stack gap="sm">
        <ErrorNote error={data.error} />
        <Link className={LINK} href={declineHref({ ...requested, before: null, after: null })}>最新の比べられる期間に戻す</Link>
      </Stack>
    );
  }
  const state: DeclineState = { ...requested, before: data.before.week, after: data.after.week };
  const landing = hasError(data.landing.before) ? data.landing.before : data.landing.after;
  const conditions = (
    <p className="text-sm text-muted-foreground">
      検索は GSC・全世界・28 日で、{span(data.before.period)} と {span(data.after.period)} を比べる（取得 {day(data.before.generatedAt)}・{day(data.after.generatedAt)}）。
      {hasError(landing) ? ` 着地後は未取得（${landing.error}）。` : ` 着地後は GA4・国内・28 日で、期間の終わりは ${landing.period.periodEnd}（取得 ${day(landing.generatedAt)}）。`}
    </p>
  );
  if (state.url) return <Detail state={state} row={data.rows.find((r) => r.path === state.url) ?? null} conditions={conditions} />;

  const lookup = statusLookup();
  if (hasError(lookup)) return <ErrorNote error={lookup.error} />;
  const inStatus = (r: DeclineRow) => !state.status || lookup(r.path).state === state.status;
  const flagged = filterDecline(data.rows, state);
  const scoped = filterDecline(data.rows, { ...state, flag: null }).filter(inStatus);
  const rows = sortDecline(flagged.filter(inStatus), state.sort, state.sort === "due" ? dueLookup() : undefined);
  const pages = Math.max(1, Math.ceil(rows.length / PAGE_SIZE));
  const page = Math.min(state.page, pages);
  const surfaces = [...new Set(data.rows.map((r) => r.surface))].sort();
  const total = (w: "before" | "after", key: "clicks" | "impressions") => rows.reduce((sum, r) => sum + (r.search[w]?.[key] ?? 0), 0);

  return (
    <Stack>
      {conditions}
      <nav className="flex flex-wrap gap-2" aria-label="減り方の種類">
        <Link href={declineHref(state, { flag: null })} aria-current={state.flag ? undefined : "page"} className={buttonVariants({ variant: state.flag ? "outline" : "default", size: "sm" })}>すべて {scoped.length.toLocaleString("ja-JP")}</Link>
        {FLAG_KEYS.map((flag) => (
          <Link key={flag} href={declineHref(state, { flag, sort: flag === "landing" ? "landing" : state.sort === "landing" ? "impact" : state.sort })} aria-current={state.flag === flag ? "page" : undefined} className={buttonVariants({ variant: state.flag === flag ? "default" : "outline", size: "sm" })}>
            {DECLINE_FLAGS[flag].label} {scoped.filter((r) => r.flags.includes(flag)).length.toLocaleString("ja-JP")}
          </Link>
        ))}
      </nav>
      <nav className="flex flex-wrap gap-2" aria-label="対応の状況">
        <Link href={declineHref(state, { status: null })} aria-current={state.status ? undefined : "page"} className={buttonVariants({ variant: state.status ? "outline" : "default", size: "sm" })}>対応の状況を問わない</Link>
        {STATUS_KEYS.map((key) => (
          <Link key={key} href={declineHref(state, { status: key })} aria-current={state.status === key ? "page" : undefined} className={buttonVariants({ variant: state.status === key ? "default" : "outline", size: "sm" })}>
            {DECLINE_STATUSES[key].label} {flagged.filter((r) => lookup(r.path).state === key).length.toLocaleString("ja-JP")}
          </Link>
        ))}
      </nav>
      {state.flag ? <p className="text-sm">{DECLINE_FLAGS[state.flag].rule}。次は、{DECLINE_FLAGS[state.flag].next}。</p> : null}
      <form method="get" className="flex flex-wrap items-center gap-2">
        <input type="hidden" name="tab" value="decline" />
        {state.flag ? <input type="hidden" name="flag" value={state.flag} /> : null}
        {state.status ? <input type="hidden" name="status" value={state.status} /> : null}
        <NativeSelect name="before" aria-label="前の期間" defaultValue={data.before.week}>
          {data.weeks.map((w) => <option key={w} value={w}>前 {w}</option>)}
        </NativeSelect>
        <NativeSelect name="after" aria-label="後の期間" defaultValue={data.after.week}>
          {data.weeks.map((w) => <option key={w} value={w}>後 {w}</option>)}
        </NativeSelect>
        <NativeSelect name="region" aria-label="地域" defaultValue={state.region ?? ""}>
          <option value="">全地域</option>
          <option value="national">県を持たないページ</option>
          {fetchPrefectures().map((p) => <option key={p.prefCode} value={p.prefCode}>{p.prefName}</option>)}
        </NativeSelect>
        <NativeSelect name="surface" aria-label="ページの種類" defaultValue={state.surface ?? ""}>
          <option value="">全種類</option>
          {surfaces.map((s) => <option key={s}>{s}</option>)}
        </NativeSelect>
        <NativeSelect name="sort" aria-label="並べ替え" defaultValue={state.sort}>
          {Object.entries(DECLINE_SORTS).map(([k, label]) => <option key={k} value={k}>{label}</option>)}
        </NativeSelect>
        <Input name="q" className="max-w-xs" aria-label="題名またはパス" placeholder="題名またはパス" defaultValue={state.q} />
        <Button type="submit">絞り込む</Button>
        <Link href="/site/page-audit?tab=decline" className={buttonVariants({ variant: "outline" })}>解除</Link>
      </form>
      <p className="text-sm text-muted-foreground">
        {rows.length.toLocaleString("ja-JP")} ページ。この行の合計はクリック {num(total("before", "clicks"))}→{num(total("after", "clicks"))}、表示 {num(total("before", "impressions"))}→{num(total("after", "impressions"))}。
        {data.before.site && data.after.site ? `サイト全体のクリックは ${num(data.before.site.clicks)}→${num(data.after.site.clicks)} で、ページ別の合計との差 ${signed(data.before.pages.clicks - data.before.site.clicks)}・${signed(data.after.pages.clicks - data.after.site.clicks)} は未照合（集計の単位が違う）。` : "サイト全体の値は未取得。"}
        見出し付きなどの URL {num(data.before.skipped)}・{num(data.after.skipped)} 行は含めない。
      </p>
      <DataTable columns={["ページ", "対応", "減り方", "クリック", "差", "表示", "平均順位", "CTR", "着地あたりのページ数"]}>
        {rows.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE).map((r) => (
          <Row key={r.path}>
            <Cell>
              <Link className={LINK} href={declineHref(state, { url: r.path })}>{r.title}</Link>
              <div className="break-all text-xs text-muted-foreground">{r.path}{r.published ? "" : "（現在の公開索引に無い）"}</div>
            </Cell>
            <Cell nowrap><StatusBadge tone={DECLINE_STATUSES[lookup(r.path).state].tone} title={nextStep(r, lookup(r.path))}>{DECLINE_STATUSES[lookup(r.path).state].label}</StatusBadge></Cell>
            <Cell><Flags row={r} /></Cell>
            <Cell nowrap>{pair(r.search, (s) => num(s.clicks))}</Cell>
            <Cell nowrap>{signed(r.clickDelta)}</Cell>
            <Cell nowrap>{pair(r.search, (s) => num(s.impressions))}</Cell>
            <Cell nowrap>{pair(r.search, (s) => num(s.position, 1))}</Cell>
            <Cell nowrap>{pair(r.search, (s) => pct(ctrOf(s)))}</Cell>
            <Cell nowrap>{num(r.landing.before?.pagesPerSession, 2)} → {num(r.landing.after?.pagesPerSession, 2)}</Cell>
          </Row>
        ))}
      </DataTable>
      <div className="flex gap-4 text-sm">
        {page} / {pages}
        {page > 1 ? <Link className={LINK} href={declineHref(state, { page: page - 1 })}>前の{PAGE_SIZE}件</Link> : null}
        {page < pages ? <Link className={LINK} href={declineHref(state, { page: page + 1 })}>次の{PAGE_SIZE}件</Link> : null}
      </div>
    </Stack>
  );
}

function Detail({ state, row, conditions }: { state: DeclineState; row: DeclineRow | null; conditions: React.ReactNode }) {
  const target = state.url!;
  const title = row?.title ?? target;
  const evidence = pageEvidence(target, title);
  const series = weeklySeries(target);
  const next = (kind: "effect" | "work") => evidence.cards.find((c) => c.card.due && c.card.kind === kind)?.card;
  const key = target.split("/").filter((s) => s && !/^\d{5}$/.test(s)).at(-1) ?? target;
  return (
    <Stack>
      <Link className={LINK} href={declineHref(state, { url: null })}>一覧へ戻る（期間と絞り込みを保つ）</Link>
      <Section title={title}>
        <p className="break-all text-sm">
          <a className={LINK} href={SITE + target} target="_blank" rel="noreferrer">{target}</a>　{row ? <Flags row={row} /> : null}
        </p>
        {conditions}
        {row ? (
          <DataTable columns={["指標", state.before!, state.after!, "差"]}>
            {(
              [
                ["検索クリック（全世界）", row.search.before?.clicks, row.search.after?.clicks, 0],
                ["検索の表示（全世界）", row.search.before?.impressions, row.search.after?.impressions, 0],
                ["平均順位（全世界）", row.search.before?.position, row.search.after?.position, 2],
                ["着地の訪問（国内）", row.landing.before?.sessions, row.landing.after?.sessions, 0],
                ["着地 1 訪問あたりのページ数（国内）", row.landing.before?.pagesPerSession, row.landing.after?.pagesPerSession, 2],
              ] as const
            ).map(([label, a, b, digits]) => (
              <Row key={label}>
                <Cell>{label}</Cell>
                <Cell nowrap>{num(a, digits)}</Cell>
                <Cell nowrap>{num(b, digits)}</Cell>
                <Cell nowrap>{signed(a == null || b == null ? null : Number((b - a).toFixed(digits)))}</Cell>
              </Row>
            ))}
          </DataTable>
        ) : (
          <p className="text-sm text-warning">どちらの期間の検索の記録にも、このページの行が無い。表示が 0 だったのか、記録から外れたのかは区別できない。</p>
        )}
      </Section>

      <PanelCard title="次に確かめる日" description="関係する原票の期日。期日はここで持たず、原票から読む">
        {evidence.cardsError ? <ErrorNote error={evidence.cardsError} /> : (
          <dl className="grid grid-cols-[auto_1fr] gap-x-4 gap-y-1 text-sm">
            {([["効果の判定日", next("effect")], ["作業の期日", next("work")]] as const).map(([label, card]) => (
              <div key={label} className="contents">
                <dt className="text-muted-foreground">{label}</dt>
                <dd className="m-0 min-w-0">{card ? <><strong>{card.due}</strong>　<Link className={LINK} href={card.href}>{card.id}</Link></> : "期日のある原票が見つからない"}</dd>
              </div>
            ))}
          </dl>
        )}
        {evidence.cards.length ? (
          <DataTable columns={["期日", "原票", "内容", "台帳", "当たり方"]}>
            {evidence.cards.slice(0, 8).map(({ card, by }) => (
              <Row key={card.id}>
                <Cell nowrap>{card.due ?? "未設定"}</Cell>
                <Cell nowrap><Link className={LINK} href={card.href}>{card.id}</Link></Cell>
                <Cell>{plainText(card.title, 100)}</Cell>
                <Cell nowrap muted>{card.layer}</Cell>
                <Cell nowrap muted>{by === "url" ? "URL・指標キー" : "指標名だけ"}</Cell>
              </Row>
            ))}
          </DataTable>
        ) : null}
        {evidence.cards.length > 8 ? <p className="text-xs text-muted-foreground">ほか {evidence.cards.length - 8} 件</p> : null}
      </PanelCard>

      <PanelCard
        title={`過去の判断 ${evidence.analyses.length} 件`}
        description="分析記録のうち、この URL を挙げたもの。処置・対照・変更日は記録の行をそのまま出す"
        action={<Link className="text-xs font-medium underline underline-offset-4" href={`/plan/reviews/analyses?q=${encodeURIComponent(key)}`}>指標キーで全文を探す</Link>}
      >
        {evidence.analysesError ? <ErrorNote error={evidence.analysesError} /> : null}
        {evidence.analyses.length === 0 && !evidence.analysesError ? <p className="text-sm text-muted-foreground">この URL を挙げた記録は無い。変更されていないという意味ではない。</p> : null}
        {evidence.analyses.map(({ record, hits }) => (
          <div key={record.file} className="flex flex-col gap-1 text-sm">
            <Link className={LINK} href={`/plan/reviews/analyses?f=${encodeURIComponent(record.file)}`}>{record.date}　{record.title}</Link>
            {hits.map((hit, i) =>
              hit.cells.length ? (
                <dl key={i} className="grid grid-cols-[auto_1fr] gap-x-4 gap-y-1">
                  {hit.cells.slice(1).filter((c) => c.value).map((c) => (
                    <div key={c.label} className="contents">
                      <dt className="text-muted-foreground">{c.label}</dt>
                      <dd className="m-0 min-w-0 break-words">{plainText(c.value)}</dd>
                    </div>
                  ))}
                </dl>
              ) : (
                <span key={i} className="text-muted-foreground">本文で触れている。</span>
              ),
            )}
          </div>
        ))}
      </PanelCard>

      <Grid min="lg">
        <TrendChart
          title="確定 7 日のクリック"
          description={series.length ? `${series[0].week}〜${series.at(-1)!.week}・全世界。記録の無い週は線を切る` : "週ごとの記録が無い"}
          data={series.map((s) => ({ week: s.week, clicks: s.value?.clicks ?? null }))}
          xKey="week"
          series={[{ key: "clicks", label: "クリック" }]}
          kind="line"
        />
        <PanelCard title="到達経路と配信" description={hasError(evidence.audit) ? undefined : `全 URL 検査 ${day(evidence.audit.generatedAt)}`}>
          {hasError(evidence.audit) ? <ErrorNote error={evidence.audit.error} /> : (
            <Stack gap="sm" className="text-sm">
              <p>{evidence.audit.problems.length ? evidence.audit.problems.join("・") : `このページは是正の一覧に無い${evidence.audit.sampled ? "（件数の多い理由は一覧の一部だけを記録）" : ""}。`}</p>
              {evidence.audit.links.map((l) => (
                <p key={l.target} className="break-all">リンク {l.target} は{l.final ? `転送される（${l.final}）` : "公開ページに着かない"}。</p>
              ))}
            </Stack>
          )}
          <p className="text-sm">
            <Link className={LINK} href={`/strategy/revenue?tab=pages&week=${state.after}&q=${encodeURIComponent(target)}`}>同じ週の国内 PV と広告収益</Link>
          </p>
        </PanelCard>
      </Grid>
    </Stack>
  );
}
