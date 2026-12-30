# Google Earth Studio (GES) 47都道府県 旋回動画生成

Google Earth Studio 用のプロジェクトファイル（.esp）を47都道府県分生成し、Earth Studio で描画するための独立アプリ。

## ⚠️ 重要な制約

- 描画は Earth Studio の画面から送る。公式の API は無い。クラウド描画は1日18,000フレームまで、完成品は10日で消える
- 縦動画は12秒（360フレーム）。47本を1日で送れる（2026-12-28 に全県を送り、数分ずつで完成した）
- 販売促進の利用は公式に禁止されている。投稿に使う前に[利用条件の記録](../../data/reviews/analyses/2026-12-28-sns-visual-formats.md)を読む

## ワークフロー

```
Step 1: .esp ファイルを47都道府県分生成
Step 2: Google Earth Studio へ読み込んでクラウド描画し、保存
```

---

## Step 1: プロジェクトファイル生成

### 実行方法

```bash
cd apps/ges
pnpm generate
# または縦動画 (1080x1920) を生成（デフォルト）
npx tsx scripts/generate-projects.ts

# 横動画 (1920x1080) を生成
npx tsx scripts/generate-projects.ts --aspect 1920-1080
```

### オプション

| オプション | 説明 | 例 |
|-----------|------|-----|
| `--aspect 1080-1920` | 縦動画 (デフォルト) | `pnpm generate` |
| `--aspect 1920-1080` | 横動画 | `pnpm generate -- --aspect 1920-1080` |
| `--limit N` | 先頭 N 件のみ生成（テスト用） | `pnpm generate -- --limit 3` |

### テンプレート

`templates/1920-1080/<県コード>000.esp` が県ごとの正本（県庁の周りを1周）。縦動画は同じカメラの動きのまま、寸法と長さだけを変えて作る。

### 出力先

```
.local/r2/ges/
  1080-1920/   # 縦動画用
    01000.esp
    02000.esp
    ...
    47000.esp
  1920-1080/   # 横動画用
    01000.esp
    ...
```

---

## Step 2: 描画と保存

1. [Earth Studio](https://earth.google.com/studio/) を開き、「プロジェクトを開く」の右の矢印から「.esp ファイルをインポート」を選ぶ
2. 「レンダリング」で動画（.mp4）・サイズ・フレームを確かめて「送信」を押す
3. 「アニメーション → Cloud レンダリング」の一覧で Delivered になったら、右の矢印で保存する（完成のメールからも保存できる）

権利表示（Google Earth と画像の提供元）は映像に焼き込まれる。隠したり切り取ったりしない。

## 参考ドキュメント

- [Google Earth Studio 公式](https://www.google.com/earth/studio/)
