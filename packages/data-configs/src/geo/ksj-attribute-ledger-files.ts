/**
 * 国土数値情報の属性の原典台帳 (data/geo/attributes/<dataId>.json) のファイル一覧。
 *
 * 台帳の読み込み口は 2 つ: 型を付けて役割で引く `@stats47/gis/mlit-ksj/attributes` と、単体 GIS ページの項目名を引く
 * `source-pages.ts`。gis は data-configs に依存する (逆はしない) ので、一覧はここに 1 つだけ置き、両方が読む。
 * 台帳のファイルを足したら、下の import と一覧に足す (足し漏れは packages/gis の `__tests__/attributes.test.ts` が止める)。
 * 型は gis の `KsjAttributeLedger`。ここは JSON を束ねるだけで、読み方を持たない。
 */
import L_A03 from '../../../../data/geo/attributes/A03.json';
import L_A09 from '../../../../data/geo/attributes/A09.json';
import L_A16 from '../../../../data/geo/attributes/A16.json';
import L_A17 from '../../../../data/geo/attributes/A17.json';
import L_A18 from '../../../../data/geo/attributes/A18.json';
import L_A19 from '../../../../data/geo/attributes/A19.json';
import L_A22 from '../../../../data/geo/attributes/A22.json';
import L_A23 from '../../../../data/geo/attributes/A23.json';
import L_A24 from '../../../../data/geo/attributes/A24.json';
import L_A25 from '../../../../data/geo/attributes/A25.json';
import L_A30a5 from '../../../../data/geo/attributes/A30a5.json';
import L_A31a from '../../../../data/geo/attributes/A31a.json';
import L_A38 from '../../../../data/geo/attributes/A38.json';
import L_A42 from '../../../../data/geo/attributes/A42.json';
import L_A43 from '../../../../data/geo/attributes/A43.json';
import L_A44 from '../../../../data/geo/attributes/A44.json';
import L_A45 from '../../../../data/geo/attributes/A45.json';
import L_A51 from '../../../../data/geo/attributes/A51.json';
import L_A52 from '../../../../data/geo/attributes/A52.json';
import L_A53 from '../../../../data/geo/attributes/A53.json';
import L_A54 from '../../../../data/geo/attributes/A54.json';
import L_A55 from '../../../../data/geo/attributes/A55.json';
import L_C09 from '../../../../data/geo/attributes/C09.json';
import L_C28 from '../../../../data/geo/attributes/C28.json';
import L_G04_a from '../../../../data/geo/attributes/G04-a.json';
import L_G04_c from '../../../../data/geo/attributes/G04-c.json';
import L_G04_d from '../../../../data/geo/attributes/G04-d.json';
import L_G08 from '../../../../data/geo/attributes/G08.json';
import L_L01 from '../../../../data/geo/attributes/L01.json';
import L_L02 from '../../../../data/geo/attributes/L02.json';
import L_L03_a from '../../../../data/geo/attributes/L03-a.json';
import L_L03_b from '../../../../data/geo/attributes/L03-b.json';
import L_L03_b_c from '../../../../data/geo/attributes/L03-b-c.json';
import L_L03_b_u from '../../../../data/geo/attributes/L03-b-u.json';
import L_N02 from '../../../../data/geo/attributes/N02.json';
import L_N03 from '../../../../data/geo/attributes/N03.json';
import L_N05 from '../../../../data/geo/attributes/N05.json';
import L_N06 from '../../../../data/geo/attributes/N06.json';
import L_N07 from '../../../../data/geo/attributes/N07.json';
import L_N08 from '../../../../data/geo/attributes/N08.json';
import L_P03 from '../../../../data/geo/attributes/P03.json';
import L_P04 from '../../../../data/geo/attributes/P04.json';
import L_P05 from '../../../../data/geo/attributes/P05.json';
import L_P11 from '../../../../data/geo/attributes/P11.json';
import L_P12 from '../../../../data/geo/attributes/P12.json';
import L_P29 from '../../../../data/geo/attributes/P29.json';
import L_P35 from '../../../../data/geo/attributes/P35.json';
import L_P36 from '../../../../data/geo/attributes/P36.json';
import L_S05_d from '../../../../data/geo/attributes/S05-d.json';
import L_S10a from '../../../../data/geo/attributes/S10a.json';
import L_S12 from '../../../../data/geo/attributes/S12.json';
import L_W01 from '../../../../data/geo/attributes/W01.json';
import L_W09 from '../../../../data/geo/attributes/W09.json';
import L_m250r6 from '../../../../data/geo/attributes/m250r6.json';
import L_m500r6 from '../../../../data/geo/attributes/m500r6.json';
import L_mesh1000r6 from '../../../../data/geo/attributes/mesh1000r6.json';

export const KSJ_ATTRIBUTE_LEDGER_FILES: readonly unknown[] = [
  L_A03,
  L_A09,
  L_A16,
  L_A17,
  L_A18,
  L_A19,
  L_A22,
  L_A23,
  L_A24,
  L_A25,
  L_A30a5,
  L_A31a,
  L_A38,
  L_A42,
  L_A43,
  L_A44,
  L_A45,
  L_A51,
  L_A52,
  L_A53,
  L_A54,
  L_A55,
  L_C09,
  L_C28,
  L_G04_a,
  L_G04_c,
  L_G04_d,
  L_G08,
  L_L01,
  L_L02,
  L_L03_a,
  L_L03_b,
  L_L03_b_c,
  L_L03_b_u,
  L_N02,
  L_N03,
  L_N05,
  L_N06,
  L_N07,
  L_N08,
  L_P03,
  L_P04,
  L_P05,
  L_P11,
  L_P12,
  L_P29,
  L_P35,
  L_P36,
  L_S05_d,
  L_S10a,
  L_S12,
  L_W01,
  L_W09,
  L_m250r6,
  L_m500r6,
  L_mesh1000r6,
];
