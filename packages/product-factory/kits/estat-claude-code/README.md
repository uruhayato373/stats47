# e-Stat × Claude Code キット (試作)

e-Stat (政府統計の総合窓口) の数字を、Claude Code に「数字を作らせず・出典付きで」扱わせるための設定フォルダ。
詳しい手順は `GUIDE.md`、頼み方の例は `PROMPTS.md` にある。

## 必要なもの

- Claude Code
- Node.js 18 以上 (`node -v` で確かめる。追加のインストールは不要)
- e-Stat のアプリケーション ID (無料。e-Stat の API 機能の利用登録で取得: https://www.e-stat.go.jp/api/ )

## はじめ方

1. このフォルダを好きな場所に置く。
2. `.env.example` を `.env` に名前を変え、`ESTAT_APP_ID=` の後ろに自分のアプリケーション ID を書く。
3. このフォルダで Claude Code を開き、例えば次のように頼む。

```
都道府県別の人口 (2020 年) を e-Stat から取って、多い順の表にして。出典も付けて。
```

Claude は `CLAUDE.md` の決まりに従い、探す → 構造を見る → 取って CSV にする の順で進め、`output/` に CSV と出典を残す。

## 手で動かす場合

```bash
node tools/search.mjs 人口推計 都道府県
node tools/inspect.mjs 0004021102
node tools/fetch-csv.mjs 0004021102 --cdCat01 000 --cdCat02 001 --cdTime 2020000000 --lvArea 2 --out output/population-2020.csv
```

## 出典とクレジット

取った数字を使うときは、`output/<名前>.source.json` の「出典」を付ける。
このキットは、政府統計総合窓口(e-Stat)の API 機能を使用していますが、サービスの内容は国によって保証されたものではありません。
