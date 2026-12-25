#!/usr/bin/env node
/**
 * 外部資料の台帳 (data/open-data) で採った指標を、官公庁の公開原本から県別の値にする。
 * 取得定義の共通の正規化 (ingest-metric.mjs) では表せない形 (複数ファイルの結合・コードの数え上げ・県ごとの 1 ファイル) の指標を持つ。
 *
 * 原本はすべて SHA-256 で固定する。CI のスナップショット (data/open-data/snapshots) にあるファイルはその版の値を使い、
 * 無いファイルは下の FILES に書く。値が変わったら止まる。分母 (総人口) だけは公開 R2 の現在の値を読み、sha256 を報告に残す。
 *
 * 手元: node --import tsx packages/ops/src/open-data/ingest-source-files.mjs --download <dir> [--metric <key> ...]
 *       node --import tsx packages/ops/src/open-data/ingest-source-files.mjs --src-dir <dir> [--metric <key> ...] [--write-local | --stage-dir <dir>] [--out <report>]
 * R2 へは書かない。指定した指標の検査が全部通ってから書く。
 */
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { pathToFileURL } from 'node:url';
import { parseArgs } from 'node:util';
import ExcelJS from 'exceljs';
import unzipper from 'unzipper';
import JSZip from 'jszip';
import { require as requireTs } from 'tsx/cjs/api';
import { datasetDir, datasetPath } from '../../../../config/datasets.mjs';
import { PREFECTURES, PREFECTURE_COUNT, to2DigitPrefCode } from '../../../area/mirror/prefectures.cjs';
import { R2_PUBLIC_ORIGIN, statsR2Key } from '../../../r2-storage/mirror/r2-keys.mjs';
import { writeStatsValues } from '../data/lib/stats-values-writer.mjs';
import { archiveMemberOf, extractQuestion } from '../themes/ingest-ndb-questionnaire.mjs';
import { ROOT, sha256, writeJson } from './lib/contracts.mjs';
import { readXls } from '../data/lib/read-xls.mjs';
import {
  assertNationalSum, parseUsForcesArea, readCareInsuranceColumn, readGenericDrugShares, readPrefectureRows, readPrefectureRun, sheetReader,
} from './lib/parse-estat-files.mjs';
import { readSchoolHealthTable } from './lib/parse-school-health.mjs';
import { countSundayRegistered, pearson } from './lib/parse-sunday-hours.mjs';
import { countTrafficShares } from './lib/parse-traffic-shares.mjs';
import {
  countShurakuHospitalAccess, extractNierQuestion, parseDepreciationRate, parseFoodProductionRate,
  parseIdwrInfluenza, parseNormalElement, parseRiceExtras, readShurakuPrefectureTotals, shortName,
} from './lib/parse-source-tables.mjs';
import { MANIFEST as RICE_MANIFEST, areaStep, downloadSources as downloadRice } from './ingest-rice-crop.mjs';

const { buildRecipe } = requireTs('../../../data-configs/src/recipe.ts', import.meta.url);
const { parseStatsValuesPayload } = requireTs('../../../stats-r2/src/schemas.ts', import.meta.url);

const round = (value, digits = 4) => Math.round(value * 10 ** digits) / 10 ** digits;
const MHLW = 'https://www.mhlw.go.jp/content/11121000/';
const SHURAKU = 'https://www.maff.go.jp/j/tokei/census/shuraku_data/2025/ia/';
const ESTAT_FILE = 'https://www.e-stat.go.jp/stat-search/file-download?fileKind=0&statInfId=';
const SCHOOL_HEALTH_YEARS = [2021, 2022, 2023, 2024, 2025];
const DENOMINATOR_KEY = 'total-population';
const DENOMINATOR_YEAR = '2025';

/** 財政状況資料集の県別ファイルの名前 (i は県の順の 0 始まり) */
const fsmFileName = (i) => `00${1063376 + i}.xlsx`;

/** 原本の組 → ファイル。snapshot を持つ行は CI のスナップショットの版から URL と sha256 を引く。 */
export const FILES = {
  clinic: [
    { snapshot: ['mhlw-medical-clinics', '2026-06-01'], match: /02-1_clinic_facility_info_20260601\.csv\.zip$/ },
    { url: `${MHLW}02-2_clinic_speciality_hours_20260601.csv.zip`, sha256: '9b873f66f9450cf29846c217ced56b902ce03b0d750a008e7d4911d353712d5c' },
  ],
  dental: [
    { url: `${MHLW}03-1_dental_facility_info_20260601.csv.zip`, sha256: '1585ea00b981df8c32d93850b2321a27053b8a9af3d46afc18df11af1f022727' },
    { url: `${MHLW}03-2_dental_speciality_hours_20260601.csv.zip`, sha256: '37ba1e33312a6febb9998172e16006047b19afcca5961d34e85f59945878a507' },
  ],
  // 学校保健統計調査の都道府県表。<年度>-<統計表番号>
  schoolHealth: [
    { name: '2021-6.xlsx', url: `${ESTAT_FILE}000032258890`, sha256: '110125d5e83fdb000cca4dec132683b6efe68f93bba5bf71660b8d6de113481b' },
    { name: '2021-7.xlsx', url: `${ESTAT_FILE}000032258891`, sha256: '14b94a697c21af14e243e7c4373178698b0bdc5e8eb3671b19471c031c35f0bb' },
    { name: '2021-8.xlsx', url: `${ESTAT_FILE}000032258892`, sha256: '41e8ed8b4ce6fc4f9abe2f9bde63f2504bc5d1ec552d1a22c524e34276901e92' },
    { name: '2021-9.xlsx', url: `${ESTAT_FILE}000032258893`, sha256: 'f12a44f53004d2e15991c99cc2831ebfef8ca4af6796bee46f4ff44b57c07e97' },
    { name: '2022-6.xlsx', url: `${ESTAT_FILE}000040120031`, sha256: '1be5e20bd4d6423ead3db166136534232cab00efa50111c5aaea8d6d4f13c8e7' },
    { name: '2022-7.xlsx', url: `${ESTAT_FILE}000040120032`, sha256: '21d47be937c34e49826d2561309d18768561582cdbfb1a16e0e618dd653002d7' },
    { name: '2022-8.xlsx', url: `${ESTAT_FILE}000040120033`, sha256: '9f5bb4ef66ea19aff2ab9748baf96c8f485dfe958b895e8df30e46c36574d20c' },
    { name: '2022-9.xlsx', url: `${ESTAT_FILE}000040120034`, sha256: 'f23f6c123e2b87b1728b2741831f87b8a02269c0ca10fc3d6f0c6fd2332da192' },
    { name: '2023-6.xlsx', url: `${ESTAT_FILE}000040228015`, sha256: 'af49e418b7b4e8799c38cf4c05fe26838c9942d40b6598c62141f16d8be936b3' },
    { name: '2023-7.xlsx', url: `${ESTAT_FILE}000040228016`, sha256: 'eab376871e8479b53cecac91ea190b913d9e2e05fa550ea2e0ba7675828c5e19' },
    { name: '2023-8.xlsx', url: `${ESTAT_FILE}000040228017`, sha256: '223ea3aed1fa4681f699f93167fb45a8909d9afa58d6946b43f1ac15b2df564b' },
    { name: '2023-9.xlsx', url: `${ESTAT_FILE}000040228018`, sha256: '6a68ffc8a79852bebc32e840b351873270d0ca757d81f43adf0dc23419d19d3a' },
    { name: '2024-6.xlsx', url: `${ESTAT_FILE}000040248434`, sha256: '5c28ca21f5b76b6caae517b46862a8e9ab878585db5d32a55a2436a70709b8e1' },
    { name: '2024-7.xlsx', url: `${ESTAT_FILE}000040248435`, sha256: 'e606f2cf691b420b334fad1cd21b08db2c218f2ee3fbccb73cf66cb057ad9dfc' },
    { name: '2024-8.xlsx', url: `${ESTAT_FILE}000040248436`, sha256: 'b79711b8fdbd1f632de9c1e845f2de9f7c646a3034c9fffecdb495a3e5d147d8' },
    { name: '2024-9.xlsx', url: `${ESTAT_FILE}000040248437`, sha256: '169f9ebeb78143242501d011523beaf06dbbcf5f8374ecc77a2d3fcf5cdb917c' },
    { name: '2025-6.xlsx', url: `${ESTAT_FILE}000040409512`, sha256: '713ad6cdc858ae46b196911525836b30e8db4fd9987a43641cd761131a24639a' },
    { name: '2025-7.xlsx', url: `${ESTAT_FILE}000040409513`, sha256: 'b2532b5cdbd4e06bc5af5bb5096724644a5b730283f863fa354ae11067157221' },
    { name: '2025-8.xlsx', url: `${ESTAT_FILE}000040409514`, sha256: 'fed82b76a04a197fa8b4aa730c5a4580b463e60756fc2ae6f6a8bd91f1a77c1b' },
    { name: '2025-9.xlsx', url: `${ESTAT_FILE}000040409515`, sha256: 'd4fe601250f0a6c687031fa667274c9e5847f35c60e03a21335f32b34a463fe5' },
  ],
  // 学校給食実施状況等調査。<年度>-fee = 給食費の第2表 (2021 年度までは保護者の負担額で、食材費相当額と定義が違うので使わない)、<年度>-junior = 公立中学校の生徒数の第6表
  schoolLunch: [
    { name: '2018-junior.xlsx', url: `${ESTAT_FILE}000031800121`, sha256: '652461a4fe965c2c176107cb61e615ce09fdbea1690b603347ddc19818340548' },
    { name: '2021-junior.xls', url: `${ESTAT_FILE}000040008795`, sha256: '20570030b35fe66ca9be8dab7206e973b147f7a6301bb30cb85631b701d28132' },
    { name: '2023-fee.xlsx', url: `${ESTAT_FILE}000040187227`, sha256: 'ed03b066eb84dc6847047ae743a8235952bce5f27d463e958ff6256f6e0b1084' },
    { name: '2023-junior.xlsx', url: `${ESTAT_FILE}000040187218`, sha256: '050dceb9ae50f5eef9ff90a5c5e1daa7f603bb1ec9fb450ae6337b0d9734c29a' },
    { name: '2025-fee.xlsx', url: `${ESTAT_FILE}000040482721`, sha256: '74db7083bf2c88131717f12fa1402014e2b2a49f62c6410fabacc543b68dc4ac' },
    { name: '2025-junior.xlsx', url: `${ESTAT_FILE}000040482712`, sha256: '3f29ba9d6386a4497d11d22e2541e42779f9392727b3da8c262fe46ae0cefd8a' },
  ],
  returnMigration: [{ name: 'return.xlsx', url: `${ESTAT_FILE}000040267794`, sha256: 'd1ccc158d7968446d4cd3e7a938ad95d3ad37705dd46a791aa2ba9c697b4410e' }],
  farmCensus: [
    { name: 'entities.xlsx', url: `${ESTAT_FILE}000040483737`, sha256: '58fef273769acae60c90727571abeb9498818634f2a85b4baee008452db44422' },
    { name: 'successors.xlsx', url: `${ESTAT_FILE}000040483790`, sha256: '95f4f045ffb76b36e8f861d688e55325ba455a32fce4460946c0fb4310bdc344' },
    { name: 'workers.xlsx', url: `${ESTAT_FILE}000040483794`, sha256: 'a7c91ac2a6ea97bc78dea2ec63ede5ae206ab8a26e20be3da996bd5f2c738e09' },
  ],
  careInsurance: [
    { name: 'insured.xlsx', url: `${ESTAT_FILE}000040309016`, sha256: 'f0460f169ffc5e2cbc0efdafeedd157ee2bbdbc28ed8ba18c881b23b040fde6c' },
    { name: 'certified.xlsx', url: `${ESTAT_FILE}000040309018`, sha256: 'c2050ac1e5c21cd0ffbf604c68c6c8624070da0aed8dd3cebb6392e250e94d85' },
  ],
  genericDrug: [{ name: 'share.xlsx', url: 'https://www.e-stat.go.jp/stat-search/file-download?fileKind=4&statInfId=000040535761', sha256: '975147031f95d7d9a50aedb0216e25ded7ae9caf319b021ef6d38a637ea96cdf' }],
  usForces: [{ name: 'area.csv', url: 'https://www.e-stat.go.jp/stat-search/file-download?fileKind=1&statInfId=000040430775', sha256: '2f43fffbf1699f069c1fd45e4a2d83e8c259d0d8bd0cedda65bf61149b1e5dca' }],
  pension: [
    { name: 'employees.xlsx', url: 'https://www.e-stat.go.jp/stat-search/file-download?fileKind=4&statInfId=000040530202', sha256: '54bd73a4d7898532d098bd38381e50916c1d51f7815750c171959da0b0fb3518' },
    { name: 'national.xlsx', url: 'https://www.e-stat.go.jp/stat-search/file-download?fileKind=4&statInfId=000040530208', sha256: '24f76c17f67d285893b68b9e7c3d4bf8fd6ad87e94441e765fc30a0bad6218e5' },
  ],
  workerCheckup: [{ name: 'result.xlsx', url: `${ESTAT_FILE}000040326429`, sha256: 'af637f72c99eb5b6ecfe9d2711853bf857ce79fac4e295868cb05d2d00a66da7' }],
  graduateJobs: [{ name: 'placement.xlsx', url: `${ESTAT_FILE}000040456727`, sha256: '993f890d3a201232dfe83b6e7dc773de18117295cc8bdd4e3e5dafe9f945e5c9' }],
  doctorless: [{ name: 'districts.xlsx', url: `${ESTAT_FILE}000040482528`, sha256: '1be4ada1be51f4893d34f51f83809771214fe0c06b6e7db4e2b8c391053fcf42' }],
  japaneseInstruction: [
    { name: 'foreign.xlsx', url: `${ESTAT_FILE}000040478842`, sha256: 'da7c0f8ff511de7d28585619c9b4ca619619f67013d04b3bb4218f9e3a5edc70' },
    { name: 'japanese.xlsx', url: `${ESTAT_FILE}000040478846`, sha256: '9d5cc0d8b555b2c6cf506b3a20d27ac0d43661bb3dc781eda745c54c6d8eb7e7' },
  ],
  shuraku: [
    { url: `${SHURAKU}IA0005_2025_2025_01.xlsx`, sha256: '6f032e4acd8c1417710b3d30d20c9ed9f438c0dc4f72793cf6524467f3cead39' },
    { url: `${SHURAKU}IA0005_2025_2025_02.xlsx`, sha256: '8794c46d052dc0b2919f17b66dab83d4239dfb02c8c4c2310a893f8a637900ad' },
    { snapshot: ['maff-shuraku-card', '2025'], match: /SA7012_2025_2025_00\.xlsx$/ },
  ],
  idwr: [
    { url: 'https://id-info.jihs.go.jp/surveillance/idwr/provisional/2025/52/2025-52-teiten-ruiseki.csv', sha256: '59ef4e3b52a22c412802336351066e31330e0d3288a98073d0fb4d01530c4a57' },
  ],
  /** 47 都道府県の財政状況資料集 (2024 年度)。一覧のファイル番号が県の順に並ぶ。政令市の 20 本は使わない */
  fsm: PREFECTURES.map((_, i) => ({ snapshot: ['soumu-financial-status-materials-fy2024', 'fy2024'], match: new RegExp(`/${fsmFileName(i)}$`) })),
  food: [{ snapshot: ['maff-prefecture-food-self-sufficiency', 'fy2024-provisional'], match: /zikyu_10-7\.xlsx$/ }],
  npa: [{ snapshot: ['npa-traffic-accident-opendata', '2025'], match: /honhyo_2025\.csv$/ }],
  ndb: [{ url: 'https://www.mhlw.go.jp/content/12400000/001711941.zip', sha256: '95efcf4dc8500954960547e78f195216297d2255aff7d89b401c2f321b0fff69' }],
  jma: [{ snapshot: ['jma-normals-1991-2020', '1991-2020'], match: /normal_surface\.zip$/ }],
  nier: PREFECTURES.flatMap((p) => ['p', 'm'].map((level) => ({
    snapshot: ['nier-gakuryoku-lifestyle', '2025'], match: new RegExp(`/${to2DigitPrefCode(p.prefCode)}${level}_25a\\.xlsx$`),
  }))),
};

/** 県庁所在地の気象台 (埼玉は熊谷、滋賀は彦根)。県の順。名前は原本の地点表と照合する */
export const STATIONS = [
  ['47412', '札幌'], ['47575', '青森'], ['47584', '盛岡'], ['47590', '仙台'], ['47582', '秋田'], ['47588', '山形'], ['47595', '福島'],
  ['47629', '水戸'], ['47615', '宇都宮'], ['47624', '前橋'], ['47626', '熊谷'], ['47682', '千葉'], ['47662', '東京'], ['47670', '横浜'],
  ['47604', '新潟'], ['47607', '富山'], ['47605', '金沢'], ['47616', '福井'], ['47638', '甲府'], ['47610', '長野'], ['47632', '岐阜'],
  ['47656', '静岡'], ['47636', '名古屋'], ['47651', '津'], ['47761', '彦根'], ['47759', '京都'], ['47772', '大阪'], ['47770', '神戸'],
  ['47780', '奈良'], ['47777', '和歌山'], ['47746', '鳥取'], ['47741', '松江'], ['47768', '岡山'], ['47765', '広島'], ['47784', '山口'],
  ['47895', '徳島'], ['47891', '高松'], ['47887', '松山'], ['47893', '高知'], ['47807', '福岡'], ['47813', '佐賀'], ['47817', '長崎'],
  ['47819', '熊本'], ['47815', '大分'], ['47830', '宮崎'], ['47827', '鹿児島'], ['47936', '那覇'],
];

const NIER_QUESTIONS = {
  bullying: 'いじめは、どんな理由があってもいけないことだと思いますか',
  consult: '困りごとや不安がある時に、先生や学校にいる大人にいつでも相談できますか',
};
const NDB_HISTORY = {
  'health-checkup-stroke-history-rate': { question: 4, titlePattern: /脳卒中/, answers: ['はい', 'いいえ'], numerator: ['はい'] },
  'health-checkup-heart-disease-history-rate': { question: 5, titlePattern: /心臓病/, answers: ['はい', 'いいえ'], numerator: ['はい'] },
  'health-checkup-kidney-disease-history-rate': { question: 6, titlePattern: /慢性腎臓病/, answers: ['はい', 'いいえ'], numerator: ['はい'] },
};

/** 後発医薬品の割合を読む月 (2025 年度の最後の月) */
const GENERIC_DRUG_MONTH = '202603';
/** 給食費の公表の平均は 2023 年度が 47 県の単純平均、2025 年度が学校数の加重平均。列の取り違えだけを見つける幅 */
const FEE_AVERAGE_TOLERANCE = 0.02;
const SCHOOL_LUNCH_FEE_YEARS = ['2023', '2025'];
/** 学校給食の調査がある年度 → 見出しの和暦 */
const SCHOOL_LUNCH_YEARS = { 2018: '平成30', 2021: '令和3', 2023: '令和5', 2025: '令和7' };
/** 基幹的農業従事者の年齢の表で、2025 年と 2020 年の「計」の列。65 歳以上の 5 階層は計の 11〜15 列右 */
const FARM_WORKER_COLUMNS = { 2025: 4, 2020: 52 };
const FARM_WORKER_65_PLUS_OFFSETS = [11, 12, 13, 14, 15];
const CENSUS_NATIONAL_ROWS = { entities: 10, successors: 11, workers: 10 };

const readBook = async (file) => {
  const workbook = new ExcelJS.Workbook();
  await workbook.xlsx.readFile(file);
  return workbook;
};

const byPrefecture = (year, values) => PREFECTURES.map((p, i) => ({ areaName: p.prefName, yearCode: year, value: values(p, i) }));
const only = (map, label) => (p) => {
  const value = map.get(to2DigitPrefCode(p.prefCode));
  assert.ok(value, `${label}: ${p.prefName} missing`);
  return value;
};

/** 日曜の診療時間を登録した施設数 (人口 10 万人当たり)。施設票の日曜フラグとの相関を独立の確認にする。 */
async function buildSunday({ srcDir, root, group, key }) {
  const [facilityZip, hoursZip] = resolveFiles(group, root).map((file) => path.join(srcDir, group, file.name));
  const counts = await countSundayRegistered({ facilityZip, hoursZip });
  assert.equal(counts.size, 47, `${key}: prefectures`);
  const denominatorBytes = fs.readFileSync(path.join(srcDir, 'denom', `${DENOMINATOR_KEY}.json`));
  const population = new Map(parseStatsValuesPayload(JSON.parse(String(denominatorBytes))).rows
    .filter((r) => r.yearCode === DENOMINATOR_YEAR).map((r) => [r.areaCode, r.value]));
  assert.equal(population.size, 47, `${key}: population ${DENOMINATOR_YEAR}`);
  const pref = PREFECTURES.map(only(counts, key));
  const rows = byPrefecture('2026', (p, i) => round((pref[i].registered / population.get(p.prefCode)) * 100000));
  const r = pearson(pref.map((c) => c.registered), pref.map((c) => c.flagOpen));
  assert.ok(r > 0.95, `${key}: correlation with the facility flag ${r.toFixed(3)}`);
  const sum = (field) => pref.reduce((s, c) => s + c[field], 0);
  return { series: { [key]: rows }, checks: {
    facilities: sum('facilities'), withAnyHours: sum('withHours'), registeredSunday: sum('registered'),
    facilityFlagOpenSunday: sum('flagOpen'), bothRegisteredAndFlag: sum('both'), correlationWithFlag: round(r),
    maxUnknownShare: round(Math.max(...pref.map((c) => 1 - c.withHours / c.facilities))), denominatorSha256: sha256(denominatorBytes),
  } };
}

/**
 * 学校保健統計の指標: 統計表番号・シートの見出し・列の見出し。年齢の前の「1」は見出しの節番号。
 * 裸眼視力の「計」は 1 列目が全体 (100%)、2 列目が 1.0 未満。標本が少ない県は公表されないので県の数を緩める
 */
const SCHOOL_HEALTH = {
  'child-obesity-rate-age-11': { table: 6, sheetTitle: /^1\.計\(1\)肥満傾向児/, columns: [/11歳$/] },
  'child-obesity-rate-age-14': { table: 6, sheetTitle: /^1\.計\(1\)肥満傾向児/, columns: [/14歳$/] },
  'child-underweight-rate-age-14': { table: 7, sheetTitle: /^1\.計\(1\)痩身傾向児/, columns: [/14歳$/] },
  'child-poor-eyesight-rate-age-11': { table: 8, sheetTitle: /^111歳\(1\)計$/, columns: [/^裸眼視力\/(1\.0未満\/)?計$/], occurrence: 1, minPrefectures: 43 },
  'child-dental-caries-rate-age-11': { table: 8, sheetTitle: /^111歳\(1\)計$/, columns: [/^歯・口腔\/むし歯\(う歯\)\/計$/] },
  'child-dental-caries-rate-age-14': { table: 8, sheetTitle: /^114歳\(1\)計$/, columns: [/^歯・口腔\/むし歯\(う歯\)\/計$/] },
  'child-decayed-teeth-count-age-12': { table: 8, sheetTitle: /^112歳\(1\)計$/, columns: [/^永久歯の1人当り平均むし歯\(う歯\)等数\/計(\(本\))?$/] },
  'child-asthma-rate-age-11': { table: 8, sheetTitle: /^111歳\(1\)計$/, columns: [/ぜん息$/] },
  'child-atopic-dermatitis-rate-age-11': { table: 8, sheetTitle: /^111歳\(1\)計$/, columns: [/アトピー性皮膚炎$/] },
  'school-counselor-regular-placement-rate-elementary': { table: 9, sheetTitle: /^2\.スクールカウンセラー/, columns: [/^小学校\/有\/定期配置\/週4時間以上/, /^小学校\/有\/定期配置\/週4時間未満/] },
  'school-counselor-regular-placement-rate-junior-high': { table: 9, sheetTitle: /^2\.スクールカウンセラー/, columns: [/^中学校\/有\/定期配置\/週4時間以上/, /^中学校\/有\/定期配置\/週4時間未満/] },
};

/** held: 公開を保留している指標 (計測不能の割合が県で違う・利用規約の矛盾)。--metric で名指ししたときだけ作る */
export const DATASETS = {
  'general-clinic-sunday-hours-registered-per-100k': { group: 'clinic', denominator: true },
  'dental-clinic-sunday-hours-registered-per-100k': { group: 'dental', denominator: true },
  'rural-settlement-hospital-transit-30min-share': { group: 'shuraku', held: true },
  'influenza-cumulative-reports-per-sentinel': { group: 'idwr', held: true },
  'prefecture-tangible-fixed-asset-depreciation-ratio': { group: 'fsm' },
  'food-self-sufficiency-rate-production': { group: 'food' },
  'night-traffic-accident-share': { group: 'npa' },
  'pedestrian-vehicle-traffic-accident-share': { group: 'npa' },
  'bicycle-involved-traffic-accident-share': { group: 'npa' },
  'health-checkup-stroke-history-rate': { group: 'ndb' },
  'health-checkup-heart-disease-history-rate': { group: 'ndb' },
  'health-checkup-kidney-disease-history-rate': { group: 'ndb' },
  'extremely-hot-days-normal': { group: 'jma' },
  'tropical-night-days-normal': { group: 'jma' },
  'elementary-school-pupils-bullying-disapproval-rate': { group: 'nier' },
  'junior-high-school-students-bullying-disapproval-rate': { group: 'nier' },
  'elementary-school-pupils-consult-adults-rate': { group: 'nier' },
  'junior-high-school-students-consult-adults-rate': { group: 'nier' },
  'rice-staple-food-planted-area': { group: 'rice' },
  'rice-crop-yield-index': { group: 'rice' },
  'long-term-care-certification-rate': { group: 'careInsurance' },
  'generic-drug-dispensing-share': { group: 'genericDrug' },
  'us-forces-exclusive-facility-area': { group: 'usForces' },
  'employees-pension-average-monthly-amount': { group: 'pension' },
  'national-pension-average-monthly-amount': { group: 'pension' },
  'worker-health-checkup-findings-rate': { group: 'workerCheckup' },
  'high-school-graduate-job-placement-rate': { group: 'graduateJobs' },
  'doctorless-district-count': { group: 'doctorless' },
  'students-requiring-japanese-instruction': { group: 'japaneseInstruction' },
  'school-lunch-monthly-fee-elementary': { group: 'schoolLunch' },
  'school-lunch-monthly-fee-junior-high': { group: 'schoolLunch' },
  'junior-high-full-school-lunch-rate': { group: 'schoolLunch' },
  'u-turn-rate-by-birth-prefecture': { group: 'returnMigration' },
  'agricultural-management-entity-count': { group: 'farmCensus' },
  'farm-successor-secured-rate': { group: 'farmCensus' },
  'core-farm-worker-aged-65-plus-rate': { group: 'farmCensus' },
  ...Object.fromEntries(Object.entries(SCHOOL_HEALTH).map(([key, { minPrefectures }]) => [key, { group: 'schoolHealth', minPrefectures }])),
};

/** 組ごとの組み立て。戻り値は { series: { 指標: 行 }, checks } */
const BUILDERS = {
  clinic: ({ srcDir, root }) => buildSunday({ srcDir, root, group: 'clinic', key: 'general-clinic-sunday-hours-registered-per-100k' }),
  dental: ({ srcDir, root }) => buildSunday({ srcDir, root, group: 'dental', key: 'dental-clinic-sunday-hours-registered-per-100k' }),

  async shuraku({ srcDir, root }) {
    const files = resolveFiles('shuraku', root);
    const file = (i) => path.join(srcDir, 'shuraku', files[i].name);
    const counts = await countShurakuHospitalAccess([file(0), file(1)]);
    const totals = await readShurakuPrefectureTotals(file(2));
    const pref = PREFECTURES.map(only(counts, 'shuraku'));
    PREFECTURES.forEach((p, i) => assert.equal(pref[i].total, totals.get(to2DigitPrefCode(p.prefCode)), `shuraku ${p.prefName}: settlements differ from SA7012`));
    const rows = byPrefecture('2025', (_, i) => round((pref[i].over30 / pref[i].total) * 100));
    const shares = pref.map((c) => c.unmeasurable / c.total);
    return { series: { 'rural-settlement-hospital-transit-30min-share': rows }, checks: {
      settlements: pref.reduce((s, c) => s + c.total, 0), matchedPrefectureTotals: 47,
      unmeasurable: pref.reduce((s, c) => s + c.unmeasurable, 0), unmeasurableShareRange: [round(Math.min(...shares)), round(Math.max(...shares))],
    } };
  },

  idwr({ srcDir }) {
    const data = parseIdwrInfluenza(fs.readFileSync(path.join(srcDir, 'idwr', path.basename(FILES.idwr[0].url))));
    assert.match(data.period, /^2025年52週/);
    const sum = data.rows.reduce((s, r) => s + r.count, 0);
    assert.equal(sum, data.total.count, 'IDWR: sum of prefectures differs from 総数');
    return { series: { 'influenza-cumulative-reports-per-sentinel': byPrefecture('2025', (_, i) => data.rows[i].perSentinel) },
      checks: { period: data.period, sumOfPrefectures: sum, publishedTotal: data.total.count, nationalPerSentinel: data.total.perSentinel } };
  },

  async fsm({ srcDir }) {
    const rows = [];
    for (const [i, p] of PREFECTURES.entries()) {
      const rates = await parseDepreciationRate(path.join(srcDir, 'fsm', fsmFileName(i)), p.prefName);
      for (const [year, value] of rates) rows.push({ areaName: p.prefName, yearCode: year, value });
    }
    assert.equal(rows.length, 47 * 5, 'depreciation: 47 prefectures x 5 years');
    return { series: { 'prefecture-tangible-fixed-asset-depreciation-ratio': rows }, checks: { files: 47, years: 5 } };
  },

  async food({ srcDir }) {
    const table = await parseFoodProductionRate(path.join(srcDir, 'food', 'zikyu_10-7.xlsx'));
    const rows = PREFECTURES.flatMap((p) => [...table.get(shortName(p.prefName))].map(([year, value]) => ({ areaName: p.prefName, yearCode: year, value })));
    return { series: { 'food-self-sufficiency-rate-production': rows }, checks: { rows: rows.length } };
  },

  npa({ srcDir, root }) {
    const recipes = JSON.parse(fs.readFileSync(path.join(root, datasetPath('open-data.fetch-recipes')), 'utf8')).recipes;
    const mapping = recipes.find((r) => r.datasetId === 'npa-traffic-accident-opendata').normalize.tables[0].areas[0].mapping.values;
    const counts = countTrafficShares(fs.readFileSync(path.join(srcDir, 'npa', 'honhyo_2025.csv')), mapping);
    const pref = PREFECTURES.map(only(counts, 'npa'));
    const share = (field) => byPrefecture('2025', (_, i) => round((pref[i][field] / pref[i].total) * 100));
    const sum = (field) => pref.reduce((s, c) => s + c[field], 0);
    return {
      series: {
        'night-traffic-accident-share': share('night'),
        'pedestrian-vehicle-traffic-accident-share': share('pedestrian'),
        'bicycle-involved-traffic-accident-share': share('bicycle'),
      },
      checks: { accidents: sum('total'), night: sum('night'), pedestrianVehicle: sum('pedestrian'), bicycleInvolved: sum('bicycle') },
    };
  },

  async ndb({ srcDir }) {
    const zip = await JSZip.loadAsync(fs.readFileSync(path.join(srcDir, 'ndb', '001711941.zip')));
    const series = {};
    const checks = {};
    for (const [key, spec] of Object.entries(NDB_HISTORY)) {
      const bytes = await zip.file(archiveMemberOf(spec.question))?.async('nodebuffer');
      assert.ok(bytes, `${key}: archive member missing`);
      const workbook = new ExcelJS.Workbook();
      await workbook.xlsx.load(bytes);
      const { rows, unknownGeography } = extractQuestion(workbook.getWorksheet('質問項目'), spec);
      series[key] = rows.map((r) => ({ areaName: r.areaName, yearCode: '2023', value: round(r.value) }));
      checks[key] = { memberSha256: sha256(bytes), numeratorOf47: rows.reduce((s, r) => s + r.numerator, 0),
        denominatorOf47: rows.reduce((s, r) => s + r.denominator, 0), unknownGeographyRespondents: unknownGeography.denominator };
    }
    return { series, checks };
  },

  async jma({ srcDir }) {
    const directory = await unzipper.Open.file(path.join(srcDir, 'jma', 'normal_surface.zip'));
    const read = async (name) => (await directory.files.find((f) => f.path === name).buffer());
    const index = new Map(new TextDecoder('shift_jis').decode(await read('normal_surface/surface_station_index.csv'))
      .split(/\r?\n/).map((line) => line.split(',')).map((row) => [row[0], String(row[1] ?? '').replace(/[\s　]/g, '')]));
    const elements = { 'extremely-hot-days-normal': '1300', 'tropical-night-days-normal': '1600' };
    const series = Object.fromEntries(Object.keys(elements).map((k) => [k, []]));
    for (const [i, [station, name]] of STATIONS.entries()) {
      assert.equal(index.get(station), name, `station ${station}`);
      const text = String(await read(`normal_surface/monthly/nml_sfc_m_${station}.csv`));
      for (const [key, element] of Object.entries(elements)) {
        series[key].push({ areaName: PREFECTURES[i].prefName, yearCode: '2020', value: parseNormalElement(text, element).annual });
      }
    }
    return { series, checks: { stations: STATIONS.length, monthsAddUpToAnnual: true } };
  },

  async nier({ srcDir }) {
    const series = {};
    const checks = {};
    for (const [level, prefix] of [['p', 'elementary-school-pupils'], ['m', 'junior-high-school-students']]) {
      const sheets = [];
      for (const p of PREFECTURES) {
        const workbook = new ExcelJS.Workbook();
        await workbook.xlsx.readFile(path.join(srcDir, 'nier', `${to2DigitPrefCode(p.prefCode)}${level}_25a.xlsx`));
        sheets.push(workbook.worksheets[0]);
      }
      for (const [topic, suffix] of [['bullying', 'bullying-disapproval-rate'], ['consult', 'consult-adults-rate']]) {
        const key = `${prefix}-${suffix}`;
        const values = sheets.map((sheet) => extractNierQuestion(sheet, NIER_QUESTIONS[topic]));
        const national = values[0].nationalRate;
        assert.ok(values.every((v) => v.nationalRate === national), `${key}: national rate differs between prefecture files`);
        const pooled = (values.reduce((s, v) => s + v.positive, 0) / values.reduce((s, v) => s + v.respondents, 0)) * 100;
        assert.ok(Math.abs(pooled - national) <= 0.15, `${key}: pooled ${pooled.toFixed(2)} vs national ${national}`);
        for (const [i, v] of values.entries()) {
          assert.ok(Math.abs((v.positive / v.respondents) * 100 - v.rate) <= 0.15, `${key} ${PREFECTURES[i].prefName}: counts and published rate differ`);
        }
        // 既存の質問紙の指標と同じく、人数の割合を小数第 1 位にする (公表の % を足すと丸めが二重になる)
        series[key] = byPrefecture('2025', (_, i) => round((values[i].positive / values[i].respondents) * 100, 1));
        checks[key] = { publishedNationalRate: national, pooledShareOf47: round(pooled, 2) };
      }
    }
    return { series, checks };
  },

  async schoolHealth({ srcDir }) {
    const books = new Map();
    const book = async (year, table) => {
      const name = `${year}-${table}.xlsx`;
      if (!books.has(name)) {
        const workbook = new ExcelJS.Workbook();
        await workbook.xlsx.readFile(path.join(srcDir, 'schoolHealth', name));
        books.set(name, workbook);
      }
      return books.get(name);
    };
    const series = {};
    const checks = {};
    for (const [key, spec] of Object.entries(SCHOOL_HEALTH)) {
      series[key] = [];
      checks[key] = {};
      for (const year of SCHOOL_HEALTH_YEARS) {
        const { national, prefectures } = readSchoolHealthTable(await book(year, spec.table), spec);
        const known = prefectures.filter((v) => v !== null);
        // 全国値は児童生徒数で重みを付けた平均なので、県の最小と最大の間に入る
        assert.ok(national > Math.min(...known) && national < Math.max(...known), `${key} ${year}: national ${national} is outside the prefecture range`);
        checks[key][year] = { national, unpublished: PREFECTURES.filter((_, i) => prefectures[i] === null).map((p) => p.prefName) };
        PREFECTURES.forEach((p, i) => { if (prefectures[i] !== null) series[key].push({ areaName: p.prefName, yearCode: String(year), value: prefectures[i] }); });
      }
    }
    return { series, checks };
  },

  async careInsurance({ srcDir }) {
    const read = async (name, spec) => readCareInsuranceColumn(await readBook(path.join(srcDir, 'careInsurance', name)), spec);
    const insured = await read('insured.xlsx', { title: /^第2表都道府県別第1号被保険者数/, column: '計' });
    const certified = await read('certified.xlsx', { title: /^第4-1-1表|^第4－1－1表/, group: /^\(再掲\)第1号被保険者$/, column: '合計' });
    const rate = (a, b) => round((a / b) * 100);
    return { series: { 'long-term-care-certification-rate': byPrefecture('2023', (_, i) => rate(certified.prefectures[i], insured.prefectures[i])) },
      checks: { insured: insured.national, certified: certified.national, nationalRate: rate(certified.national, insured.national) } };
  },

  async genericDrug({ srcDir }) {
    const shares = readGenericDrugShares(await readBook(path.join(srcDir, 'genericDrug', 'share.xlsx')), GENERIC_DRUG_MONTH);
    return { series: { 'generic-drug-dispensing-share': byPrefecture('2025', (_, i) => round(shares[i].value, 2)) },
      checks: { month: GENERIC_DRUG_MONTH, municipalities: shares.reduce((s, x) => s + x.cities, 0) } };
  },

  usForces({ srcDir }) {
    const { areas, total } = parseUsForcesArea(new TextDecoder('shift_jis').decode(fs.readFileSync(path.join(srcDir, 'usForces', 'area.csv'))));
    return { series: { 'us-forces-exclusive-facility-area': byPrefecture('2025', (_, i) => areas[i]) }, checks: { total, prefecturesWithFacilities: areas.filter((a) => a > 0).length } };
  },

  /** 年金額は年額 (千円)。人数と 12 で割って 1 人の月額 (円) にする。海外などの「その他」も全国の行に入る */
  async pension({ srcDir }) {
    const read = async (name, spec) => readPrefectureRows(await readBook(path.join(srcDir, 'pension', name)), { nameColumn: 1, total: '7月', extra: ['その他'], rounding: 1, ...spec });
    const employees = await read('employees.xlsx', { sheet: '4-1', columns: [6, 7, 8],
      headers: [[3, 6, '老齢年金'], [11, 6, '件数'], [11, 7, '年金額'], [11, 8, '(別掲)基礎年金額'], [15, 7, '千円'], [15, 8, '千円']] });
    const national = await read('national.xlsx', { sheet: '10-1', columns: [7, 8],
      headers: [[3, 7, '老齢年金・25年以上'], [4, 7, '全部支給・一部支給'], [5, 7, '件数'], [5, 8, '年金額'], [6, 8, '千円']] });
    const monthly = ([count, ...amounts]) => Math.round((amounts.reduce((a, b) => a + b, 0) * 1000) / count / 12);
    return { series: {
      'employees-pension-average-monthly-amount': byPrefecture('2026', (_, i) => monthly(employees.prefectures[i])),
      'national-pension-average-monthly-amount': byPrefecture('2026', (_, i) => monthly(national.prefectures[i])),
    }, checks: { employeesNational: monthly(employees.national), nationalNational: monthly(national.national) } };
  },

  async workerCheckup({ srcDir }) {
    const { prefectures, national } = readPrefectureRows(await readBook(path.join(srcDir, 'workerCheckup', 'result.xlsx')), {
      nameColumn: 2, totalColumn: 1, total: '合計', columns: [5, 6], headers: [[4, 5, '受診者数'], [4, 6, '所見のあった者'], [5, 6, '人数']] });
    const rate = ([examined, found]) => round((found / examined) * 100, 2);
    return { series: { 'worker-health-checkup-findings-rate': byPrefecture('2024', (_, i) => rate(prefectures[i])) },
      checks: { examined: national[0], nationalRate: rate(national) } };
  },

  async graduateJobs({ srcDir }) {
    const { prefectures, national } = readPrefectureRows(await readBook(path.join(srcDir, 'graduateJobs', 'placement.xlsx')), {
      nameColumn: 2, total: '計', columns: [6, 9], headers: [[3, 5, '就職希望者数'], [3, 8, '就職者数'], [6, 6, '計'], [6, 9, '計']] });
    const rate = ([seekers, placed]) => round((placed / seekers) * 100, 2);
    return { series: { 'high-school-graduate-job-placement-rate': byPrefecture('2025', (_, i) => rate(prefectures[i])) },
      checks: { seekers: national[0], nationalRate: rate(national) } };
  },

  async doctorless({ srcDir }) {
    const { prefectures, national } = readPrefectureRows(await readBook(path.join(srcDir, 'doctorless', 'districts.xlsx')), {
      nameColumn: 2, total: '全国計', columns: [15], headers: [[3, 3, '無医地区数'], [3, 16, '準無医地区数'], [4, 15, '合計']] });
    return { series: { 'doctorless-district-count': byPrefecture('2025', (_, i) => prefectures[i][0]) }, checks: { national: national[0] } };
  },

  async japaneseInstruction({ srcDir }) {
    const read = async (name) => readPrefectureRows(await readBook(path.join(srcDir, 'japaneseInstruction', name)), {
      nameColumn: 3, total: '合計', columns: [25], headers: [[6, 4, '令和7年度'], [7, 25, '合計']] });
    const [foreign, japanese] = [await read('foreign.xlsx'), await read('japanese.xlsx')];
    return { series: { 'students-requiring-japanese-instruction': byPrefecture('2025', (_, i) => foreign.prefectures[i][0] + japanese.prefectures[i][0]) },
      checks: { foreign: foreign.national[0], japanese: japanese.national[0] } };
  },

  async schoolLunch({ srcDir }) {
    const open = async (year, kind) => {
      const stem = path.join(srcDir, 'schoolLunch', `${year}-${kind}`);
      return sheetReader(fs.existsSync(`${stem}.xls`) ? readXls(fs.readFileSync(`${stem}.xls`))[0] : (await readBook(`${stem}.xlsx`)).worksheets[0]);
    };
    const series = { 'school-lunch-monthly-fee-elementary': [], 'school-lunch-monthly-fee-junior-high': [], 'junior-high-full-school-lunch-rate': [] };
    const checks = { averageFee: {}, nationalFullLunchRate: {} };
    for (const year of SCHOOL_LUNCH_FEE_YEARS) {
      const era = SCHOOL_LUNCH_YEARS[year];
      const fee = await open(year, 'fee');
      const fees = readPrefectureRun(fee, { nameColumn: 2, columns: [3, 5],
        headers: [[4, 8, `${era}年5月1日現在`], [5, 3, '小学校'], [5, 5, '中学校'], [7, 3, '平均月額'], [7, 5, '平均月額'], [8, 3, '(円)'], [8, 5, '(円)']] });
      assert.equal(fee(fees.after, 1), '平均', `${year}: 平均の行`);
      checks.averageFee[year] = [3, 5].map((c) => fees.number(fees.after, c));
      checks.averageFee[year].forEach((expected, i) => assert.ok(Math.abs(fees.rows.reduce((s, row) => s + row[i], 0) / PREFECTURE_COUNT - expected) / expected < FEE_AVERAGE_TOLERANCE, `${year}: 47 県の平均が公表の平均 ${expected} と違う`));
      series['school-lunch-monthly-fee-elementary'].push(...byPrefecture(year, (_, i) => fees.rows[i][0]));
      series['school-lunch-monthly-fee-junior-high'].push(...byPrefecture(year, (_, i) => fees.rows[i][1]));
    }
    for (const [year, era] of Object.entries(SCHOOL_LUNCH_YEARS)) {
      const junior = await open(year, 'junior');
      const pupils = readPrefectureRun(junior, { nameColumn: 2, columns: [3, 4, 5],
        headers: [[4, 11, `${era}年5月1日現在`], [5, 3, '総数'], [5, 4, '完全給食'], [6, 4, '生徒数'], [6, 5, '百分比']] });
      assert.equal(junior(pupils.after, 1), '計', `${year}: 計の行`);
      const national = [3, 4].map((c) => pupils.number(pupils.after, c));
      assertNationalSum(pupils.rows, national, `${year} 中学校の生徒数`);
      const rates = pupils.rows.map(([total, full, published], i) => {
        const rate = (full / total) * 100;
        assert.ok(Math.abs(rate - published) < 0.01, `${year} ${PREFECTURES[i].prefName}: 百分比 ${published} と違う`);
        return round(rate, 2);
      });
      series['junior-high-full-school-lunch-rate'].push(...byPrefecture(year, (_, i) => rates[i]));
      checks.nationalFullLunchRate[year] = round((national[1] / national[0]) * 100, 2);
    }
    return { series, checks };
  },

  /** 公表の割合 (再掲) が、同じ行の Uターン ÷ (Uターン + 非Uターン) と丸めの範囲で合うこと */
  async returnMigration({ srcDir }) {
    const sheet = (await readBook(path.join(srcDir, 'returnMigration', 'return.xlsx'))).getWorksheet('表79-1');
    const { rows } = readPrefectureRun(sheetReader(sheet), { nameColumn: 4, columns: [7, 8, 10],
      headers: [[2, 1, '表79-1'], [5, 7, '県外移動→Uターン'], [5, 8, '県外移動→非Uターン'], [5, 10, '(再掲)県外移動経験者に占めるUターン者の割合']] });
    rows.forEach(([returned, stayed, published], i) => assert.ok(Math.abs((returned / (returned + stayed)) * 100 - published) <= 0.2, `Uターン率 ${PREFECTURES[i].prefName}: ${published}`));
    return { series: { 'u-turn-rate-by-birth-prefecture': byPrefecture('2023', (_, i) => rows[i][2]) }, checks: { matchesComponents: rows.length } };
  },

  async farmCensus({ srcDir }) {
    const read = async (name, spec) => {
      const at = sheetReader((await readBook(path.join(srcDir, 'farmCensus', `${name}.xlsx`))).worksheets[0]);
      const run = readPrefectureRun(at, { nameColumn: 1, ...spec });
      assert.equal(at(CENSUS_NATIONAL_ROWS[name], 1), '全国', `${name}: 全国の行`);
      const national = spec.columns.map((c) => run.number(CENSUS_NATIONAL_ROWS[name], c));
      assertNationalSum(run.rows, national, name);
      return { rows: run.rows, national };
    };
    const entities = await read('entities', { columns: [4, 8], headers: [[2, 1, '1農業経営体数'], [3, 4, '令和7年'], [3, 8, '令和2年'], [5, 4, '計'], [5, 8, '計']] });
    const successors = await read('successors', { columns: [4, 5], headers: [[2, 1, '50後継者の確保状況別経営体数'], [3, 4, '令和7年'], [4, 4, '合計'], [5, 4, '計'], [5, 5, '後継者を確保している'], [6, 5, '小計']] });
    const rate = (part, total) => round((part / total) * 100, 2);
    const older = [];
    const checks = { entities: entities.national, successorRate: rate(successors.national[1], successors.national[0]) };
    for (const [year, first] of Object.entries(FARM_WORKER_COLUMNS)) {
      const columns = [first, ...FARM_WORKER_65_PLUS_OFFSETS.map((offset) => first + offset)];
      const workers = await read('workers', { columns, headers: [[3, first, year === '2025' ? '令和7年' : '令和2年'], [4, first, '男女計'], [5, first, '計'], [5, first + 11, '65~69'], [5, first + 15, '85歳以上']] });
      const share = ([total, ...ages]) => rate(ages.reduce((a, b) => a + b, 0), total);
      older.push(...byPrefecture(year, (_, i) => share(workers.rows[i])));
      checks[`aged65Plus${year}`] = share(workers.national);
    }
    return { series: {
      'agricultural-management-entity-count': [...byPrefecture('2025', (_, i) => entities.rows[i][0]), ...byPrefecture('2020', (_, i) => entities.rows[i][1])],
      'farm-successor-secured-rate': byPrefecture('2025', (_, i) => rate(successors.rows[i][1], successors.rows[i][0])),
      'core-farm-worker-aged-65-plus-rate': older,
    }, checks };
  },

  rice({ srcDir }) {
    const sources = new Map(RICE_MANIFEST.map(({ name, sha256: expected }) => {
      const buffer = fs.readFileSync(path.join(srcDir, 'rice', `${name}.xls`));
      assert.equal(sha256(buffer), expected, `${name}: SHA-256 mismatch`);
      return [name, parseRiceExtras(buffer, name)];
    }));
    const prefs = PREFECTURES.map((p) => sources.get(shortName(p.prefName)));
    const area = [];
    const index = [];
    let worstAreaDiff = 0;
    for (let year = 2008; year <= 2025; year++) {
      const y = String(year);
      const values = prefs.map((s, i) => {
        const v = s.get(y)?.staplePlantedArea;
        assert.ok(Number.isFinite(v), `${PREFECTURES[i].prefName} ${y}: staple area missing`);
        area.push({ areaName: PREFECTURES[i].prefName, yearCode: y, value: v });
        return v;
      });
      const national = sources.get('全国').get(y).staplePlantedArea;
      const diff = Math.abs(values.reduce((s, v) => s + v, 0) - national);
      assert.ok(diff <= values.reduce((s, v) => s + areaStep(v) / 2, 0) + 500, `${y}: staple area sum differs from national by ${diff}`);
      worstAreaDiff = Math.max(worstAreaDiff, diff);
    }
    // 作況単収指数は 2020 年産から生産者のふるい目幅が基準。2019 年産以前は 1.70mm 基準の別の系列なので入れない
    for (let year = 2020; year <= 2025; year++) {
      const y = String(year);
      prefs.forEach((s, i) => {
        const v = s.get(y);
        assert.ok(Number.isFinite(v?.yieldIndex) && v.averageYield > 0, `${PREFECTURES[i].prefName} ${y}: yield index missing`);
        assert.ok(Math.abs((v.producerYield / v.averageYield) * 100 - v.yieldIndex) <= 0.51, `${PREFECTURES[i].prefName} ${y}: index is not yield/average`);
        index.push({ areaName: PREFECTURES[i].prefName, yearCode: y, value: v.yieldIndex });
      });
    }
    return { series: { 'rice-staple-food-planted-area': area, 'rice-crop-yield-index': index },
      checks: { stapleAreaYears: 18, maxSumMinusNationalHa: worstAreaDiff, indexEqualsYieldOverAverage: 47 * 6 } };
  },
};

/** 指標定義を台帳のファイルから直接読む (registry は別の工程が作るので、足した直後の指標は載っていないことがある)。 */
export function loadMetricConfig(key, root = ROOT) {
  const module = requireTs(path.join(root, datasetDir('metrics.definitions'), `${key}.ts`), import.meta.url);
  const config = Object.values(module).find((value) => value?.key === key);
  assert.ok(config, `${key}: config not found`);
  return config;
}

export function resolveFiles(group, root = ROOT) {
  return FILES[group].map((file) => {
    if (!file.snapshot) return { url: file.url, sha256: file.sha256, name: file.name ?? path.basename(file.url) };
    const [datasetId, version] = file.snapshot;
    const snapshot = JSON.parse(fs.readFileSync(path.join(root, datasetDir('open-data.snapshots'), `${datasetId}.json`), 'utf8'));
    const hits = snapshot.versions.find((v) => v.version === version)?.files.filter((f) => file.match.test(f.url)) ?? [];
    assert.equal(hits.length, 1, `${datasetId}@${version}: ${file.match} matched ${hits.length} files`);
    return { url: hits[0].url, sha256: hits[0].sha256, name: path.basename(new URL(hits[0].url).pathname) };
  });
}

/** 組に要るファイルを <dir>/<組>/ に揃える。手元にあって sha256 が合うものは取り直さない。 */
export async function download(dir, groups, { root = ROOT, fetchFile = async (url) => {
  const response = await fetch(url, { signal: AbortSignal.timeout(300000) });
  assert.ok(response.ok, `HTTP ${response.status} ${url}`);
  return Buffer.from(await response.arrayBuffer());
} } = {}) {
  let count = 0;
  for (const group of groups) {
    const target = path.join(dir, group);
    fs.mkdirSync(target, { recursive: true });
    if (group === 'rice') {
      count += await downloadRice(target);
      continue;
    }
    for (const file of resolveFiles(group, root)) {
      const destination = path.join(target, file.name);
      if (!fs.existsSync(destination) || sha256(fs.readFileSync(destination)) !== file.sha256) {
        const buffer = await fetchFile(file.url);
        assert.equal(sha256(buffer), file.sha256, `${file.url}: SHA-256 mismatch (the published file changed)`);
        fs.writeFileSync(destination, buffer);
      }
      count += 1;
    }
  }
  if (groups.some((group) => Object.values(DATASETS).some((d) => d.group === group && d.denominator))) {
    fs.mkdirSync(path.join(dir, 'denom'), { recursive: true });
    fs.writeFileSync(path.join(dir, 'denom', `${DENOMINATOR_KEY}.json`), await fetchFile(`${R2_PUBLIC_ORIGIN}/${statsR2Key(DENOMINATOR_KEY, 'prefecture')}`));
  }
  return count;
}

/** 手元の原本を sha256 で照合する (ファイルが入れ替わっていたら何も作らない)。 */
export function assertSources(srcDir, groups, root = ROOT) {
  for (const group of groups.filter((g) => g !== 'rice')) {
    for (const file of resolveFiles(group, root)) {
      assert.equal(sha256(fs.readFileSync(path.join(srcDir, group, file.name))), file.sha256, `${group}/${file.name}: SHA-256 mismatch`);
    }
  }
}

/** 47 県そろわない年の県の数。反映前の検査 (verify-external-ingest) は、ここで宣言した年だけ 47 未満を認める。 */
export function shortPrefectureCounts(rows) {
  const byYear = Map.groupBy(rows, (row) => row.yearCode);
  return Object.fromEntries([...byYear].map(([year, list]) => [year, new Set(list.map((row) => row.areaName)).size])
    .filter(([, count]) => count < PREFECTURE_COUNT));
}

/** 指標定義と組み立てた行が合うこと (年の範囲・県の数・公開前の指標であること以外は問わない)。 */
export function assertRows(config, rows, minPrefectures = PREFECTURE_COUNT) {
  const years = [...new Set(rows.map((r) => r.yearCode))].sort();
  assert.equal(config.source.kind, 'external', `${config.key}: source`);
  assert.deepEqual([Number(years[0]), Number(years.at(-1))], [config.years.from, config.years.to], `${config.key}: years`);
  for (const year of years) {
    const count = new Set(rows.filter((r) => r.yearCode === year).map((r) => r.areaName)).size;
    assert.ok(count >= minPrefectures, `${config.key} ${year}: ${count} prefectures (expected ${minPrefectures === PREFECTURE_COUNT ? '47 prefectures' : `at least ${minPrefectures}`})`);
  }
  for (const r of rows) assert.ok(Number.isFinite(r.value) && r.value >= 0, `${config.key} ${r.areaName} ${r.yearCode}: value ${r.value}`);
}

export async function ingest({ metrics, srcDir, root = ROOT, writeLocal = false, stageDir, out, loadConfig = loadMetricConfig }) {
  for (const key of metrics) assert.ok(DATASETS[key], `unknown metric ${key}`);
  assert.ok(writeLocal || stageDir, 'pass --write-local or --stage-dir');
  const groups = [...new Set(metrics.map((key) => DATASETS[key].group))];
  assertSources(srcDir, groups, root);
  const built = [];
  const checks = {};
  for (const group of groups) {
    const result = await BUILDERS[group]({ srcDir, root });
    checks[group] = result.checks;
    for (const [key, rows] of Object.entries(result.series)) {
      if (!metrics.includes(key)) continue;
      const config = loadConfig(key, root);
      assertRows(config, rows, DATASETS[key].minPrefectures);
      built.push({ key, rows, config });
    }
  }
  // 全指標の検査が通ってから書く
  const outDir = stageDir ? path.resolve(stageDir) : path.join(root, '.local/r2/app/stats');
  const files = built.map(({ key, rows, config }) => {
    const { outPath } = writeStatsValues({ metricKey: key, unit: config.unit, rows, yearFormat: config.yearFormat, recipe: buildRecipe(config), outDir });
    const content = fs.readFileSync(outPath);
    parseStatsValuesPayload(JSON.parse(String(content)));
    const short = shortPrefectureCounts(rows);
    return { key: statsR2Key(key, 'prefecture'), sha256: sha256(content), path: outPath, rows: rows.length,
      ...(Object.keys(short).length > 0 && { prefectureCountsByYear: short }) };
  });
  const report = { status: 'PASS', generatedAt: new Date().toISOString(), localStaged: Boolean(writeLocal), metrics: built.length,
    rows: files.reduce((s, f) => s + f.rows, 0), checks, files };
  if (out) writeJson(path.resolve(root, out), report);
  return report;
}

export async function main(args = process.argv.slice(2)) {
  const { values: options } = parseArgs({ args, options: {
    metric: { type: 'string', multiple: true }, download: { type: 'string' }, 'src-dir': { type: 'string' },
    'write-local': { type: 'boolean', default: false }, 'stage-dir': { type: 'string' }, out: { type: 'string' },
  } });
  const metrics = options.metric ?? Object.keys(DATASETS).filter((key) => !DATASETS[key].held);
  for (const key of metrics) assert.ok(DATASETS[key], `unknown metric ${key}`);
  if (options.download) {
    const groups = [...new Set(metrics.map((key) => DATASETS[key].group))];
    console.log(JSON.stringify({ status: 'PASS', files: await download(path.resolve(options.download), groups) }));
    return undefined;
  }
  assert.ok(options['src-dir'], '--src-dir <dir> is required (get it with --download <dir>)');
  const report = await ingest({ metrics, srcDir: path.resolve(options['src-dir']), writeLocal: options['write-local'], stageDir: options['stage-dir'], out: options.out });
  console.log(JSON.stringify({ status: report.status, metrics: report.metrics, rows: report.rows }));
  return report;
}
if (process.argv[1] && import.meta.url === pathToFileURL(path.resolve(process.argv[1])).href) {
  main().catch((error) => { console.error(error); process.exitCode = 1; });
}
