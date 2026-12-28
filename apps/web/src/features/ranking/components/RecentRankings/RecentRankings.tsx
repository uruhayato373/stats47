"use client";

import { useEffect, useMemo, useState, useSyncExternalStore } from "react";

import { Button } from "@stats47/components/atoms/ui/button";
import { hrefFor } from "@stats47/data-configs/content/href";

import Link from "@/components/atoms/SiteLink";
import { ContentDisclosure } from "@/components/content/ContentDisclosure";

import {
  clearRecentRankings,
  disableRecentRankings,
  enableRecentRankings,
  parseRecentRankings,
  readRecentRankingsRaw,
  saveRecentRanking,
  subscribeRecentRankings,
  type RecentRanking,
} from "./recent-rankings-storage";

function conditionHref(item: RecentRanking): string {
  const params = new URLSearchParams();
  if (item.yearCode) params.set("year", item.yearCode);
  if (item.norm) params.set("norm", item.norm);
  if (item.prefCode) params.set("pref", item.prefCode);
  const query = params.toString();
  return `${hrefFor("ranking", { rankingKey: item.rankingKey })}${query ? `?${query}` : ""}`;
}

/** 「2020年（見たときの最新は2024年）・人口10万人あたり・北海道」 */
function conditionText(item: RecentRanking): string {
  const year =
    item.latestYearName && item.latestYearName !== item.yearName
      ? `${item.yearName}（見たときの最新は${item.latestYearName}）`
      : item.yearName;
  return [year, item.normLabel, item.prefName].filter(Boolean).join("・");
}

/**
 * ページの最後に置く「最近見たランキング」。閉じた 1 行を全員に同じ高さで出し、有効かどうかで高さを変えない
 * (読み込み後に本文を動かさない)。中身は使う人が有効にしたときだけ保存し、クリックも計測へ送らない (data-click-owner)。
 */
export function RecentRankings({ current, isPending }: { current: RecentRanking; isPending: boolean }) {
  const raw = useSyncExternalStore(subscribeRecentRankings, readRecentRankingsRaw, () => null);
  const items = useMemo(() => parseRecentRankings(raw), [raw]);
  const enabled = raw !== null;
  const [failed, setFailed] = useState(false);

  const signature = JSON.stringify(current);
  useEffect(() => {
    if (!isPending) saveRecentRanking(JSON.parse(signature) as RecentRanking);
  }, [signature, isPending]);

  return (
    <ContentDisclosure title="最近見たランキング">
      <div data-click-owner="recent-rankings" className="space-y-3">
        {enabled && items.length > 0 && (
          <ul className="divide-y divide-border">
            {items.map((item) => (
              <li key={item.rankingKey} className="py-2">
                {item.rankingKey === current.rankingKey ? (
                  <span className="font-medium">{item.title}（表示中）</span>
                ) : (
                  <Link href={conditionHref(item)} className="font-medium text-primary hover:underline">
                    {item.title}
                  </Link>
                )}
                <p className="text-xs text-muted-foreground">{conditionText(item)}</p>
              </li>
            ))}
          </ul>
        )}
        {enabled && items.length === 0 && <p>保存した一覧を消しました。次に見たランキングから保存します。</p>}
        <p className="text-muted-foreground">
          {enabled
            ? "直近3件の指標・年・計算方法・県を、このブラウザの中だけに保存しています。"
            : "有効にすると、直近3件の指標・年・計算方法・県をこのブラウザの中だけに保存し、同じ条件で開き直せます。外部には送りません。"}
          <Link href="/privacy" className="ml-1 text-primary hover:underline">
            保存の内容
          </Link>
        </p>
        <div className="flex flex-wrap gap-2">
          {enabled ? (
            <>
              {items.length > 0 && (
                <Button type="button" variant="outline" size="sm" onClick={clearRecentRankings}>
                  一覧を消す
                </Button>
              )}
              <Button type="button" variant="outline" size="sm" onClick={disableRecentRankings}>
                保存をやめて消す
              </Button>
            </>
          ) : (
            <Button type="button" variant="outline" size="sm" onClick={() => setFailed(!enableRecentRankings(current))}>
              このブラウザに保存する
            </Button>
          )}
        </div>
        {failed && <p role="status">このブラウザの設定では保存できません。</p>}
      </div>
    </ContentDisclosure>
  );
}
