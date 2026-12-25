/** 削除跡の目印 (本文に現れない制御文字)。最後に周囲の改行ごと畳む */
const SENTINEL = "\uE000";

function escapeRe(s) {
  return s.replace(/[.*+?^${}()|[\]\\/-]/g, "\\$&");
}
/** 相対・絶対 (https://stats47.jp/...) の両方にマッチする href パターン */
function hrefPattern(href) {
  return `(?:https?://(?:www\\.)?stats47\\.jp)?${escapeRe(href)}/?`;
}

/**
 * 置換表 ({"/旧パス": {to: "/新パス" | null}}) に従って 1 記事の内部リンクを直す。文章は変えない。
 * 呼び元は .claude/scripts/blog/fix-broken-internal-links.mjs (変換の種類の説明もそこにある)。
 * @param {string} content
 * @param {Record<string, {to: string | null}>} remap
 * @returns {{content: string, changes: {href: string, to: string | null, kind: string}[]}}
 */
export function applyLinkRemap(content, remap) {
  let out = content;
  const changes = [];

  for (const href of Object.keys(remap).filter((key) => !key.startsWith("_"))) {
    const to = remap[href].to;
    const hp = to ? hrefPattern(href) : `${hrefPattern(href)}(?:[?#][^)"\\s]*)?`;

    // ① source-link カード (削除時は前後の改行を触らず番兵を置き、最後に局所的に詰める)
    const cardRe = new RegExp(`[ \\t]*<source-link\\s+href="${hp}"[^>]*>[\\s\\S]*?</source-link>[ \\t]*`, "g");
    out = out.replace(cardRe, (m) => {
      if (to) {
        changes.push({ href, to, kind: "card-remap" });
        return m.replace(new RegExp(`href="${hp}"`), `href="${to}"`);
      }
      changes.push({ href, to: null, kind: "card-remove" });
      return SENTINEL;
    });

    // 行がリンク 1 つだけなら、文字だけ残しても「…を確認」と案内して行き先が無い文になるので行ごと消す
    if (!to) {
      out = out.replace(new RegExp(`^[ \\t]*\\[[^\\]]*\\]\\(${hp}\\)[ \\t]*$`, "gm"), () => {
        changes.push({ href, to: null, kind: "line-remove" });
        return SENTINEL;
      });
    }

    // ② markdown リンク
    const mdRe = new RegExp(`\\[([^\\]]*)\\]\\(${hp}\\)`, "g");
    out = out.replace(mdRe, (m, text) => {
      if (to) {
        changes.push({ href, to, kind: "link-remap" });
        return `[${text}](${to})`;
      }
      changes.push({ href, to: null, kind: "link-unlink" });
      return text;
    });
  }

  if (changes.some((c) => c.kind === "link-unlink")) {
    // unlink で「あわせて見る:」行のリンクが全て消えた場合、案内文だけが残ると意味を成さないので行ごと削除。
    // 1 本でもリンクが残っていれば、生き残ったセグメントだけを " / " で繋ぎ直す。
    out = out.replace(/^あわせて見る:[^\n]*$/gm, (line) => {
      const kept = line
        .replace(/^あわせて見る:\s*/, "")
        .split(" / ")
        .map((seg) => seg.trim())
        .filter((seg) => /\[[^\]]*\]\(\//.test(seg));
      return kept.length ? `あわせて見る: ${kept.join(" / ")}` : SENTINEL;
    });
  }

  // 削除跡 (番兵) の周囲だけを詰める。元から 3 連改行のある記事があるので全体置換はしない。
  if (out.includes(SENTINEL)) {
    out = out
      .replace(new RegExp(`\\n{2,}${SENTINEL}\\n{2,}`, "g"), "\n\n") // 段落として独立していた → 空行 1 つ
      .replace(new RegExp(`\\n${SENTINEL}\\n`, "g"), "\n") // 行として存在していた → 行ごと消す
      .replace(new RegExp(`^${SENTINEL}\\n?|\\n?${SENTINEL}$`, "g"), "") // 先頭・末尾
      .replace(new RegExp(SENTINEL, "g"), "");
  }
  return { content: out, changes };
}

/** 記事を名指しした文の差し替え。差し替え後の文が既にあれば何もしない。元の文がちょうど 1 か所に無ければ、改稿済みとみなして止める */
export function applyTextFixes(content, fixes) {
  return fixes.reduce((text, { slug, from, to }) => {
    const count = text.split(from).length - 1;
    if (count === 0 && text.includes(to)) return text; // 反映済み
    if (count !== 1) throw new Error(`${slug}: 差し替える文が ${count} か所にある (1 か所のはず): ${from.slice(0, 40)}`);
    return text.replace(from, () => to);
  }, content);
}
