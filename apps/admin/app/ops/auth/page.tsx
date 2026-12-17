import { ClockIcon, KeyRoundIcon, LaptopIcon, ShieldAlertIcon } from "lucide-react";

import { Cell, DataTable, PanelCard, Row, StatCard, StatusBadge } from "@/components/admin-ui";
import { Grid, Section, Stack } from "@/components/layout-primitives";
import { ErrorNote, Freshness, PageHeading } from "@/components/ops/primitives";
import { AuthOverview } from "@/components/ops/auth-overview";
import { authStatus } from "@/lib/server/auth-status";
import { authCredentialRows, credentialAction, type AuthCredentialRow } from "@/lib/server/auth-credentials";
import { sessionPreflight, type SessionPreflightView, type SessionState } from "@/lib/server/session-preflight";
import { hasError, type Wrapped } from "@/lib/server/state-io";
import { datasetPath } from "../../../../../config/datasets.mjs";

export const dynamic = "force-dynamic";
export const metadata = { title: "ログインと資格情報 — stats47 admin" };

/**
 * /ops/auth — ログインや鍵が要る全サービスについて、人が見るべきことを先に出す (本人の対応・止まる業務・食い違い・状態・成績)。
 * 状態は毎朝の確認 (session-preflight.mjs --write) が書いた .local/session-preflight/latest.json を読むだけで、ここでは
 * ブラウザもプロファイルも開かず、コマンドも実行しない。棚卸しの正本は data/ops/auth-services.json、ログイン ID の正本は
 * .claude/config/auth-credentials.json。この PC の登録状況だけはページを開くたびに読む (パスワードは読まない)。
 */
const toneOf = (r: { state: SessionState; needsAction: boolean }) => (r.state === "valid" ? "good" : r.state === "expiring" ? "warn" : r.needsAction ? "bad" : "neutral");

/** まとめた状態 (auth) がまだ書かれていないときだけ出す、cookie の期限だけの表 */
function SessionSection({ view }: { view: Wrapped<SessionPreflightView> }) {
  if (hasError(view)) return <ErrorNote error={view.error} />;
  if (!view.ran) {
    return (
      <Section title="保存済みセッション">
        <p className="text-sm">
          <StatusBadge>未実行</StatusBadge> <span className="text-muted-foreground">{view.file} がまだ無い。</span>
        </p>
        <p className="text-xs text-muted-foreground">
          毎朝の定例 (daily-task.mjs) が書く。手で回すときは
          <code className="font-mono"> node packages/ops/src/measurement/session-preflight.mjs --write</code>
        </p>
      </Section>
    );
  }
  return (
    <Section title="保存済みセッションの期限">
      <DataTable columns={["サービス", "状態", "期限 (日本時間)", "最後に成功した取得", "復旧"]}>
        {view.rows.map((r) => (
          <Row key={r.source}>
            <Cell nowrap>{r.label}</Cell>
            <Cell>
              <Stack gap="sm">
                <span>
                  <StatusBadge tone={toneOf(r)} title={r.reason}>{r.stateLabel}</StatusBadge>
                </span>
                <span className="text-xs text-muted-foreground">
                  {r.reason}
                  {r.failedJst ? ` (失敗印 ${r.failedJst})` : ""}
                </span>
              </Stack>
            </Cell>
            <Cell nowrap muted={!r.needsAction}>{r.expiresJst ?? "—"}</Cell>
            <Cell nowrap muted>{r.lastSuccessJst ?? "記録なし"}</Cell>
            <Cell>
              {r.recovery ? (
                <code className={r.needsAction ? "font-mono text-xs" : "font-mono text-xs text-muted-foreground"}>{r.recovery}</code>
              ) : (
                <span className="text-muted-foreground">—</span>
              )}
            </Cell>
          </Row>
        ))}
      </DataTable>
      <p className="text-xs text-muted-foreground">
        cookie の名前と期限だけを読む (値は読まない)。期限は上限で、提供元がサーバー側で先に切ることがある。期限まで {view.warnDays} 日以内を「期限が近い」とする。
        確認した時刻: <Freshness iso={view.generatedAt} /> 。入り直しはオーナーが「復旧」のコマンドを打つ。
      </p>
    </Section>
  );
}

function localCell(r: AuthCredentialRow) {
  if (r.stored === null) return <span className="text-muted-foreground">?</span>;
  return r.stored ? <StatusBadge tone="good">済</StatusBadge> : <StatusBadge tone="warn">未</StatusBadge>;
}

export default function AuthCredentialsPage() {
  const v = authCredentialRows();
  if (hasError(v)) {
    return (
      <>
        <PageHeading title="ログインと資格情報" source={datasetPath("agent.auth-credentials")} />
        <ErrorNote error={v.error} />
      </>
    );
  }
  const todo = v.rows.filter((r) => credentialAction(r));
  const unregistered = v.rows.filter((r) => r.stored === false);
  const toRegister = v.rows.filter((r) => credentialAction(r) === "未登録" || credentialAction(r) === "ID 不一致");
  const sessions = sessionPreflight();
  const auth = authStatus();

  return (
    <>
      <PageHeading title="ログインと資格情報" source={datasetPath("agent.auth-credentials")} />
      {hasError(auth) ? <ErrorNote error={auth.error} /> : auth.ran ? <AuthOverview view={auth} /> : <SessionSection view={sessions} />}

      <Grid min="sm">
        <StatCard label="この PC の登録" icon={<LaptopIcon />} value={`${v.rows.length - unregistered.length}/${v.rows.length}`} />
        <StatCard label="登録の要対応" icon={<ShieldAlertIcon />} value={todo.length} tone={todo.length > 0 ? "warn" : "good"} />
        <StatCard label="登録を調べた時刻" icon={<ClockIcon />} value={v.generatedAt ? <Freshness iso={v.generatedAt} /> : "未確認"} />
      </Grid>

        <Section title="この PC の登録">
          <DataTable columns={["サービス", "ログイン ID", "この PC", "自動ログイン", "要対応"]}>
            {v.rows.map((r) => {
              const a = credentialAction(r);
              return (
                <Row key={r.id}>
                  <Cell nowrap>{r.label}</Cell>
                  <Cell nowrap muted>{r.loginId ?? r.user ?? "—"}</Cell>
                  <Cell nowrap>{localCell(r)}</Cell>
                  <Cell nowrap>
                    <span title={r.policyNote}>{r.autoLogin ? "する" : "しない (登録は使わない)"}</span>
                  </Cell>
                  <Cell nowrap>{a ? <StatusBadge tone="bad">{a}</StatusBadge> : <span className="text-muted-foreground">—</span>}</Cell>
                </Row>
              );
            })}
          </DataTable>
          <p className="text-xs text-muted-foreground">
            ログインは Mac だけが持ち、CI の Secrets には置かない。方針は「自動ログイン」欄にマウスを置くと出る。
            登録状況はページを開くたびに調べる。パスワードは表示も読み出しもしない。
          </p>
        </Section>

        {v.rows.some((r) => credentialAction(r) === "台帳の ID が古い") ? (
          <p className="text-sm">
            「台帳の ID が古い」は、この PC の登録ではなく <code className="font-mono text-xs">{datasetPath("agent.auth-credentials")}</code> の loginId を、いまのログイン ID (A8 はメールアドレス) に直す。
          </p>
        ) : null}

        {toRegister.length > 0 && (
          <PanelCard
            title="未登録・ID 不一致のサービスを登録する"
            icon={<KeyRoundIcon />}
            description="ターミナルで実行し、聞かれたらパスワードを入力する。登録後にこのページを再読み込みする"
          >
            <Stack gap="sm">
              {toRegister.map((r) => (
                <code key={r.id} className="font-mono text-xs">{r.registerCommand}</code>
              ))}
            </Stack>
          </PanelCard>
        )}
    </>
  );
}
