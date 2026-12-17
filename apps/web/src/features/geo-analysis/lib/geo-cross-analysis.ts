import type {
  GeoAnalysisMetricDefinition,
  GeoAnalysisSnapshot,
  GeoAnalysisValueFormat,
} from '@stats47/gis';
import type { RankingItem, RankingValue } from '@stats47/ranking';

export const GEO_CROSS_ANALYSIS_SLUGS = [
  'population-landslide-exposure',
  'population-snow-designation',
  'population-land-price',
  'population-flood-risk',
  'population-station-access',
  'population-public-facility-access',
  'population-low-elevation',
  'population-district-change',
] as const;

export type GeoCrossAnalysisSlug = (typeof GEO_CROSS_ANALYSIS_SLUGS)[number];

export interface GeoCrossAnalysisConfig {
  readonly slug: GeoCrossAnalysisSlug;
  readonly eyebrow: string;
  readonly shortTitle: string;
  readonly description: string;
  readonly mapTitle: string;
  readonly mapSubtitle: string;
  readonly takeaways: readonly string[];
  readonly spatialReading: string;
  readonly overlapLabel: string;
  readonly overlapLegend: string;
  readonly mapLimit: string;
  readonly hazardMapUrl?: string;
}

export const GEO_CROSS_ANALYSIS_CONFIGS: Readonly<
  Record<GeoCrossAnalysisSlug, GeoCrossAnalysisConfig>
> = {
  'population-landslide-exposure': {
    slug: 'population-landslide-exposure',
    eyebrow: '土砂災害指定区域 × 人口・公共施設',
    shortTitle: '土砂災害指定区域と人口・公共施設',
    description:
      '2025年度版の指定区域面に2020年の250m人口メッシュと2022年の公共施設を重ねます。対象は京都府を除く46県です。',
    spatialReading:
      '人口の分布、公共施設の位置、指定区域との重なりを地図で確認します。区分ごとの人口と施設の数を足すと、県全体の数に一致します。',
    overlapLabel: '指定区域との重なり',
    overlapLegend:
      '特別警戒区域が必ず警戒区域の中にあるとは仮定せず、別々に判定しています。',
    mapLimit:
      '人口は、250m四方の区画の中心が区域に入るかどうかで分けた近似です。区域の更新日は県により異なります。個別住宅や現在の避難先の安全判定には使えません。',
    mapTitle: '指定区域内に中心がある人口の割合',
    mapSubtitle:
      '2020年基準人口を分母に計算。京都府は利用制限により対象外です。',
    takeaways: [
      '人口と2つの施設群は、それぞれ別の分母で読みます。',
      '現象別の区域には重複があるため合算しません。',
      '県境を越える区域との包含も調べ、人口と施設の元の市区町村帰属を保ちます。',
    ],
    hazardMapUrl: 'https://disaportal.gsi.go.jp/',
  },
  'population-snow-designation': {
    slug: 'population-snow-designation',
    eyebrow: '豪雪指定区域 × 人口',
    shortTitle: '豪雪指定区域と人口',
    description:
      '2016年度の豪雪指定区域に2020年基準人口の250mメッシュ中心を重ね、区域内と判定した人口と面積を確認します。',
    spatialReading:
      '2020年人口の分布、通常・特別豪雪区域との重なり、境界にかかる区画の人口を確認します。',
    overlapLabel: '豪雪指定区域との重なり',
    overlapLegend:
      '輪郭は表示用に20m簡略化した指定区域で、判定には簡略化前の原典を使用しています。',
    mapLimit:
      '2016年度指定境界と2020年の調整済み基準人口を使用しています。現在の法指定人口、個別住宅の指定や安全を判定するものではありません。',
    mapTitle: '豪雪指定区域に中心があるメッシュの人口割合',
    mapSubtitle: '2020年基準人口を分母とし、特別豪雪を内数として示します。',
    takeaways: [
      '人口の3区分は重なりがなく、足すと県全体の人口になります。',
      '250m四方の区画の中心が区域に入る場合と、区画の全体が入る場合・一部だけ重なる場合の人口の差を確認できます。',
      '指定の版と人口年が異なるため、現在の公式指定人口とは一致しません。',
    ],
  },
  'population-public-facility-access': {
    slug: 'population-public-facility-access',
    eyebrow: '人口 × 公共施設',
    shortTitle: '公共施設への距離と人口',
    description:
      '2022年4月の行政施設・公的集会施設を固定し、1km人口メッシュ中心から最寄り施設への距離帯ごとに人口を比較します。',
    spatialReading:
      '人口、県内の公共施設、最寄り施設への距離帯の順に確認します。県外の最寄り施設も探索対象です。',
    overlapLabel: '最寄り施設への距離帯',
    overlapLegend:
      'メッシュの色は中心点から最寄り施設への距離帯です。点は判定で参照された施設で、県外の施設を含みます。',
    mapLimit:
      '1kmメッシュ中心の大円距離で、500m帯は粗い近似です。道路距離・徒歩時間・窓口の利用資格・開館時間・将来の施設存続は示しません。',
    mapTitle: '公共施設への距離帯別人口',
    mapSubtitle: '2020年人口と2050年推計人口を同じ施設位置で比較します。',
    takeaways: [
      '行政施設と公的集会施設を別々に読みます。両群は同じ人口を分類するため合算しません。',
      '全国の比率は47県の人口合計を分母に計算します。県比率の単純平均ではありません。',
      '県外の最寄り施設も含みます。実際の利用先は窓口の担当範囲と現在の施設情報を確認してください。',
    ],
  },
  'population-low-elevation': {
    slug: 'population-low-elevation',
    eyebrow: '標高 × 人口',
    shortTitle: '標高の低い土地に住む人口',
    description:
      '標高・傾斜度3次メッシュ（2009年時点の標高）と2020年の1kmメッシュ人口を同じ区画で結び、平均標高が5m以下の区画に住む人口の割合を都道府県別に比べます。',
    spatialReading:
      '2020年の人口分布、1kmメッシュの平均標高の区分、合計が国勢調査の都道府県人口に戻るかの検算を順に確認します。',
    overlapLabel: '平均標高の区分',
    overlapLegend:
      '色は1kmメッシュの平均標高の区分です。メッシュ内の最低標高はタップで確認できます。',
    mapLimit:
      '標高は2009年5月時点の約1km平均で、海抜の低い狭い土地や堤防の内外は区別できません。浸水・高潮・津波が起きることや、住まいの安全を示すものではありません。',
    mapTitle: '平均標高5m以下の地域に住む人口の割合',
    mapSubtitle:
      '分母は同じ県の1kmメッシュ人口の合計で、国勢調査2020の都道府県人口と一致します。',
    takeaways: [
      '1kmメッシュの平均標高で分けるため、県内の狭い低地は平均に埋もれます。海抜の低さの厳密な判定ではなく、県どうしの相対的な比較に使います。',
      '0m以下・5m以下・10m以下は同じ手順で並べた3つの見方です。5mと10mに全国共通の公的な基準は確認できないため、安全と危険の境界としては読みません。',
      '標高は2009年時点、人口は2020年の国勢調査を基準にした値で、時点が異なります。地盤沈下や盛土・堤防工事は反映されていません。',
    ],
    hazardMapUrl: 'https://disaportal.gsi.go.jp/',
  },
  'population-district-change': {
    slug: 'population-district-change',
    eyebrow: '500mメッシュ × 将来人口',
    shortTitle: '2050年の推計で、市区町村の中で人口が残る区画・1人未満になる区画',
    description:
      '2020年に人が住んでいた500mメッシュを、2050年の推計人口が維持・増加、減少、半分以下、1人未満、原典の0人のどれになるかで分け、市区町村の中で分かれる場所を調べます。',
    spatialReading:
      '500mメッシュごとの人口の変化、半分以下になる区画の位置、区画の合計が市区町村・1kmメッシュ・県の合計に戻るかの検算を順に確認します。',
    overlapLabel: '人口が半分以下になる区画',
    overlapLegend:
      '500mメッシュごとに、2050年の推計人口を2020年と比べた区分です。色の無い場所は2020年の人口が収録されていない区画です。',
    mapLimit:
      '2050年は仮定を置いた国土交通省の試算で、実際の将来人口や集落の存続を示しません。「半分以下」「1人未満」はこの分析の区分で、公的な基準ではありません。人口が少ない区画ほど小さな変化で色が変わります。',
    mapTitle: '半分以下になる500m区画に住む人口の割合（2020年人口）',
    mapSubtitle:
      '県の並びは、2020年人口のうち、2050年に半分以下になる区画に住んでいた人の割合です。全国では区画の39.6%が半分以下になりますが、そこに住む人口は5.6%です。区画ごとの差は、2020年の年齢構成と、試算の手順（無居住化処理と市区町村の人口に合わせる総和調整）から出ます。',
    takeaways: [
      '同じ市区町村の中でも、人口が残る区画と半分以下になる区画が分かれます。市区町村の合計だけでは見えない位置の違いを地図で確かめられます。',
      '区画の数の割合と、そこに住む人口の割合は別の値です。人口の少ない区画が多い県ほど区画の割合は高く出るため、県の並びには人口の割合を使い、区画の割合は並べて示します。',
      '「半分以下」の線の引き方で県の並びは入れ替わります。最も高い県を1つに決めず、地図の下の感度の表と合わせて読みます。市区町村の総人口の順位には答えません。',
      '500mメッシュを足し上げた値は、ほかの地域分析で使う1kmメッシュの人口と一致します。市町村コードは原典の2023年時点のものです。',
    ],
  },
  'population-land-price': {
    slug: 'population-land-price',
    eyebrow: '人口 × 地価',
    shortTitle: '住宅地点と将来人口',
    description:
      '2026年の住宅地点を1km人口メッシュに接続し、地価上昇と2020→2050年の人口減少が重なる場所を調べます。',
    spatialReading:
      '住宅地点を含む1kmメッシュの人口変化を確認します。同じ県内の中心部・郊外で、地価と人口変化の組み合わせがどう違うかを探してください。',
    overlapLabel: '住宅地点と人口の重なり',
    overlapLegend:
      '点は住宅地の地点、背景は地点を含む1kmメッシュです。人口のデータに収録が無い場所の地点は「未接続」として比較から外しています。',
    mapLimit:
      '地点は2026年地価公示、人口は2020→2050年推計。住宅地点を含むメッシュ全体の人口であり、地価の将来予測や徒歩圏ではありません。',
    mapTitle: '県別集計：地価上昇 × 人口減少の地点比率',
    mapSubtitle:
      '分母は人口メッシュへ接続でき、人口増減と地価前年比を比較できる住宅地点。人口比率ではありません。',
    takeaways: [
      '同じ県でも住宅地点の周囲で将来人口の動きが異なり、県の平均的な変化だけでは読み取れない組み合わせを確認できます。',
      '地価の直近1年の変化と、人口の30年間の変化を並べた分析です。地価が今後下落するという予測や、割安・割高の判定には使えません。',
      '気になる地点は公示価格の原票・用途地域・現地条件を確認し、地域の検討候補を絞る材料にしてください。',
    ],
  },
  'population-flood-risk': {
    slug: 'population-flood-risk',
    eyebrow: '人口 × 洪水',
    shortTitle: '人口と洪水浸水想定',
    spatialReading:
      '人口の残る場所と、洪水浸水想定区域が重なる場所を確認します。2020年と2050年で同じ浸水条件を使い、区域内人口と区域外人口の変化を比べます。',
    overlapLabel: '浸水包含の判定結果',
    overlapLegend:
      '1kmメッシュの中心点が浸水想定区域に入るかどうかの区分です。色は浸水深ではありません。浸水想定区域の形そのものではなく、人口メッシュごとの判定結果です。',
    mapLimit:
      '1kmメッシュ全体の浸水や個別住宅の安全を示しません。0や灰色も安全を意味せず、住所ごとの確認は最新の自治体ハザードマップを使ってください。',
    description:
      '想定最大規模の洪水浸水想定区域と1km将来人口メッシュを空間結合し、区域内と判定された人口の比率を都道府県別に比較します。',
    mapTitle: '2050年 浸水想定区域人口比率',
    mapSubtitle:
      '1kmメッシュ中心点が想定最大規模の区域内にあるかで判定した推計です。個別地点の安全判定には使えません。',
    takeaways: [
      '比率はハザードの広さだけでなく、2050年の人口がどこに残るかにも左右されます。',
      '1kmメッシュ中心点による近似なので、区域と一部だけ重なるメッシュは精密に表せません。',
      '0%は安全を意味しません。河川管理者の提供範囲外や、洪水以外の災害は別に確認が必要です。',
    ],
    hazardMapUrl: 'https://disaportal.gsi.go.jp/',
  },
  'population-station-access': {
    slug: 'population-station-access',
    eyebrow: '人口 × 駅',
    shortTitle: '人口と駅アクセス',
    spatialReading:
      '駅の位置を固定して、駅800m圏に入るメッシュと外れるメッシュの人口変化を調べます。駅が多いことと、人口の近くに駅があることを分けて読みます。',
    overlapLabel: '駅800m圏との重なり',
    overlapLegend:
      '1kmメッシュの中心点が駅から直線800m以内かどうかの区分です。白い点は判定に使った駅の代表点です。',
    mapLimit:
      '道路距離、駅入口、高低差、運行本数や2050年の駅存続を含みません。徒歩圏・交通利便性の総合評価ではありません。',
    description:
      '全国の駅を重複整理し、駅代表点から直線800m以内に中心がある1km人口メッシュを都道府県別に集計します。',
    mapTitle: '2050年 駅800m圏人口比率',
    mapSubtitle:
      '現在の駅位置を固定し、2050年人口のうち駅代表点から直線800m以内と判定した比率です。',
    takeaways: [
      '駅の数ではなく、駅の近くと判定されたメッシュにどれだけ人口が分布するかを見ています。',
      '2020年と2050年を同じ駅位置・同じ800m条件で比べ、人口分布の変化を読みます。',
      '直線距離と1kmメッシュ中心点による近似で、実際の徒歩経路や高低差は含みません。',
    ],
  },
};

export function isGeoCrossAnalysisSlug(
  value: string
): value is GeoCrossAnalysisSlug {
  return GEO_CROSS_ANALYSIS_SLUGS.some((slug) => slug === value);
}

export function formatGeoValue(
  metric: Pick<GeoAnalysisMetricDefinition, 'format' | 'unit'>,
  value: number | null | undefined
): string {
  if (value === null || value === undefined) return '—';
  const digits = metric.format === 'integer' ? 0 : 1;
  const formatted = value.toLocaleString('ja-JP', {
    minimumFractionDigits: digits,
    maximumFractionDigits: digits,
  });
  const sign = metric.format === 'signedPercent1' && value > 0 ? '+' : '';
  return `${sign}${formatted}${metric.unit}`;
}

function colorSchemeFor(
  slug: string
): NonNullable<RankingItem['visualization']>['colorScheme'] {
  if (slug === 'population-flood-risk') return 'interpolateReds';
  if (slug === 'population-land-price') return 'interpolateOranges';
  return 'interpolateBlues';
}

export function buildGeoMapModel(snapshot: GeoAnalysisSnapshot): {
  rankingItem: RankingItem;
  rankingValues: RankingValue[];
} {
  const metric = snapshot.metrics.find(
    (item) => item.key === snapshot.primaryMetricKey
  );
  if (!metric) throw new Error(`${snapshot.slug}: primary metric がありません`);

  const rankingKey = `geo-${snapshot.slug}-${snapshot.primaryMetricKey}`;
  return {
    rankingItem: {
      rankingKey,
      areaType: 'prefecture',
      rankingName: metric.label,
      title: metric.label,
      unit: metric.unit,
      isActive: false,
      dataSourceId: `geo-analysis:${snapshot.slug}`,
      source: snapshot.sources[0]
        ? { name: snapshot.sources[0].name, url: snapshot.sources[0].url }
        : undefined,
      hook: snapshot.question,
      valueDisplay: {
        decimalPlaces: metric.format === 'integer' ? 0 : 1,
        displayUnit: metric.unit,
      },
      visualization: {
        domain: { mode: 'zero' },
        classification: { method: 'equal-interval', classes: 5 },
        trendDomain: { mode: 'extent', padding: 0.08 },
        comparisonDomain: { mode: 'extent', padding: 0.05 },
        colorScheme: colorSchemeFor(snapshot.slug),
        colorSchemeType: 'sequential',
      },
      createdAt: snapshot.generatedAt,
      updatedAt: snapshot.generatedAt,
    },
    rankingValues: snapshot.rows.map((row) => ({
      metricKey: rankingKey,
      areaType: 'prefecture',
      areaCode: row.areaCode,
      areaName: row.areaName,
      yearCode: snapshot.dataVersion,
      yearName: snapshot.dataVersion,
      value: row.values[snapshot.primaryMetricKey] ?? null,
      unit: metric.unit,
      rank: row.rank,
    })),
  };
}

export type { GeoAnalysisSnapshot, GeoAnalysisValueFormat };

/** 見出しの下に出すデータの期間。版の記号 (A33-25_m250r6-24_… など) は読者に意味が無いので出さない。 */
export function readableDataPeriod(dataVersion: string): string | null {
  const range = /^(\d{4})-(\d{4})$/.exec(dataVersion);
  return range ? `${range[1]}〜${range[2]}年` : null;
}

/**
 * 読者に意味が通らない処理用語・原典の記号と、読者向けの語の対応 (上から順に当てる)。
 * 原典の記号は消さず、読める名前の後ろの括弧に残す (入力を辿れるようにするため)。
 */
const GEO_READER_TERMS: readonly (readonly [RegExp, string])[] = [
  [/保存則を(?:検証|照合)/g, '合計の一致を確認'],
  [/保存則/g, '合計の検算'],
  [/lineage/gi, '処理の流れ'],
  // 原典データの番号。直後に助詞や読点が無いときは「の」を補う (〓 は置き換えの途中だけの印)
  [/(?:KSJ )?m250r6-24(?: (?=PTN_2020))?/g, '250mメッシュ人口データ（m250r6-24）〓'],
  [/A33-25/g, '土砂災害警戒区域データ（A33-25）〓'],
  [/A22-16/g, '豪雪地帯データ（A22-16）〓'],
  [/P05(-22)?/g, '公共施設データ（P05$1）〓'],
  [/〓(?=[のはがを・、。])/g, ''],
  [/〓/g, 'の'],
  [/KSJ/g, '国土数値情報'],
  // 原典の列名
  [/原典SHICODE/g, '原典のSHICODE'],
  [/SHICODE/g, '市区町村コード（SHICODE）'],
  [/MESH_ID/g, 'メッシュ番号（MESH_ID）'],
  [/PTN_2020/g, '2020年基準人口（PTN_2020）'],
  // 処理と検算の用語
  [/SHA(?:-?256)?・bytes/g, 'ファイルの指紋（SHA-256）・サイズ'],
  [/を(?:SHA(?:-?256)?)照合/g, 'をファイルの指紋（SHA-256）で照合'],
  [/人口メッシュ境界\[西,東\)×\[南,北\)/g, '人口メッシュの範囲（西と南の辺を含み、東と北の辺は隣に入れる）'],
  [/6bitの和集合/g, '和集合'],
  [/区域種別mask/g, '区域種別の区分'],
  [/unsimplified原典/g, '簡略化前の原典'],
  [/covers判定/g, '包含判定'],
  [/表示artifact/g, '表示用データ'],
  [/artifact/g, 'データ'],
  [/manifest/g, '検算記録'],
  [/null/g, '値なし'],
];

/**
 * R2 の manifest・snapshot と出典の台帳に焼き込まれた処理用語を、画面に出すときだけ読者向けの語にする。
 * 「保存則」(県別の合計が全国値・総数と一致するかの検算) と「lineage」(入力から結論までの処理の流れ) は
 * 開発の用語で、週次の内部用語検査 (internal_jargon_terms) が Geo 13 URL で検出した (2026-10-04)。
 * 生成物は検算の記録として元の語のまま残す (定義の SHA も変えない)。
 */
export function toGeoReaderTerms(text: string): string {
  return GEO_READER_TERMS.reduce((current, [pattern, replacement]) => current.replace(pattern, replacement), text);
}
