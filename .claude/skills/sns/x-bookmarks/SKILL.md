---
name: x-bookmarks
domain: channel
description: X でブックマークした投稿を、stats47 に取り入れる材料として判定し、既存の台帳へ渡す。週次レビューで、収集が足した未判定の行を読む。
argument-hint: "[--collect] [--all]"
primary_agent: x-strategist
---

# /x-bookmarks — X のブックマークを stats47 の材料にする

オーナーが X (stats47jp373) でブックマークした投稿は、stats47 に取り入れられそうな工夫の入口として扱う。
規約の正本は `.claude/rules/reference-source-standards.md`「5b. X ブックマーク」。この手順書は判定と展開の手順だけを書く。

## 前提

- **収集は決定的なスクリプトが行う。** 毎週土曜の `npm run weekly:collect` の段 x-bookmarks が
  `node .claude/scripts/sns/collect-x-bookmarks.mjs` を回す。新しいブックマークの本文・引用先・画像・リンク先のページ (題名・本文の文字・撮影) を
  Drive の `stats47/Xブックマーク/<日付>/<投稿ID>/` へ移し、台帳 `data/x-bookmarks/bookmarks.json` に `verdict: "untriaged"` の行を足す。
  手で回すときも同じコマンドを使う (`--dry-run` で件数だけ、`--all` で最後まで遡る)。
- **リポジトリは公開。** 台帳に他人の本文・画像・引用文を書かない。`summary` は自分の言葉で 1〜2 文にする。

## 手順 (週次レビューの中で)

1. 未判定の行を一覧にする。

   ```bash
   node -e 'const l=require("./data/x-bookmarks/bookmarks.json");for(const b of l.bookmarks.filter(b=>b.verdict==="untriaged"))console.log(b.id,b.driveFolder)'
   ```

2. 各行の原本を Drive で読む。Drive の場所は `stats47/` に `driveFolder` を足したパスで、`resolveVaultRoot()` (`packages/ops/src/source-vault/source-vault.mjs`) が `stats47/` の実体を返す。
   - `post.json`: 本文、`quote` (引用先の本文)、`linkedUrls`
   - `links/<n>/page.json`: リンク先の題名と本文の文字
   - `links/<n>/screen.png` と `images/*.jpg`: 必要なときだけ見る

3. 判定を書く。台帳の行に `summary`・`kind`・`verdict`・`reason`・`triagedAt` を足す (形は `config/schema/x-bookmarks.schema.json`)。

   | verdict | 使う場面 |
   |---|---|
   | `adopt` | stats47 で具体的に使う。次の手順で展開先へ渡す |
   | `reference` | 手法や考え方の参考に留める。展開先へは渡さない |
   | `not-applicable` | stats47 と関係しない (一般の話題・宣伝など) |

   `kind` は data-source / visualization / analysis-angle / tool-technique / other から選ぶ。
   判定は「stats47 のどのページ・データ・作業がこれで良くなるか」を 1 つ言えるかで決める。言えなければ `reference` にする。

4. `adopt` を展開先へ渡し、`destination` に `{ ledger, id }` を書く。

   | kind | 渡す先 | id |
   |---|---|---|
   | データ源が e-Stat 外オープンデータの台帳か国土数値情報の台帳に既にある | 渡さない (`open-data.datasets` か `geo.ksj-datasets` の行を指す) | その行の ID |
   | 切り口が記事か地図カードの案に既にある | 渡さない (`blog.articles` か `sns.buzz-map-curated-ideas` の行を指す) | slug か `ideaId` |
   | 見せ方・道具をその場で実装した | `code` | 実装したファイルの相対パス |
   | どれにも無く、完了条件を書ける | `npm run backlog -- search <語>` で同じ領域のカードを探し、あれば 1 行足す。無ければ起票する | カードの ID |
   | どれにも無く、完了条件も書けない | 判定を `reference` に直し、`reason` に作らない理由を書く | なし |

   ブログの企画キュー `data/blog/topic-queue.json` は生成物なので、手で行を足さない。

5. 確かめてからコミットする。

   ```bash
   npm run check-datasets
   git add data/x-bookmarks/bookmarks.json   # 展開先の台帳も明示して add する
   ```

   画像ファイルや他人の本文が git に入っていないことを `git diff --cached --stat` で確かめる。

## 件数が多い週

未判定が 30 件を超える週は、Drive の `post.json` と `page.json` だけを Sonnet・effort low の 1 回の呼び出しにまとめて渡し、
判定の案を表で返させてから、人の目で `adopt` だけを確かめる。子エージェントを 1 件ずつ起動しない。

## 報告

週次レビューには、判定した件数・verdict の内訳・`adopt` の一覧 (要約と渡した先) を書く。
