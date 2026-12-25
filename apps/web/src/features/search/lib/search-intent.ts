import { tokenize } from "./tokenize";

/**
 * 検索語を「何を (topic)」「どこの (area)」「どの単位で (scope)」「いつの (year)」に分ける (SITE-SEARCH-PRECISION-01)。
 *
 * 都道府県ランキングはどれも 47 都道府県の値を持つのに、題と説明に県名は入っていない。県名を普通の語として
 * 照らすと、「熊本 犯罪」で県名が題にある食文化の記事が、犯罪の統計より上に出ていた。
 */
export type SearchWordKind = "topic" | "area" | "scope" | "year";

export interface SearchWord {
  kind: SearchWordKind;
  /** 同じ意味の言い方。先頭が読者の打った語 (書き方だけそろえたもの)、続きが統計での呼び名 */
  names: string[];
  /** names ごとのトークン (小文字) */
  alternatives: string[][];
  /** 統計の対象を絞る語 (「一人暮らし 家賃」の一人暮らし)。ほかに探している統計があるときは弱く効かせる */
  modifier?: boolean;
  /** area のとき、県か市区町村か */
  areaLevel?: "prefecture" | "municipality";
}

/** 検索語の地名から直接開けるページ */
export interface SearchArea {
  code: string;
  name: string;
  level: "prefecture" | "municipality";
  prefectureCode: string;
  prefectureName: string;
}

export interface SearchIntent {
  words: SearchWord[];
  areas: SearchArea[];
  /** 検索の条件に使わなかった年 (例: 1950年) */
  ignoredYear?: string;
}

/** 地名 1 語から地域を引く。無ければ空 */
export type AreaLookup = (word: string) => SearchArea[];

const SCOPE_WORD = /^(?:市区町村|市町村|自治体)別?$/;
/** 「製造品出荷額市区町村」のように空白なしで続けたもの。「全国市町村」は 1 語のまま */
const SCOPE_SUFFIX = /^(.{2,}?)の?((?:市区町村|市町村)別?)$/;
const YEAR_WORD = /^(?:19|20)\d{2}年度?$/;
const SCOPE_ALTERNATIVES = ["市区町村", "市町村"];

/** 書き方だけが違う語。索引の題に使っている書き方へそろえる */
const SPELLINGS: ReadonlyArray<readonly [RegExp, string]> = [
  [/空家/g, "空き家"],
  [/(?:ひとり|独り|1人)(?:暮らし|ぐらし)|一人ぐらし/g, "一人暮らし"],
  [/(?:工業|製造業|工業製品)出荷額/g, "製造品出荷額"],
];

/**
 * 統計での呼び名が違う語。左の語で探したときに右の語の統計も出す (逆向きには広げない)。
 * 意味が同じか、統計がその語を測る名前のときだけ足す
 */
const STATISTICAL_NAMES: Readonly<Record<string, readonly string[]>> = {
  人口: ["総人口"],
  空き家率: ["空き家比率"],
  犯罪: ["刑法犯認知件数", "刑法犯"],
  犯罪率: ["刑法犯認知件数", "刑法犯"],
  治安: ["刑法犯認知件数", "刑法犯", "犯罪"],
  一人暮らし: ["単独世帯", "単身"],
  単身: ["一人暮らし", "単独世帯"],
  持ち家率: ["持家率"],
  小学生数: ["小学校児童数"],
  中学生数: ["中学校生徒数"],
};

/** 誰の統計かを示す語 */
const MODIFIERS = new Set(["一人暮らし", "単身"]);

/** 重複を除いた小文字のトークン (MiniSearch の既定の processTerm と同じく小文字にそろえる) */
export function uniqueTokens(text: string): string[] {
  return [...new Set(tokenize(text).map((t) => t.toLowerCase()))];
}

function word(kind: SearchWordKind, names: string[], rest: Partial<SearchWord> = {}): SearchWord {
  return { kind, names, alternatives: names.map(uniqueTokens), ...rest };
}

function topicWord(text: string): SearchWord {
  return word("topic", [text, ...(STATISTICAL_NAMES[text] ?? [])], MODIFIERS.has(text) ? { modifier: true } : {});
}

export function parseSearchIntent(query: string, lookupArea: AreaLookup = () => []): SearchIntent {
  const normalized = SPELLINGS.reduce((text, [from, to]) => text.replace(from, to), query.normalize("NFKC"));
  const texts = normalized
    .split(/\s+/)
    .filter(Boolean)
    .flatMap((text) => {
      const joined = SCOPE_SUFFIX.exec(text);
      return joined && joined[1] !== "全国" ? [joined[1], joined[2]] : [text];
    });

  const areas: SearchArea[] = [];
  let ignoredYear: string | undefined;
  const words = texts.flatMap((text): SearchWord[] => {
    // 「市町村」だけの検索は、市町村数・市町村税などの題を探しているので語のまま扱う
    if (texts.length > 1 && SCOPE_WORD.test(text)) {
      return [word("scope", SCOPE_ALTERNATIVES)];
    }
    if (texts.length > 1 && YEAR_WORD.test(text)) {
      ignoredYear = text;
      return [word("year", [text])];
    }
    const found = lookupArea(text);
    if (found.length > 0) {
      areas.push(...found);
      // 県名は「熊本」でも「熊本県」でも同じ結果にする
      const names = found[0].level === "prefecture" ? [text.replace(/(?<=.{2})[都府県]$/, "")] : [text];
      return [word("area", names, { areaLevel: found[0].level })];
    }
    const topic = topicWord(text);
    return topic.alternatives[0].length > 0 ? [topic] : [];
  });

  return { words, areas, ignoredYear };
}
