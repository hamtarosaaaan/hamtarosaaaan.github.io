## 概要
このプロジェクトでは，「フロッタージュ（こすり出し）」の気持ちよさに着目し，サーボモータで鉛筆の芯を出し引きすることで，フロッタージュの感覚を再現するペンを開発した．

また，イラストをこすって読み取り，好きな紙にこすって書き出せる機能を実装し，凹凸が無い場所でもフロッタージュができる不思議なペンを目指した．

<div class="markdown-media"><iframe loading="lazy" src="https://www.youtube.com/embed/qvvbc8FNQ-0?si=aGOrmI0e74FwF_cA" title="Copypen の紹介動画" allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture" sandbox="allow-same-origin allow-scripts allow-presentation" allowfullscreen></iframe></div>

## システム
サーボモータでギアを回すことで鉛筆の芯の押出をしている．

イラストの読み取りはフォトリフレクタで行い，位置の取得はマウス基板を用いている．

取得したデータはM5Stack Grayで処理を行い，液晶で読み込んだイラストの表示を行う．

<img src="img/Copypen/copypen-structure.png" alt="Copypen の内部構造の図" class="markdown-image" loading="lazy">

## 担当箇所
Copypenは6人グループで制作しており，筆者は使用素材の選定や内部構造の設計，筐体の作成など，ハードウェアを中心に携わっていた．

また，プロジェクトのWebページのコーディングも行っている．

[プロジェクト（Interaction Elements）のWebページ](https://interactionelements2023.github.io/InteractionElements.guthub.io/home.html)

<img src="img/Copypen/copypen-acrylic.jpg" alt="アクリルで作った Copypen の筐体" class="markdown-image" loading="lazy">

## 課題
- 位置取得にマウスを使っているため回転に弱い（下の画像）
- 筐体がペンとは呼べないほど大きい
- 線が細い・薄い

<img src="img/Copypen/copypen-problem.jpg" alt="回転に弱いことで起きる書き出しのずれ" class="markdown-image" loading="lazy">
