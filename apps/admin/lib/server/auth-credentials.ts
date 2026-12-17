import "server-only";

import fs from "node:fs";
import path from "node:path";

import { storedAccounts } from "@stats47/ops/measurement/credential-store.mjs";
import { ACCEPTED_LOGIN_ID } from "@stats47/ops/measurement/session-states.mjs";
import { datasetPath } from "../../../../config/datasets.mjs";
import { projectRoot } from "./project-root";
import { wrap } from "./state-io";

/**
 * ログインと資格情報の一覧 (読み取り専用)。正本は .claude/config/auth-credentials.json。
 * ページを開くたびに、この PC の資格情報ストア (有無と ID だけ) を読む (2026-10-01 オーナー判断)。
 * 読み口は credential-store.mjs の storedAccounts だけで、パスワードを読まないコマンド (cmdkey /list・security -w なし) に限る。
 * ログインは Mac だけが持ち、CI の Secrets には置かないので、Secrets は読まない (2026-10-20 オーナー判断)。
 */
export interface AuthCredentialRow {
  id: string;
  label: string;
  /** 正本のログイン ID。未確定の service は null */
  loginId: string | null;
  storeItem: string;
  autoLogin: boolean;
  policyNote: string;
  stored: boolean | null;
  user: string | null;
  registerCommand: string;
}

interface ServiceSpec {
  label: string;
  loginId?: string;
  storeItem: string;
  autoLogin: boolean;
  policyNote: string;
}

/**
 * 本人に求める作業。null は何もしない。
 * 台帳の ID がいまのログイン画面で使えない古い形なら、直すのは台帳で、この PC の登録ではない (古い ID で上書きさせない)。
 */
export function credentialAction(r: Pick<AuthCredentialRow, "id" | "loginId" | "autoLogin" | "stored" | "user">): "未登録" | "ID 不一致" | "台帳の ID が古い" | null {
  // 自動で入り直さないサービスは、登録を使わない
  if (!r.autoLogin) return null;
  const accepts = (ACCEPTED_LOGIN_ID as Record<string, ((id: string) => boolean) | undefined>)[r.id];
  if (r.loginId && accepts && !accepts(r.loginId)) return "台帳の ID が古い";
  if (r.stored === false) return "未登録";
  // 台帳の ID とこの PC のストアの ID が違うと、ログインは別アカウントか失敗になる (2026-09-30 の全角スペース事故)
  if (r.stored && r.loginId && r.user !== r.loginId) return "ID 不一致";
  return null;
}

export function authCredentialRows() {
  return wrap(() => {
    const config = path.join(projectRoot(), datasetPath("agent.auth-credentials"));
    const services = (JSON.parse(fs.readFileSync(config, "utf8")) as { services: Record<string, ServiceSpec> }).services;
    const local = storedAccounts(Object.values(services).map((s) => s.storeItem)) as
      | Record<string, { stored: boolean; user: string | null }>
      | null;
    const mac = process.platform === "darwin";
    const rows = Object.entries(services).map(([id, s]): AuthCredentialRow => {
      const entry = local?.[s.storeItem];
      const loginArg = s.loginId ?? "<ログインID>";
      return {
        id,
        label: s.label,
        loginId: s.loginId ?? null,
        storeItem: s.storeItem,
        autoLogin: s.autoLogin,
        policyNote: s.policyNote,
        stored: entry ? entry.stored : null,
        user: entry?.user ?? null,
        registerCommand: mac
          ? `security add-generic-password -U -s ${s.storeItem} -a ${loginArg} -w`
          : `cmdkey /generic:${s.storeItem} /user:${loginArg} /pass`,
      };
    });
    return { rows, generatedAt: new Date().toISOString() };
  });
}
