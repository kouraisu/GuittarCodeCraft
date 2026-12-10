# TabCraft — 自然な運指のギターTAB譜変換スタジオ

コード進行・音階・メロディを入力すると、無理のない左手フォームと運指を最適化してギターTAB譜・指板図を生成し、Web Audio（Karplus-Strong 物理モデリング音源）で試聴できるアプリです。

## GitHub Pages で公開する方法

このリポジトリは **GitHub Pages（`https://<ユーザー名>.github.io/<リポジトリ名>/`）** でそのまま動作します。

### 方法 A: GitHub Actions で自動公開（おすすめ）
1. リポジトリの **Settings → Pages** を開く
2. **Build and deployment → Source** で **GitHub Actions** を選択
3. `main`（または `master`）ブランチへプッシュすると自動でテスト・ビルド・公開されます

### 方法 B: ブランチから直接公開
1. リポジトリの **Settings → Pages** を開く
2. **Source** で **Deploy from a branch** を選択し、ブランチ `main`・フォルダ `/ (root)` を選んで保存します（`index.html` 単体で完結しているためビルド不要でも動作します）

## ローカル開発コマンド

```bash
npm install
npm run dev      # http://localhost:3000 で起動
npm test         # ロジックの単体テスト
npm run build    # ./dist へビルド
```
