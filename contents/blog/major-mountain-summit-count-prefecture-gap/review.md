---
slug: major-mountain-summit-count-prefecture-gap
reviewer: blog-critic
mode: expert
verdict: PASS
articleSha256: c79e3019412df8e7f1c53fecd03b29978d844f632af1ed3355e6e89a39b110b3
date: 2026-12-29
---
## 評価サマリ
差分の再審査。前回の BLOCK 1 件と MAJOR 5 件を確かめた。県境の山頂の数え方で1位が入れ替わることは冒頭・まとめ・データについて・description に書かれ、題は 3,000m級の山頂の話になった。埼玉県の原因の断定は削られ、相関は因果でないことと、北海道の面積あたりの値を北方領土抜きで見た 0.16 が加わった。新しい 2,000m 以上の図の47県の値と順位は、国土地理院の CSV から数え直して一致した。
## 指摘
- [MINOR][型:chart-text] 3,000m以上の件数 (題の根拠)・平均標高・100km2あたりの値は data の JSON が無いままである。値は CSV と面積の値から数え直して一致した。修正案: 同じ CSV から作る JSON を data に残す。
- [MINOR][型:chart-text] 2,000m以上の図の下位5県は、0か所で同点の32県のうちの5県で読める情報が少なく、本文が比べる北海道の10は図に出ない。修正案: 下位の代わりに0を超える15県を並べる形にする。
## 判定理由
BLOCK と MAJOR は残っていないため PASS。残る2件は公開を止めない。前回の MAJOR のうち図と data の欠けは、2,000m の図が追加され、残る値も出典の CSV から再現できたので MINOR に下げた。非公開ランキングへのリンク (410) と面積の CORRELATION_MISMATCH は依頼の既知事項として数えていない。
