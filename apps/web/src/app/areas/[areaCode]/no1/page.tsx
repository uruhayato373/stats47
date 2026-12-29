import { cache } from 'react';

import { notFound } from 'next/navigation';

import { lookupArea } from '@stats47/area';
import { readAreaTopRanksFromR2 } from '@stats47/area-profile/server';
import { hrefFor } from '@stats47/data-configs/content/href';

import { SectionHeader } from '@/components/section';

import { AreaSubPage, AreaTopRanksSection } from '@/features/area-profile';

import { generateOGMetadata } from '@/lib/metadata/og-generator';

import { DEFAULT_OGP_IMAGE_PATH } from '@/config/site';

import type { Metadata } from 'next';

interface PageProps {
  params: Promise<{ areaCode: string }>;
}

/** オンデマンド ISR。空配列の理由は ranking/[rankingKey]/page.tsx (CF-CPU-ISR-01) */
export async function generateStaticParams(): Promise<Array<{ areaCode: string }>> {
  return [];
}

export const revalidate = 86400;

/** 説明文と本文で同じ一覧を 1 回だけ読む */
const load = cache(async (areaCode: string) => {
  const area = lookupArea(areaCode);
  if (!area || area.areaType !== 'prefecture') return null;
  return { areaName: area.areaName, snapshot: await readAreaTopRanksFromR2(areaCode) };
});

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { areaCode } = await params;
  const page = await load(areaCode);
  if (!page) return {};
  const title = `${page.areaName}の日本一・全国1位｜統計で見るトップ3の指標`;
  const examples = (page.snapshot?.first ?? []).slice(0, 4).map((item) => item.label);
  const description = `${page.areaName}が都道府県ランキングで全国1位になっている統計の一覧。${
    examples.length > 0 ? `${examples.join('、')}など。` : ''
  }2位・3位の指標も、値・年・出典つきのランキングへのリンクとあわせて載せています。`;
  return {
    title,
    description,
    alternates: { canonical: hrefFor('area-no1', { areaCode }) },
    ...generateOGMetadata({ title, description, imageUrl: DEFAULT_OGP_IMAGE_PATH }),
  };
}

export default async function AreaNo1Page({ params }: PageProps) {
  const { areaCode } = await params;
  const page = await load(areaCode);
  if (!page) notFound();
  const { areaName, snapshot } = page;
  // 県は実在するので、一覧が無いのは配信データの欠落。notFound にすると ISR が保存するので投げる
  if (!snapshot) throw new Error(`area top ranks unavailable: ${areaCode}`);

  const prefectureWide = snapshot.first.filter((item) => !item.isKakei);
  const capitalCity = snapshot.first.filter((item) => item.isKakei);

  return (
    <AreaSubPage
      areaCode={areaCode}
      areaName={areaName}
      route="area-no1"
      title={`${areaName}の日本一・全国1位`}
      description={`都道府県ランキング${snapshot.poolCount.toLocaleString('ja-JP')}件のうち、${areaName}の値が全国で最も大きい指標は${snapshot.firstCount.toLocaleString('ja-JP')}件あります。似た指標をまとめた${snapshot.first.length}件と、2位・3位の${snapshot.runnerUp.length}件を載せています。`}
    >
      <AreaTopRanksSection title={`${areaName}が全国1位の統計`} items={prefectureWide} />
      <AreaTopRanksSection
        title="家計調査で全国1位の品目"
        description={`${areaCode === '13000' ? '東京都区部' : '県庁所在市'}の二人以上の世帯の値です。県全体の値ではなく、年によって順位が入れ替わります。`}
        items={capitalCity}
      />
      <AreaTopRanksSection title={`${areaName}が全国2位・3位の統計`} items={snapshot.runnerUp} />
      <section>
        <SectionHeader title="載せている指標の条件" />
        <p className="text-sm leading-relaxed text-muted-foreground">
          すべての都道府県で値がそろい、2019年以降のデータがある指標から、値の大きい順で1位〜3位のものを選んでいます。人口や面積の大きい都道府県は、総数の指標で上位になりやすくなります。値の小さい順の1位、4つ以上の都道府県が同じ順位に並ぶ指標、病気・事故・犯罪などの指標は載せていません。各指標の定義と出典は、リンク先のランキングで確かめられます。
        </p>
      </section>
    </AreaSubPage>
  );
}
