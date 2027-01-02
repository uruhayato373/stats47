/**
 * 単位セマンティクスの正典 (純関数)。
 *
 * ## なぜ要るか
 *
 * 単位の解釈がリポジトリ内 44 箇所に独立実装され、同じクラスの事故が繰り返し起きた
 * (2026-08-12 の棚卸しで確定):
 * - 書籍監査が「千円で持つ SSOT」と「円で書かれた本文」を桁を揃えず比較して誤検出
 * - 地図照合が「13,326千円」の「千」をスケール接頭辞と誤読し全県不一致
 * - 家賃を年額のまま月額から引いて 46/47 県の順位が動いた (2026-08-05)
 *
 * 各実装が自前のスケール表を持つため、片方を直しても他方に波及しない。ここを唯一の
 * 解釈器にする。`money-unit.ts` の金額族指数表を吸収し、全次元へ広げたもの。
 *
 * ## 設計の芯: 「解釈できない」を黙って 1 倍にしない
 *
 * 単位文字列は e-Stat 由来で自由度が高く (実測 134 種)、すべてを解釈することはできない。
 * **解釈できない単位は `dimension: null` を返し、換算を求められたら null を返す**。
 * 呼び出し側は「換算不能」を受けて比較をスキップする。ここで 1 倍にフォールバックすると、
 * 桁違いの値が「一致」と判定されて監査が意味を失う。
 *
 * ## 判定に載せないもの (誤検知を出すゲートは運用で無効化される)
 *
 * - 分母つき単位 (`人（人口10万対）` `人口千対`) は**独立した次元**として扱い、素の「人」と
 *   換算しない。分母が違うものは比べられない
 * - 指数・全国=100 のような無次元量は次元 `index` にまとめ、他と換算しない
 */

/** 10 の指数で表すスケール接頭辞。単位文字列の先頭に付く。 */
const SCALE_PREFIX: ReadonlyArray<readonly [string, number]> = [
  ["兆", 12],
  ["千億", 11],
  ["百億", 10],
  ["十億", 9],
  ["億", 8],
  ["千万", 7],
  ["百万", 6],
  ["十万", 5],
  ["万", 4],
  ["千", 3],
  ["百", 2],
  ["十", 1],
];

/** SI・慣用単位を同一次元の基底単位へ揃える倍率 (10 の指数)。 */
const SCALED_BASE_UNITS: ReadonlyArray<readonly [string, string, string, number]> = [
  // [表記, 次元, 基底単位, 10の指数]
  ["g", "mass", "g", 0],
  ["kg", "mass", "g", 3],
  ["t", "mass", "g", 6],
  ["トン", "mass", "g", 6],
  ["ml", "volume", "l", -3],
  ["l", "volume", "l", 0],
  ["L", "volume", "l", 0],
  ["kl", "volume", "l", 3],
  ["m3", "volume", "l", 3],
  ["mm", "length", "m", -3],
  ["cm", "length", "m", -2],
  ["m", "length", "m", 0],
  ["km", "length", "m", 3],
  ["m2", "area", "m2", 0],
  // アール。作物統計の花きの作付面積 (a)、園芸用施設の設置面積 (10a)
  ["a", "area", "m2", 2],
  ["10a", "area", "m2", 3],
  // 工業統計調査の用地・用水の面積
  ["100m2", "area", "m2", 2],
  ["ha", "area", "m2", 4],
  ["km2", "area", "m2", 6],
  // 社会・人口統計体系の総面積の単位「１００Ｋm2」(= 100km²)
  ["100Km2", "area", "m2", 8],
  ["kWh", "energy", "Wh", 3],
  ["MWh", "energy", "Wh", 6],
  // 熱量 (ジュール)。SSDS・都道府県別エネルギー消費統計の最終エネルギー消費量 (TJ)、1人当たり (GJ)、
  // 都市ガス販売量 (万MJ)。Wh とは 3,600 倍の関係で 10 の累乗にならないので、基底単位を分けて換算しない。
  ["MJ", "energy", "J", 6],
  ["GJ", "energy", "J", 9],
  ["TJ", "energy", "J", 12],
  // 再エネ特措法 A表の設備容量 (fit-fip-installed-capacity)。発電量 Wh と区別する。
  // https://www.fit-portal.go.jp/publicinfosummary （原表・取得日は metric の provenance）
  ["W", "power", "W", 0],
  ["kW", "power", "W", 3],
  ["MW", "power", "W", 6],
  // 環境省「部門別CO₂排出量の現況推計」の千t-CO₂。NFKC後は CO2。
  // https://policies.env.go.jp/policy/roadmap/local_keikaku/kuiki/suikei.html
  // 炭素質量 t-C・温室効果ガス CO2eq・一般の質量と同一視しない。
  ["t-CO2", "co2-mass", "g-CO2", 6],
];

/**
 * 換算可能な次元の基底単位。
 * ここに無い単位は「解釈できない」= 換算しない (数える対象としては扱える)。
 */
const BASE_UNITS: ReadonlyArray<readonly [string, string]> = [
  // [基底単位の表記, 次元名]
  ["円", "currency"],
  ["人", "people"],
  ["世帯", "household"],
  ["件", "count"],
  ["戸", "dwelling"],
  ["台", "count"],
  ["店", "count"],
  ["校", "count"],
  ["館", "count"],
  ["室", "count"],
  ["床", "count"],
  ["個", "count"],
  ["枚", "count"],
  ["本", "count"],
  ["隻", "count"],
  ["港", "count"],
  ["所", "count"],
  ["か所", "count"],
  ["箇所", "count"],
  ["施設", "count"],
  ["事業所", "count"],
  ["企業等", "count"],
  ["組", "count"],
  ["回", "count"],
  ["着", "count"],
  ["足", "count"],
  ["畳", "count"],
  // 実測 (metric config 2,295 件の走査) で出た個数系。推測で足さず出たものだけ収載する
  ["社", "count"],
  ["園", "count"],
  ["局", "count"],
  ["棟", "count"],
  ["冊", "count"],
  ["頭", "count"],
  ["胎", "count"],
  ["学級", "count"],
  ["加入", "count"],
  ["延数", "count"],
  ["人泊", "count"],
  // 2026-09-11 config と各 source/provenance の計数対象を確認した語彙。
  // 土砂災害指定区域、SSDS契約・事業者、農林業/港湾/運輸、行政DX・橋梁等。
  // 件へまとめず baseUnit に各表記を残す（例: 橋 ≠ 基、経営体 ≠ 事業体）。
  ["区域", "count"],
  ["契約", "count"],
  ["業者", "count"],
  ["住宅", "dwelling"],
  ["団", "count"],
  ["署", "count"],
  ["組織", "count"],
  ["経営体", "count"],
  ["羽", "count"],
  ["通", "count"],
  ["市町村", "count"],
  ["市区", "count"],
  ["町村", "count"],
  ["例", "count"],
  ["両", "count"],
  ["軒", "count"],
  ["手続", "count"],
  ["駅", "count"],
  ["地点", "count"],
  ["橋", "count"],
  ["工場", "count"],
  ["事業体", "count"],
  ["丁", "count"],
  ["者", "count"],
  ["基", "count"],
  ["束", "count"],
  // 2026-12-31 e-Stat の古い表の展開で出た計数の単位。原表の表記のまま、互いに換算しない
  // (農林業センサス・集落営農実態調査・漁業センサス・水産業協同組合統計・花き生産出荷統計・法人土地・建物基本調査・水質汚濁物質排出量総合調査)
  ["集落", "count"],
  ["農業集落", "count"],
  ["集落営農", "count"],
  ["組合", "count"],
  ["法人", "count"],
  ["団体", "count"],
  ["委員会", "count"],
  ["自治体", "count"],
  ["事業場", "count"],
  ["店舗", "count"],
  ["地区", "count"],
  ["尾", "count"],
  ["鉢", "count"],
  // 2027-01-01 災害統計・水害統計の被害を受けた通信の回線、かきの種苗を数える連
  ["回線", "count"],
  ["連", "count"],
  ["球", "count"],
  ["席", "count"],
  ["スクリーン", "count"],
  ["島", "count"],
  ["市区町村", "count"],
  // 戸籍統計・水害統計・社会福祉行政報告例 (老人クラブ)・内水面漁業 (養殖池の面数、わかさぎの卵の粒数) など、1 指標ずつで使う計数
  ["戸籍", "count"],
  ["河川", "count"],
  ["クラブ", "count"],
  ["機関", "count"],
  ["地点群", "count"],
  ["面", "count"],
  ["粒", "count"],
  // 2027-01-02 e-Stat の表計算ファイルの展開 (特定サービス産業実態調査の講座・教室・ホール・打席・ゲーム、蚕種の箱)
  ["講座", "count"],
  ["教室", "count"],
  ["ホール", "count"],
  ["打席", "count"],
  ["ゲーム", "count"],
  ["箱", "count"],
  // 水稲の1㎡当たりの株の数 (作物統計調査の標本筆調査)
  ["株", "count"],
  // 学校教員統計調査の週の授業時数。授業 1 コマを 1 と数え、60 分の「時間」とは換算しない
  ["単位時間", "teaching-hours"],
  // 働いた人と日数の積。人とも日とも換算しない
  ["人日", "person-days"],
  // 出た船の数と日数の積 (遊漁採捕量調査)
  ["隻・日", "vessel-days"],
  // 標準状態 (0 度・1 気圧) に直した気体の体積 (大気汚染物質排出量総合調査)。ふつうの m3 とは換算しない
  ["m3N", "normal-volume"],
  // 港湾統計のコンテナ個数 (20 フィート換算)
  ["TEU", "container"],
  // 港湾統計の入港船舶総トン数 (port-ships-tonnage)。総トン数は船の閉囲場所の容積から算定する
  // 「船舶の大きさを表すための指標」で、重さのトンではない (船舶のトン数の測度に関する法律 第4条・第5条。
  // https://laws.e-gov.go.jp/law/355AC0000000040 2026-11-13 に条文を確認)。質量とは換算しない。
  ["総トン", "gross-tonnage"],
  // 体格指数 BMI の単位。体重 ÷ 身長² の量なので質量・面積とは換算しない。
  // 国民健康・栄養調査の年齢調整BMI (bmi-male-20to69-age-adjusted / bmi-female-40to69-age-adjusted)。NFKC後は kg/m2。
  ["kg/m2", "body-mass-index"],
  ["g", "mass"],
  ["kg", "mass"],
  ["t", "mass"],
  ["トン", "mass"],
  ["ml", "volume"],
  ["l", "volume"],
  ["km", "length"],
  ["m", "length"],
  ["cm", "length"],
  ["mm", "length"],
  ["ha", "area"],
  // 面積・体積の記号表記 (NFKC 後の形。「ｍ2」→「m2」)
  ["m2", "area"],
  ["km2", "area"],
  ["m3", "volume"],
  ["kl", "volume"],
  ["Mwh", "energy"],
  ["kwh", "energy"],
  ["時間", "duration"],
  ["分", "duration"],
  ["日", "duration"],
  ["年", "duration"],
  ["か月", "duration"],
  ["歳", "age"],
  // NFKC は「℃」を「°C」(2 文字) に分解する。正規化後の形で持つ
  // (元の 1 文字で書くとカタログ側が一致しない。2026-08-12 にテストで検出)
  ["°C", "temperature"],
];

/** 割合を表す単位 (相互に換算しない — ‰ と ％ は 10 倍違うが混同事故を避け別次元にする)。 */
const RATIO_UNITS: ReadonlyArray<readonly [string, string]> = [
  ["％", "percent"],
  ["%", "percent"],
  ["‰", "permille"],
  // 求人倍率・特化係数。％ とは 100 倍違うので別の次元にする
  ["倍", "times"],
];

/** 無次元の指数。`（全国=100）`「指数」など。他と換算しない。 */
const INDEX_PATTERNS: readonly RegExp[] = [  /^比率$/,
/^指数$/, /^（.*=\s*\d+）$/, /^\(.*=\s*\d+\)$/];

/**
 * 「量/量」の形 (人/日・m3/日・kg/日・円/m2)。日・分あたりと面積 (m²) あたりだけを読む (分は温泉の湧出量 L/分。時は砕石の設備能力 t/時)
 * (2026-11-30 オーナー判断 UNIT-VOCAB-LARGE-UNPARSED-01)。kg は農畜産物の取引単価 (円/kg)。分母つきなので素の単位とは換算しない。
 */
const PER_QUANTITY_PATTERN = /^([^/]+)\/(日|分|時|m2|kg)$/;

/** 分母つき (人口10万対 など)。素の単位と換算してはならない。 */
const DENOMINATOR_PATTERN = /(人口|児童|出生|生徒|婚姻)?\s{0,8}(十万|百万|(?:\d{1,9})?万|(?:\d{1,9})?千)\s{0,8}(対|あたり|当たり)/;

export interface UnitDenominator {
  /** 分母の母集団 (「量/量」の形では「日」「m2」)。同じ量でも母集団が違えば換算しない。 */
  readonly population: string;
  /** 例: 人口10万対 → 100000。 */
  readonly quantity: number;
}

export interface UnitSemantics {
  /** 入力を正規化した文字列 (NFKC + trim)。 */
  readonly normalized: string;
  /**
   * 次元名。`null` は **解釈できない** ことを表す。
   * 換算を求められたら null を返し、呼び出し側に比較を諦めさせる。
   */
  readonly dimension: string | null;
  /** 基底単位に対する 10 の指数 (千円なら 3)。解釈できない場合は 0。 */
  readonly scaleExponent: number;
  /** 換算先を共有できる基底単位。件と校のような異なる計数単位は別値。 */
  readonly baseUnit: string | null;
  /** 分母つき単位 (人口10万対 等) かどうか。素の単位と換算しない。 */
  readonly hasDenominator: boolean;
  /** 分母の母集団と量。分母なしは null。 */
  readonly denominator: UnitDenominator | null;
}

/** 全半角ゆれを畳む (ｈａ → ha、ｍ2 → m2)。 */
function normalize(raw: string): string {
  return String(raw).normalize("NFKC").trim();
}

/**
 * 単位文字列を解釈する。**解釈できなければ dimension を null にする**。
 *
 * 例:
 *   "千円"           → { dimension:"currency", scaleExponent:3 }
 *   "人（人口10万対）" → { dimension:"people", hasDenominator:true }  ※素の「人」と換算しない
 *   "学級･講座"       → { dimension:null }  ※解釈しない
 */
export function parseUnit(raw: string | null | undefined): UnitSemantics {
  const normalized = raw == null ? "" : normalize(raw);
  const empty: UnitSemantics = {
    normalized,
    dimension: null,
    scaleExponent: 0,
    baseUnit: null,
    hasDenominator: false,
    denominator: null,
  };
  if (normalized === "") return empty;

  // 家計調査の「1g」等は単位1個の表記。10g・100gや未知単位を倍率1とみなさない。
  if (/^1[^\d\s.]/.test(normalized)) {
    const single = parseUnit(normalized.slice(1));
    if (single.dimension !== null) return { ...single, normalized };
  }

  // e-Stat の一部の表は百万円を「100万円」と書く (6次産業化総合調査 0004038816)。同じ大きさの単位として読む。
  if (normalized === "100万円") return { ...parseUnit("百万円"), normalized };
  // 賃金構造基本統計調査の労働者数は「10人」単位 (社会・人口統計体系 F341204 など)。人の 10 倍として読む。
  if (normalized === "10人") return { ...parseUnit("人"), normalized, scaleExponent: 1 };

  const denominator = parseDenominator(normalized);
  const hasDenominator = denominator !== null;

  for (const [pattern] of INDEX_PATTERNS.entries()) void pattern;
  if (INDEX_PATTERNS.some((re) => re.test(normalized))) {
    return {
      normalized,
      dimension: "index",
      scaleExponent: 0,
      baseUnit: "index",
      hasDenominator: false,
      denominator: null,
    };
  }

  for (const [token, dim] of RATIO_UNITS) {
    if (normalized === token) {
      return {
        normalized,
        dimension: dim,
        scaleExponent: 0,
        baseUnit: dim,
        hasDenominator: false,
        denominator: null,
      };
    }
  }

  // 分母つきは括弧を落とした本体で次元を見る (「人（人口10万対）」→ 人)
  const body = hasDenominator ? normalized.replace(/[（(][^（()）]*[）)]/g, "").trim() : normalized;
  const target = body === "" ? normalized : body;

  // スケール接頭辞 + 基底単位 (長い接頭辞から試す)
  for (const [prefix, exp] of SCALE_PREFIX) {
    if (!target.startsWith(prefix)) continue;
    const rest = target.slice(prefix.length);
    const matched = matchBaseUnit(rest);
    if (matched) {
      return {
        normalized,
        dimension: matched.dimension,
        scaleExponent: exp + matched.scaleExponent,
        baseUnit: matched.baseUnit,
        hasDenominator,
        denominator,
      };
    }
  }

  const matched = matchBaseUnit(target);
  if (matched) {
    return {
      normalized,
      dimension: matched.dimension,
      scaleExponent: matched.scaleExponent,
      baseUnit: matched.baseUnit,
      hasDenominator,
      denominator,
    };
  }

  // 「量/量」。単位そのものが表にある「kg/m2」(BMI) は上で先に読まれる
  const per = hasDenominator ? null : target.match(PER_QUANTITY_PATTERN);
  if (per) {
    const numerator = parseUnit(per[1]);
    if (numerator.dimension !== null && !numerator.hasDenominator) {
      return { ...numerator, normalized, hasDenominator: true, denominator: { population: per[2], quantity: 1 } };
    }
  }

  // 「人口千対」のように基底単位を持たない分母表現
  if (hasDenominator) {
    return {
      normalized,
      dimension: "rate-per",
      scaleExponent: 0,
      baseUnit: "rate",
      hasDenominator: true,
      denominator,
    };
  }

  return empty;
}

function matchBaseUnit(s: string): Pick<UnitSemantics, "dimension" | "baseUnit" | "scaleExponent"> | null {
  const t = s.trim();
  if (t === "") return null;
  for (const [token, dimension, baseUnit, scaleExponent] of SCALED_BASE_UNITS) {
    // 電力は mW と MW が別倍率。CO2 の物質表記も大小文字を勝手に畳まない。
    // ジュールも mJ (ミリ) と MJ (メガ) が別倍率なので畳まない (Wh は e-Stat に Mwh・kwh の表記があるので畳む)。
    const matches = dimension === "power" || dimension === "co2-mass" || baseUnit === "J"
      ? token === t
      : token.toLowerCase() === t.toLowerCase();
    if (matches) {
      return { dimension, baseUnit, scaleExponent };
    }
  }
  for (const [token, dim] of BASE_UNITS) {
    if (t === token) return { dimension: dim, baseUnit: token, scaleExponent: 0 };
  }
  // 大文字小文字ゆれ (KG / Ha)
  const lower = t.toLowerCase();
  for (const [token, dim] of BASE_UNITS) {
    if (token.toLowerCase() === lower) return { dimension: dim, baseUnit: token, scaleExponent: 0 };
  }
  return null;
}

function parseDenominator(normalized: string): UnitDenominator | null {
  const matched = normalized.match(DENOMINATOR_PATTERN);
  if (!matched) return null;
  const token = matched[2];
  let quantity = 0;
  if (token === "十万") quantity = 100_000;
  else if (token === "百万") quantity = 1_000_000;
  else if (token.endsWith("万")) quantity = Number(token.slice(0, -1) || "1") * 10_000;
  else quantity = Number(token.slice(0, -1) || "1") * 1_000;
  return { population: matched[1] ?? "unspecified", quantity };
}

/**
 * `from` 単位の値を `to` 単位で表すための倍率。**換算できなければ null**。
 *
 * ★null を 1 にフォールバックしてはならない。桁違いの値が「一致」になり監査が壊れる
 * (2026-08-12 に書籍監査で実際に起きた)。
 */
export function conversionFactor(from: string | null | undefined, to: string | null | undefined): number | null {
  const a = parseUnit(from);
  const b = parseUnit(to);
  if (a.dimension === null || b.dimension === null) return null;
  if (a.dimension !== b.dimension) return null;
  if (a.baseUnit !== b.baseUnit) return null;
  // 分母の有無が違うものは比べられない (「人」と「人口10万対の人」)
  if (a.hasDenominator !== b.hasDenominator) return null;
  if (a.denominator?.population !== b.denominator?.population || a.denominator?.quantity !== b.denominator?.quantity) return null;
  return 10 ** (a.scaleExponent - b.scaleExponent);
}

/** 同じ次元か (換算可能か)。解釈できない側があれば false。 */
export function sameDimension(a: string | null | undefined, b: string | null | undefined): boolean {
  return conversionFactor(a, b) !== null;
}

/**
 * 日本語のスケール接頭辞 1 語を倍率にする。「千」→ 1000。接頭辞でなければ null。
 *
 * 本文中の「468万人」のような**表示文字列**の解釈に使う (単位文字列ではなく数値の直後に付く語)。
 * ★呼び出し側は「その接頭辞が単位の一部かどうか」を必ず判定すること
 *   (`unit="千円"` に対する「13,326千円」の千は単位の一部で倍率 1。
 *    `unit="人"` に対する「468万人」の万はスケールで倍率 1e4)。
 *   判定は `isScalePrefixPartOfUnit` を使う。
 */
export function scalePrefixMultiplier(prefix: string | null | undefined): number | null {
  if (typeof prefix !== "string" || prefix === "") return null;
  const normalized = normalize(prefix);
  for (const [token, exp] of SCALE_PREFIX) {
    if (token === normalized) return 10 ** exp;
  }
  // 京は metric config の実測に無いが、本文表記としてはありうる
  if (normalized === "京") return 1e16;
  return null;
}

/**
 * 表示文字列の接頭辞が「単位そのものの一部」かを判定する。
 *
 * ★これを誤ると桁が 1000 倍ずれる。2026-08-12 に地図照合で
 *   `unit="千円"` の「13,326千円」を ×1000 して全県不一致にした実例がある。
 */
export function isScalePrefixPartOfUnit(prefix: string | null | undefined, ssotUnit: string | null | undefined): boolean {
  if (typeof prefix !== "string" || prefix === "") return false;
  const unit = ssotUnit == null ? "" : normalize(ssotUnit);
  return unit.startsWith(normalize(prefix));
}

/**
 * 単位文字列に埋め込まれた倍率 (「百万円」→ 1e6)。解釈できなければ null。
 * `parseUnit` の scaleExponent を倍率で欲しい呼び出し側のための薄い入口。
 */
export function unitScaleMultiplier(unit: string | null | undefined): number | null {
  const parsed = parseUnit(unit);
  if (parsed.dimension === null) return null;
  return 10 ** parsed.scaleExponent;
}

/** 実測で確認した語彙 (metric config 2,295 件の走査結果)。カバレッジ計測に使う。 */
export const KNOWN_UNIT_SAMPLES: readonly string[] = ["円", "千円", "万円", "百万円", "億円", "兆円", "％", "%", "‰", "人", "千人", "万人", "人（人口10万対）", "人口千対", "人口10万対", "世帯", "件", "戸", "台", "店", "校", "館", "所", "か所", "箇所", "施設", "事業所", "企業等", "g", "kg", "t", "トン", "ml", "l", "kl", "m3", "mm", "cm", "m", "km", "m2", "ha", "km2", "kWh", "MWh", "時間", "分", "日", "年", "歳", "℃", "指数", "（全国=100）"];
