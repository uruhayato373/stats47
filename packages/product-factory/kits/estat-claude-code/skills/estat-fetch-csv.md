---
name: estat-fetch-csv
description: e-Stat の統計表を絞り込んで取得し、Excel で開ける CSV と出典ファイルにする。取る表とコードが決まったときに使う。
---

# 取って CSV にする

```bash
node tools/fetch-csv.mjs <統計表ID> --cdCat01 <コード> --cdTime <コード> --lvArea 2 --out output/<分かる名前>.csv
```

- 絞り込みの引数とコードは、`estat-inspect` の表示にあったものだけを使う。
- `--lvArea 2` は都道府県だけ (全国を除く) にする。全国も欲しいときは付けない。
- 何も絞らずに取ると行数が大きくなる。年 (`--cdTime`) は必ず絞る。

取ったあと:

1. 表示された行数と「都道府県: 47 件そろっています」を確かめる。そろわない・数値でない値がある、と出たらユーザーに伝える。
2. `node tools/rank.mjs <CSV> --top 3 --bottom 3` で上位と下位を示し、ユーザーの想定と大きく違わないかを聞く。
3. 以後の表・グラフ・文章では、この CSV の値だけを使い、`<名前>.source.json` の出典を付ける (`CLAUDE.md` の決まり)。
