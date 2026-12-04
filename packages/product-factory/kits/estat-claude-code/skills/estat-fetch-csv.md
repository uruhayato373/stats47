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
   特定の県の順位を聞かれたら `--focus <県名>` を付けて、その県と前後の県を道具に出させる (順位を数えない)。
3. 差・比・割合は `node tools/calc.mjs "<式>"` で計算する。人口 10 万人当たりなど 2 つの表を割るときは
   `node tools/calc.mjs --divide <分子のCSV> <分母のCSV> --scale <倍率> --out output/<名前>.csv` で CSV にし、
   その CSV を `tools/rank.mjs` で並べる。倍率は分母の単位で決める (人口が千人なら 10 万人当たりは `--scale 100`)。
4. 以後の表・グラフ・文章では、この CSV の値だけを使い、`<名前>.source.json` の出典を付ける (`CLAUDE.md` の決まり)。
