"use client";

import { useEffect, useRef, useState } from "react";

import { ChartErrorState } from "@/components/charts/ChartState";

import {
  fetchDepopulationMedicalBase,
  type DepopulationMedicalBase,
} from "../actions";

import { DepopulationMedicalMapClient } from "./DepopulationMedicalMapClient";

/**
 * 医療 (healthcare) / 少子高齢化 (aging-society) テーマに埋め込む
 * 「過疎地域と医療機関」掛け合わせセクション。
 *
 * 旧 /gis-cross/depopulation-medical 独立ページを 2026-05-29 にテーマへ統合した際、
 * GIS オーバーレイ機能を失わないよう本セクションとして移設。
 * ThemeMigrationFlowSection と同型 (client + IntersectionObserver lazy)。
 * サマリと地図はスクロール到達時に取得し、初期 SSR を膨らませない。
 */
export function ThemeDepopulationMedicalSection() {
  const [visible, setVisible] = useState(false);
  const [data, setData] = useState<DepopulationMedicalBase | null>(null);
  const [hasFailed, setHasFailed] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const io = new IntersectionObserver(
      (entries) => {
        if (entries[0]?.isIntersecting) {
          setVisible(true);
          io.disconnect();
        }
      },
      { rootMargin: "250px" },
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);

  useEffect(() => {
    if (!visible || data) return;
    let cancelled = false;
    fetchDepopulationMedicalBase()
      .then((res) => {
        if (!cancelled) setData(res);
      })
      .catch(() => {
        if (!cancelled) setHasFailed(true);
      });
    return () => {
      cancelled = true;
    };
  }, [visible, data]);

  return (
    <section ref={ref}>
      <h2 className="mb-3 text-xl font-bold text-foreground">
        過疎地域と医療機関
      </h2>
      <p className="mb-3 text-sm text-muted-foreground">
        県内の医療機関のうち過疎地域に立地する割合を 47 都道府県で可視化します。
        地図か表の県を押すと、過疎地域（面）と医療機関（点）の重なりを詳細表示します。
      </p>

      {data ? (
        <DepopulationMedicalMapClient summary={data.summary} />
      ) : hasFailed ? (
        <ChartErrorState
          bordered={false}
          message="データを読み込めませんでした。時間をおいて開き直してください。"
        />
      ) : (
        <div
          className="w-full rounded-md border bg-muted"
          style={{ aspectRatio: "16 / 9" }}
        />
      )}
    </section>
  );
}
