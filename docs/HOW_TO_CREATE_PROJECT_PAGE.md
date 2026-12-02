# プロジェクトページの作成方法

Markdown ベースのプロジェクトページを作成する手順です。

## 1. 準備

このテンプレートを使用して新しいプロジェクトページを作成します。

- HTML テンプレート: `templates/project-template.html`
- Markdown テンプレート: `templates/content-template.md`
- 一覧データ: `content/projects.json`
- トップページは `index.html`、各プロジェクトのページは `pages/projects/` 配下に置く構成です

## 2. ファイルを作成する

### Step 1: HTML ファイルを作成

`templates/project-template.html` をコピーして、`pages/projects/` 配下に新しいプロジェクト用の HTML ファイルを作成します。

例：`pages/projects/copypen.html`, `pages/projects/skbg.html` など

### Step 2: HTML ファイルを編集

作成した HTML ファイルの以下の部分を置き換えます：

**ここが自分で変える場所です。**

```html
<!-- 変更前 -->
<title>PROJECT_TITLE - Tomoya Itagaki</title>
<meta name="description" content="PROJECT_DESCRIPTION">

<!-- 変更後 -->
<title>Copypen - Tomoya Itagaki</title>
<meta name="description" content="Copypen がどんな作品かを 1 文で">
```

`<head>` の中には、同じ言葉がほかにも出てきます。エディタの一括置換で次の 4 つをまとめて書き換えてください。

| 置き換える言葉 | 入れるもの | 例 |
|---|---|---|
| `PROJECT_TITLE` | 作品名 | `Copypen` |
| `PROJECT_DESCRIPTION` | 検索結果や SNS のカードに出る説明文 | `Copypen がどんな作品かを 1 文で` |
| `PROJECT_ID` | HTML と Markdown のファイル名(拡張子なし) | `copypen` |
| `img/PROJECT_IMAGE.jpg` | SNS に貼ったときに出る画像のパス | `img/copypen.jpg` |

```html
<!-- 変更前 -->
<h1 class="page-title">PROJECT_TITLE</h1>
<p class="page-subtitle">プロジェクトの概要がここに入ります</p>

<!-- 変更後 -->
<h1 class="page-title">Copypen</h1>
<p class="page-subtitle">Web クリップボードツール</p>
```

```html
<!-- 変更前 -->
<div id="markdown-output" data-file="../../content/PROJECT_ID.md" class="markdown-content"></div>

<!-- 変更後 -->
<div id="markdown-output" data-file="../../content/copypen.md" class="markdown-content"></div>
```

### Step 3: Markdown ファイルを作成

`templates/content-template.md` をコピーして、新しいプロジェクト用の Markdown ファイルを作成します。

例：`content/copypen.md`, `content/skbg.md` など

### Step 4: Markdown ファイルを編集

`content/copypen.md` などを開いて、プロジェクトの詳細を書いてください。

## 3. Markdown の書き方

### 見出し

```markdown
## セクション名
### サブセクション名
```

### テキスト装飾

```markdown
**太字**
*イタリック*
`コード`
```

`_` を使った強調(`_イタリック_`)には対応していません。

### リスト

```markdown
- 項目1
- 項目2
- 項目3
```

### リンク

```markdown
[リンクテキスト](URL)
```

`https://` で始まる外部リンクは新しいタブで開きます。

### 画像

```markdown
<img src="img/filename.png" alt="説明" class="markdown-image" loading="lazy">
```

`![説明](img/filename.png)` と書いても同じ見た目で表示されます。

- パスはサイトのルートからの位置で書きます（`img/...`）。区切りは `\` ではなく `/` を使ってください
- `loading="lazy"` を付けると、画面に近づくまで読み込みを待つのでページが軽くなります
- 写真は横 1600px 程度までに縮小してから置くと、読み込みが速くなります

### YouTube 埋め込み

```markdown
<div class="markdown-media"><iframe src="https://www.youtube.com/embed/VIDEO_ID" title="動画タイトル" allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture" sandbox="allow-same-origin allow-scripts allow-presentation" allowfullscreen></iframe></div>
```

**注意**: YouTube の `VIDEO_ID` は動画 URL の `https://www.youtube.com/watch?v=VIDEO_ID` の部分です。

### HTML を含める

Markdown 内に HTML タグを直接含めることができます。**タグで始まる行だけ**がそのまま HTML として出力されるので、1 つの要素は 1 行にまとめて書いてください。

```markdown
<div class="custom-class">カスタム HTML コンテンツ</div>
```

note などの埋め込みコード（`<iframe>` と `<script>` のセット）も、1 行にまとめて貼れば動きます。

## 4. プロジェクトをリストに追加

作成したプロジェクトページを `content/projects.json` に追加します。

最低限、以下の項目を入れてください。

```json
{
  "title": "Copypen",
  "categories": ["研究"],
  "projectType": "Product Design",
  "description": "作品の説明",
  "tags": ["Design", "UX"],
  "href": "pages/projects/copypen.html",
  "image": "img/copypen.jpg",
  "imageAlt": "Copypen の画像"
}
```

### 年・発表先・受賞の書き方（どれも省略できます）

```json
"year": "2024",
"venues": ["WISS 2024", "UIST 2025"],
"awards": ["対話発表賞"]
```

- `year` は種類（`projectType`）の横に表示されます
- `venues` は発表先で、黒いバッジになります
- `awards` は受賞で、青いバッジになります

### 画像の使い方

- `href` と `image` は、サイトのルートからのパスで書きます
- `image` に画像ファイルのパスを入れると、カード上部に表示されます
- `imageAlt` は画像の説明文です
- `image` がない場合は `headerStyle` のグラデーションが表示されます
- 一覧カード用の画像は **横長 16:9** を推奨します（例: `1200×675`、`1600×900`）
- 詳細ページ本文の画像は **横 1200px 以上** を目安にするときれいです
- 画像は `object-fit: cover` で表示されるため、端が少し切れても大丈夫な構図にすると安全です

### categories と tags の使い方

- `categories` は絞り込みボタン用の分類です。複数指定できます
- `tags` は一覧カードに表示されるラベルです。`Python`, `toio` のような技術タグを自由に入れられます
- 今あるボタンは `研究` / `制作` / `趣味` / `ブログ` です
- 絞り込みボタンを増やすときは、`index.html` の `filter-btn` を 1 行コピーして `data-filter` を変えます

## 5. お知らせに書く

ページを足したら、`content/news.md` の一番上に 1 行足しておくと、トップページとお知らせページに表示されます。

```markdown
- **2026/11/10** Copypen のページを追加しました．
```

## 6. 完成！

プロジェクトページが完成しました。トップページ（`index.html`）の一覧は `content/projects.json` を元に表示されます。

## テンプレートファイル一覧

- `templates/project-template.html` - `pages/projects/` 用の HTML テンプレート
- `templates/content-template.md` - プロジェクトページの Markdown テンプレート
- `docs/HOW_TO_CREATE_PROJECT_PAGE.md` - このファイル
- `content/projects.json` - 一覧表示用のプロジェクト一覧データ

## よくある質問

### Q: 画像を追加したいのですが？

A: `img/` フォルダに画像ファイルを置いて、Markdown で以下のように指定します：

```markdown
<img src="img/my-image.png" alt="説明" class="markdown-image">
```

### Q: YouTube 動画が表示されません

A: 以下の点を確認してください：
- `VIDEO_ID` が正しいか
- `allow` と `sandbox` 属性が含まれているか
- ローカルファイルで開いている場合は、簡易サーバーを使用してください（`python -m http.server` など）

### Q: 新しいスタイルを追加したいのですが？

A: `new_style.css` を編集してカスタム CSS クラスを追加し、Markdown で HTML タグに `class="my-class"` を指定してください。

### Q: セクション順序を変更したいのですが？

A: Markdown ファイル内で見出しの順序を変更するだけで OK です。

### Q: 一覧に出ないのですが？

A: `content/projects.json` に `href` と `title` が入っているか確認してください。

---

質問やトラブルがあれば、このドキュメントを参照するか、テンプレートを確認してください！
