ポートフォリオページです

## ファイル構成

このサイトは、`HTML`・`MD`・`JSON` を分けて管理しています。

| 種類 | 役割 | 例 |
|---|---|---|
| `HTML` | ページの見た目と配置 | `index.html`（トップ）, `pages/projects/sortoio.html` |
| `MD` | 本文の内容 | `content/sortoio.md`, `content/news.md`（お知らせ） |
| `JSON` | 一覧に出す作品情報 | `content/projects.json` |

## 変更するとき

- `HTML` を変える: タイトル、説明、本文の読み込み先を調整
- `MD` を変える: 各ページの文章や画像を編集
- `JSON` を変える: 一覧のカード、タグ、リンクを追加・変更

## お知らせを書くとき

`content/news.md` の一番上に 1 行足すだけです。

```markdown
- **2026/11/10** ここに内容を書く
```

お知らせページ（`pages/news.html`）には全件、トップページには上から 3 件が表示されます。

## 作品ページの追加の流れ

1. `content/` に新しい `MD` を追加する
2. `pages/projects/` に対応する `HTML` を作る
3. `content/projects.json` に作品情報を足す

詳しい手順は `docs/HOW_TO_CREATE_PROJECT_PAGE.md` にあります。

## 手元で確認するとき

`fetch` でファイルを読み込むので、HTML を直接ダブルクリックして開くと本文や一覧が表示されません。リポジトリのルートで簡易サーバーを立てて確認します。

```
python -m http.server 8000
```

ブラウザで `http://localhost:8000/` を開きます。

## そのほかのファイル

| ファイル | 役割 |
|---|---|
| `new_style.css` | サイト全体の見た目 |
| `new_script.js` | 一覧カード、絞り込み、背景の toio、「群れを出す」ボタン |
| `markdown-page.js` | `MD` を読み込んで HTML に変換して表示 |
| `SorToio.html`, `new_projects.html`, `pages/index.html` | 以前の URL から新しいページへ転送するだけのページ |
