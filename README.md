# Cloud Practitioner クエスト

AWS Certified Cloud Practitioner（CLF-C02）の学習ゲーム。島マップの14クエストと「構成図クエスト」全8ステージで、サービスカードを構成図スロットへ配置して「デプロイ」で判定しながら学ぶ。復習モードと10問ミニ模試付き。

## GitHub Pages版（ブラウザですぐ遊べる）

https://mizunomidori.github.io/aws-quest/

`docs/` 配下の静的版で、サーバーなしで動く。PWA対応（ホーム画面追加可）。

進捗（XP・クリア状況・復習リスト）は、そのブラウザ内（localStorage）だけに保存される。ローカルPC版とは共有されず、ブラウザのデータを削除すると進捗も消える。

## ローカルPC版

進捗・XP・バッジはSQLiteに保存され、続きから遊べる。

## 起動方法

### Docker（推奨）

```bash
git clone https://github.com/mizunomidori/aws-quest.git
cd aws-quest
docker compose up -d --build
```

ブラウザで http://localhost:8768 を開く。

### 直接実行（Python 3.10+、依存パッケージなし）

```bash
git clone https://github.com/mizunomidori/aws-quest.git
cd aws-quest
python app.py
```

ブラウザで http://localhost:8768 を開く。ポートを変えたい場合は環境変数 `PORT` を指定する。

## 構成

- `app.py` — Python標準ライブラリのみのサーバー（http.server + sqlite3）。既定ポート8768、待ち受けは127.0.0.1のみ。Dockerでも公開ポートは127.0.0.1限定
- `static/index.html` / `static/app.js` / `static/data.js` — ローカル版フロントエンド（Material Design 3、Material Design Icons、日本語サンセリフ、ライト/ダーク対応）
- `docs/` — GitHub Pages用静的版（`index.html` / `app.js` / `data.js` / `manifest.webmanifest` / `sw.js` / `icon.svg`）。相対パス参照のみでサブパス配信に対応し、進捗はlocalStorageのみで完結する
- `data/progress.db` — 進捗保存用SQLite（初回起動時に作成。Git管理外）

認証はないので、LANやインターネットへ公開しないこと。スマホから使いたい場合は、PCとスマホを同じVPN（Tailscale等）に入れる方法を推奨。

## ゲーム内容

- **島マップ（14クエスト）**: SVGで描いた島（海・砂浜・陸地・破線の道）の上に14地点と地名ラベルを配置。クリア済みはチェック、現在地はオレンジ、未解放は鍵アイコンで、地点タップでクエストが開く。一覧表示への切り替えも可。住民の依頼ストーリー → サービスカードをドラッグ＆ドロップ（タップ選択→スロットタップも可）で配置 → 「デプロイ」で判定。失敗時は不足要件のヒント、成功時は学びポイント → 解説付き確認問題2問
  - ドメイン配分はCLF-C02に準拠: クラウドの概念24% / セキュリティとコンプライアンス30% / クラウド技術とサービス34% / 請求・料金・サポート12%
- **構成図クエスト（8ステージ）**: 構成図の穴埋め → リクエストの旅（通る順にノードをタップ）→ 障害イベント → 「この構成の読み方」解説 → 確認問題2問。静的サイト公開、三層構成、外向き通信、マルチAZ化、セキュリティ層、疎結合、運用・監査、コスト最適化。SAAでも効くステージにはタグ付き
- **復習モード**: 間違えた問題だけを出題
- **ミニ模試**: ランダム10問、ドメイン別結果と解説付き
- **記録**: レベル・XP・バッジ・ドメイン別進捗

学び方の参考: [CyberAgent AWSハンズオン研修資料](https://speakerdeck.com/cyberagentdevelopers/2026-public)（構成図・文章は複製せず、オリジナルシナリオで作成）
