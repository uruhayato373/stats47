"use client";

import type { TransitionStartFunction } from "react";

import { useRouter } from "next/navigation";

import { fetchPrefectures } from "@stats47/area";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@stats47/components";
import { hrefFor } from "@stats47/data-configs/content/href";

import { SurfaceCard } from "@/components/surface";

import { REGION_A_COLOR, REGION_B_COLOR } from "../types";

interface RegionSelectorProps {
  selectedAreaCodes: string[];
  categoryKey: string;
  startTransition: TransitionStartFunction;
}

interface PrefectureSelectProps {
  /** 現在選択中のprefCode */
  value: string;
  /** 選択変更ハンドラ */
  onChange: (code: string) => void;
  /** 相手側で選択済みのコード（重複防止） */
  excludeCode: string;
  /** ドット表示色 */
  color: string;
  /** 地域の識別記号。枠線の色だけに頼らず文字でも A・B を区別する */
  slot: "A" | "B";
}

/**
 * 都道府県選択ドロップダウン（地域A・B共通サブコンポーネント）
 */
function PrefectureSelect({ value, onChange, excludeCode, color, slot }: PrefectureSelectProps) {
  const allPrefectures = fetchPrefectures();
  const available = allPrefectures.filter((p) => p.prefCode !== excludeCode);
  const selected = allPrefectures.find((p) => p.prefCode === value);

  return (
    <div className="flex items-center gap-2">
      <span
        aria-hidden="true"
        className="flex size-9 shrink-0 items-center justify-center border-2 text-sm font-bold text-foreground"
        style={{ borderColor: color }}
      >
        {slot}
      </span>
      <Select
        value={value || ""}
        onValueChange={(code) => {
          if (code !== null) onChange(code);
        }}
        items={available.map((pref) => ({
          value: pref.prefCode,
          label: pref.prefName,
        }))}
      >
        <SelectTrigger
          aria-label={color === REGION_A_COLOR ? "地域Aの都道府県を選択" : "地域Bの都道府県を選択"}
          className="h-9 w-full border font-semibold text-foreground focus:ring-2"
          style={{ borderColor: value ? color : undefined }}>
          <SelectValue placeholder="都道府県を選択">
            {selected ? selected.prefName : "都道府県を選択"}
          </SelectValue>
        </SelectTrigger>
        <SelectContent className="max-h-72">
          {available.map((pref) => (
            <SelectItem key={pref.prefCode} value={pref.prefCode}>
              {pref.prefName}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
    </div>
  );
}

/**
 * 地域A・Bを選択するメインコンポーネント
 */
export function RegionSelector({ selectedAreaCodes, categoryKey, startTransition }: RegionSelectorProps) {
  const router = useRouter();

  const codeA = selectedAreaCodes[0] ?? "";
  const codeB = selectedAreaCodes[1] ?? "";

  /** URLを更新して再レンダリング */
  const updateUrl = (codes: string[]) => {
    const validCodes = codes.filter(Boolean);
    const query = validCodes.length > 0 ? `?areas=${validCodes.join(",")}` : "";
    startTransition(() => {
      router.push(`${hrefFor("category-compare", { categoryKey })}${query}`);
    });
  };

  const handleSelectA = (code: string) => updateUrl([code, codeB]);
  const handleSelectB = (code: string) => updateUrl([codeA, code]);

  return (
    <SurfaceCard className="px-4 py-3">
      <div className="grid grid-cols-1 items-center gap-3 sm:grid-cols-[1fr_auto_1fr]">
        {/* 地域A */}
        <PrefectureSelect
          value={codeA}
          onChange={handleSelectA}
          excludeCode={codeB}
          color={REGION_A_COLOR}
          slot="A"
        />

        {/* VS バッジ */}
        <div className="flex h-9 items-center justify-center">
          {/* 半透明にすると白地で 2.0 対 1・暗色で 2.65 対 1 になり読めなかった (2026-12-21 REGION-COMPARE-CONTRAST-01) */}
          <span className="text-sm font-bold text-muted-foreground">VS</span>
        </div>

        {/* 地域B */}
        <PrefectureSelect
          value={codeB}
          onChange={handleSelectB}
          excludeCode={codeA}
          color={REGION_B_COLOR}
          slot="B"
        />
      </div>

      {/* 未選択時のガイドテキスト */}
      {(!codeA || !codeB) && (
        <p className="mt-4 text-center text-sm text-warning">
          2つの都道府県を選択してください
        </p>
      )}
    </SurfaceCard>
  );
}
