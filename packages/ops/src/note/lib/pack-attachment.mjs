/**
 * 販売中のデータ集の記事で、添付 ZIP・見本の地図・許諾の文だけを入れ替える純粋関数。
 * 公開中の本文を基準にし、当てはまる箇所がちょうど 1 つでなければ止める (本文の貼り直しはしない)。
 */
const escapeHtml = (text) => String(text).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
const ATTACHMENT = /<figure\b[^>]*embedded-service="attachment"[^>]*>[\s\S]*?<\/figure>/g;

/** 添付のアップロード応答 (note のエディタと同じ API) から本文に置く部分を取り出す。 */
export function parseUpload(data, fileName) {
  if (data?.error) throw new Error(`添付のアップロードが拒否された: ${typeof data.error === "string" ? data.error : JSON.stringify(data.error)}`);
  const key = data?.embedded_content_key;
  const html = data?.html_for_embed;
  if (data?.type !== "attachment") throw new Error(`添付の種類が想定と違う: ${data?.type}`);
  if (!/^emb[a-zA-Z0-9]+$/.test(key ?? "")) throw new Error("添付の応答に embedded_content_key が無い");
  if (typeof html !== "string" || !html.includes(escapeHtml(fileName)) || !attachmentUrl(html)) throw new Error("添付の応答の HTML にファイル名かダウンロード先が無い");
  return { key, html };
}

export function attachmentUrl(html) {
  return String(html).match(/https:\/\/note\.com\/api\/v2\/attachments\/download\/[a-f0-9]+/)?.[0] ?? null;
}

export function attachments(html) {
  return String(html).match(ATTACHMENT) ?? [];
}

/** 有料部分のただ 1 つの添付を、要素の id を保ったまま新しい添付に替える。 */
export function replaceAttachment(pay, oldName, { key, html }) {
  const found = attachments(pay);
  if (found.length !== 1) throw new Error(`有料部分の添付が 1 つでない (${found.length})`);
  if (!found[0].includes(`>${escapeHtml(oldName)}<`)) throw new Error(`いまの添付が台帳の ${oldName} でない`);
  const id = found[0].match(/\bid="([^"]+)"/)?.[1];
  if (!id) throw new Error("添付の要素に id が無い");
  const next = `<figure name="${id}" id="${id}" embedded-service="attachment" embedded-content-key="${key}">${html}</figure>`;
  return pay.split(found[0]).join(next);
}

/** 無料部分のただ 1 つの画像の src と縦横比だけを替える。 */
export function replaceSampleImage(free, { url, width, height }) {
  const found = free.match(/<img\b[^>]*>/g) ?? [];
  if (found.length !== 1) throw new Error(`無料部分の画像が 1 つでない (${found.length})`);
  const shown = Number(found[0].match(/\bwidth="(\d+)"/)?.[1]);
  let next = found[0].replace(/\bsrc="[^"]*"/, `src="${escapeHtml(url)}"`);
  if (shown) next = next.replace(/\bheight="\d+"/, `height="${Math.round(shown * height / width)}"`);
  return free.split(found[0]).join(next);
}

/** 文をちょうど 1 か所だけ置き換える。 */
export function replaceOnce(html, from, to) {
  const count = html.split(from).length - 1;
  if (count !== 1) throw new Error(`置き換える文が 1 か所でない (${count}): ${from}`);
  return html.split(from).join(to);
}

/** 添付の中の HTML は note が公開時に整形し直すので、照合では添付の key だけを残す。 */
export function maskAttachments(html) {
  return String(html).replace(ATTACHMENT, (figure) => `[attachment ${figure.match(/embedded-content-key="([^"]+)"/)?.[1]}]`);
}
