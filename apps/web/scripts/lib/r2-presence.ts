import { rankingR2Key, statsR2Key } from "@stats47/r2-storage/keys";

/**
 * R2 上のオブジェクトが存在するかを、**「判定できなかった」を「無い」に倒さずに**返す。
 *
 * ★なぜ切り出したか (2026-08-17 の実害):
 *   `generate-known-ranking-keys.ts` の存在確認が HEAD 1 回・例外も非 ok もすべて
 *   `false` に倒していた。2,164 件を並列 30 で叩くため、一時的な失敗 1 回が
 *   KNOWN / SITEMAP からのキー削除 = **本番 404 とサイトマップ脱落**になる。
 *   実際に `bath-soap-consumption-expenditure` が R2 も本番も 200 のまま KNOWN から
 *   外れ、その差分が commit されていた。
 *
 * ★この形 (「1 件ずつ存在を確かめて、生き残った分だけ書き出す」) を持つ生成器は
 *   すべて同じ穴を持ちうる。単一の bulk fetch + throw で書き込みごと中止する形
 *   (`generate-known-tag-keys` など) は構造的に安全なので、ここを使う必要はない。
 *
 * ★同型の生成器を全部点検した結果 (2026-08-21)。**穴は「生成器であること」ではなく
 *   「1 件ずつ存在を確かめて生き残りだけ書き出す」形から来る**:
 *
 *   | 生成器 | 形 | 一時障害で行が消えるか |
 *   |---|---|---|
 *   | generate-known-ranking-keys | 2,164 件の per-key HEAD | **あった → 本モジュールで是正** |
 *   | generate-known-tag-keys | 単一 bulk fetch + throw + 空ガード | なし |
 *   | generate-unpublished-blog-slugs | 同上 | なし |
 *   | generate-sitemap-blog-entries | bulk fetch 2 本 + throw + 空ガード | なし |
 *   | .claude/scripts/gsc/build-sitemap-ranking-keys.cjs | キー集合はネットワーク無し (KNOWN から導出)。lastmod だけ per-key HEAD (values.json) | なし (取れなかった日付は前回値を据え置き、キー集合は触らない) |
 *
 *   人が気づくためのゲートは `sync-snapshots.yml` の「Open PR if keys changed」が持つ
 *   (キー数の増減を Step Summary と PR 本文に出し、減少に ⚠️ を付ける)。
 */

export type Presence = "present" | "absent" | "undetermined";

export interface CheckPresenceOptions {
  /** ネットワーク由来の失敗をリトライする回数 (404 はリトライしない — 答えが出ているため) */
  attempts?: number;
  /** テストから差し替えるための注入口。既定はグローバルの fetch */
  fetchImpl?: typeof fetch;
  /** テストから差し替えるための注入口。既定は setTimeout */
  sleep?: (ms: number) => Promise<void>;
}

const defaultSleep = (ms: number) => new Promise<void>((r) => setTimeout(r, ms));

/**
 * 404 は答えなので即 `absent`。それ以外 (例外 / 5xx / 429) はリトライし、
 * 尽きたら `undetermined` を返す。**呼び出し側は undetermined が 1 件でも残ったら
 * 書き込みを中止すること** — 部分結果で上書きすると、判定できなかったキーが
 * 黙って一覧から消える。
 */
export async function checkPresence(
  url: string,
  options: CheckPresenceOptions = {},
): Promise<Presence> {
  const attempts = options.attempts ?? 3;
  const doFetch = options.fetchImpl ?? fetch;
  const sleep = options.sleep ?? defaultSleep;

  for (let attempt = 1; attempt <= attempts; attempt += 1) {
    try {
      const res = await doFetch(url, { method: "HEAD" });
      if (res.ok) return "present";
      if (res.status === 404) return "absent";
      // 5xx / 429 等は一時的な可能性があるのでリトライ対象
    } catch {
      // ネットワーク断も同様
    }
    if (attempt < attempts) await sleep(300 * attempt);
  }
  return "undetermined";
}

/** `no-values` = item.json はあるが、値のファイルのどれかが無い (値を投入してから載せる) */
export type RankingPublishability = Presence | "no-values";

/**
 * ランキングのページを公開してよいか。item.json に加えて、値を 2 か所とも確かめる。
 *
 * - `statsR2Key`: 観測値の正典
 * - `rankingR2Key(key, "values")`: ページが実際に読む配信用の値。正典があっても、
 *   generate-ranking-values を通していなければ無い。無いまま KNOWN に載せるとページは例外で 500 になる
 *   (2026-12-28 に手動投入の 19 指標で、公開の前に見つけた)
 */
export async function checkRankingPublishable(
  baseUrl: string,
  key: string,
  options: CheckPresenceOptions = {},
): Promise<RankingPublishability> {
  const item = await checkPresence(`${baseUrl}/${rankingR2Key(key, "item")}`, options);
  if (item !== "present") return item;
  const values = await Promise.all(
    [statsR2Key(key, "prefecture"), rankingR2Key(key, "values")].map((path) =>
      checkPresence(`${baseUrl}/${path}`, options),
    ),
  );
  if (values.includes("absent")) return "no-values";
  return values.includes("undetermined") ? "undetermined" : "present";
}

export interface RecheckOptions {
  /** 確かめ直す回数 */
  rounds?: number;
  /** 各回の前に空ける時間 */
  waitMs?: number;
  /** 同時に確かめる件数 */
  concurrency?: number;
  sleep?: (ms: number) => Promise<void>;
}

/**
 * 判定できなかったキーだけを、間を空けて確かめ直す。`checkPresence` の再試行は 1 秒以内に終わるので、
 * 数十秒続く障害を越えられない (2026-12-30 に 6,416 件中 104 件が残り、一覧の作り直しが止まった)。
 * 最後まで判定できなかったキーは `undetermined` のまま返すので、呼び出し側はこれまでどおり書き込みを中止する。
 */
export async function recheckUndetermined(
  keys: readonly string[],
  check: (key: string) => Promise<RankingPublishability>,
  { rounds = 4, waitMs = 30_000, concurrency = 5, sleep = defaultSleep }: RecheckOptions = {},
): Promise<Map<string, RankingPublishability>> {
  const results = new Map<string, RankingPublishability>(keys.map((key) => [key, "undetermined"]));
  for (let round = 0; round < rounds; round += 1) {
    const rest = [...results].filter(([, presence]) => presence === "undetermined").map(([key]) => key);
    if (rest.length === 0) break;
    await sleep(waitMs);
    for (let i = 0; i < rest.length; i += concurrency) {
      await Promise.all(rest.slice(i, i + concurrency).map(async (key) => results.set(key, await check(key))));
    }
  }
  return results;
}
