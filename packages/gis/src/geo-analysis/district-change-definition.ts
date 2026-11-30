import type { GeoAnalysisSnapshot } from './snapshot';

/**
 * 市区町村の中で人口が残る地区・減る地区 (population-district-change) の配信定義。
 * 題・問い・指標の説明・方法・出典・注意点は item.json にそのまま入る。数値は build-district-change.ts が埋める。
 *
 * 原典の扱いの根拠 (どちらも 2026-11-30 に取得して確認):
 * - 国土交通省国土政策局総合計画課「令和2年国勢調査を基準としたメッシュ別将来推計人口の試算方法について」(令和7年2月5日)
 *   https://nlftp.mlit.go.jp/ksj/gml/datalist/r6_about_future_population.pdf
 * - 公表用データファイルのデータ項目 https://nlftp.mlit.go.jp/ksj/gml/codelist/r6_future_population_codelist.pdf
 */
export const DISTRICT_CHANGE_DEFINITION = {
  schemaVersion: 1,
  slug: 'population-district-change',
  dataVersion: 'm500r6-24_mesh1000r6-24_2020-2050',
  geography: 'prefecture',
  title: '2050年、市区町村の中で人口が残る地区・消える地区はどこか',
  question:
    '2020年に人が住んでいた500mメッシュは、2050年の推計で人口がどれだけ残るか。市区町村の中で分かれる場所を調べる',
  primaryMetricKey: 'halvedMeshShare',
  metrics: [
    {
      key: 'halvedMeshShare',
      label: '人口が半分以下になる区画の割合',
      unit: '%',
      format: 'percent1',
      description:
        '2020年に人口がある500mメッシュのうち、2050年の推計人口が2020年の半分以下になる区画の割合。1人未満になる区画を含む。',
    },
    {
      key: 'vanishingMeshShare',
      label: '人口が1人未満になる区画の割合',
      unit: '%',
      format: 'percent1',
      description:
        '2020年に人口がある500mメッシュのうち、2050年の推計人口が1人未満になる区画の割合。0人の区画を含む。',
    },
    {
      key: 'maintainedMeshShare',
      label: '人口が維持・増加する区画の割合',
      unit: '%',
      format: 'percent1',
      description:
        '2020年に人口がある500mメッシュのうち、2050年の推計人口が1人以上で、2020年と同じか上回る区画の割合。',
    },
    {
      key: 'halvedPopulationShare2020',
      label: '半分以下になる区画に住む人口の割合（2020年）',
      unit: '%',
      format: 'percent1',
      description:
        '2020年人口のうち、2050年に人口が半分以下になる区画に住んでいた人口の割合。',
    },
    {
      key: 'inhabitedMeshCount',
      label: '人口のある500m区画数（2020年）',
      unit: '区画',
      format: 'integer',
      description: '国土数値情報の500mメッシュ別将来推計人口に収録された県内の区画数。',
    },
    {
      key: 'population2020',
      label: '2020年人口',
      unit: '人',
      format: 'integer',
      description: '500mメッシュの2020年人口の県内合計。同じ県の1kmメッシュの合計と一致する。',
    },
    {
      key: 'population2050',
      label: '2050年人口（推計）',
      unit: '人',
      format: 'integer',
      description: '500mメッシュの2050年推計人口の県内合計。同じ県の1kmメッシュの合計と一致する。',
    },
    {
      key: 'populationChangeRate',
      label: '2020→2050年の人口増減率',
      unit: '%',
      format: 'signedPercent1',
      description: '県内合計の2050年推計人口と2020年人口の差を、2020年人口で割った値。',
    },
    {
      key: 'municipalityCount',
      label: '市区町村数（原典のコード）',
      unit: '件',
      format: 'integer',
      description:
        '500mメッシュに単独で付く原典の市町村コードの数。政令指定都市は区ごとに数える。',
    },
  ],
  method: [
    '国土数値情報「500mメッシュ別将来推計人口（R6国政局推計）」の全47県・58ファイルから、区画ごとの2020年人口と2050年推計人口（どちらも秘匿処理をしていない総数）、市町村コードを読む',
    '各区画を2020→2050年の変化で4つに分ける。2050年が1人未満なら「1人未満」、2050年が2020年の半分以下なら「半減以上」、2020年を下回れば「減少（半減未満）」、それ以外は「維持・増加」。上から順に当てはめ、1つの区画は1つの区分だけに入る',
    '区画を原典の市町村コードごとに集計する。2つ以上の市区町村にまたがる区画は、どの市区町村にも入れず「複数の市区町村にまたがる区画」として分ける',
    '500mメッシュを親の1kmメッシュ（コードの先頭8桁）へ足し上げ、同じ県の「1kmメッシュ別将来推計人口」と親メッシュごとに照合する。親メッシュの過不足が無く、差が0.001人以内であることを確かめる',
    '区分の合計・市区町村の合計・1kmメッシュの合計が県の合計と一致することを47県すべてで検算し、県別の集計値を作る',
    '区画の位置はメッシュコードから復元する。配布ファイルの形状は表示用に簡略化されているため計算に使わない',
  ],
  sources: [
    {
      name: '国土交通省 国土数値情報「500mメッシュ別将来推計人口（R6国政局推計）」',
      url: 'https://nlftp.mlit.go.jp/ksj/gml/datalist/KsjTmplt-mesh500r6.html',
      datasetId: 'm500r6',
      version: '24',
      license: 'CC BY 4.0',
    },
    {
      name: '国土交通省 国土数値情報「1kmメッシュ別将来推計人口（R6国政局推計）」',
      url: 'https://nlftp.mlit.go.jp/ksj/gml/datalist/KsjTmplt-mesh1000r6.html',
      datasetId: 'mesh1000r6',
      version: '24',
      license: 'CC BY 4.0',
    },
  ],
  caveats: [
    '2050年の人口は、出生・死亡・移動の仮定を置いた国土交通省の試算で、実際の将来人口や個別の集落の存続を示すものではない',
    '「半分以下」「1人未満」はこの分析で置いた区分で、公的な基準ではない。原典には、2070年に性・年齢階級別人口がすべて1人未満になる1kmメッシュの人口を0人とする処理があり、途中の年にも反映されている',
    '人口が少ない区画ほど小さな人数の変化で区分が変わる。区画の数の割合と、そこに住む人口の割合は分けて読む',
    '市区町村別の値は、その市区町村だけに属する500m区画の合計で、市区町村の総人口とは一致しない。2つ以上の市区町村にまたがる区画（原典では連結したコード）は別の行に分けている',
    '市町村コードは原典の2023年時点のもの。現行の市区町村の一覧に無いコードは名称を付けずコードのまま示す',
    '2020年人口は国勢調査を基に区画へ配分した値で、小数を含む。区画ごとの値は国勢調査の公表値と一致するとは限らない',
    '国土数値情報から公開ミラーへの初回取得日時は未記録。固定した版・ファイルのSHA-256と、ミラーから取得した日時を検算データに示す',
  ],
} as const satisfies Omit<
  GeoAnalysisSnapshot,
  'generatedAt' | 'rows' | 'summary' | 'dataQuality'
>;

/** 公開ページと検算データに載せる原典表示。 */
export const DISTRICT_CHANGE_ATTRIBUTION = {
  m500r6:
    '国土交通省国土数値情報「500mメッシュ別将来推計人口(R6国政局推計)」(CC BY 4.0)の令和2年(2020年)人口と2050年推計人口を使用し、stats47が区分・集計した',
  mesh1000r6:
    '国土交通省国土数値情報「1kmメッシュ別将来推計人口(R6国政局推計)」(CC BY 4.0)を、500mメッシュの合計の照合に使用した',
} as const;
