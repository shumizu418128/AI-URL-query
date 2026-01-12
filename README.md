## AI URL Builder

選択したAIサービスとプロンプトから、クエリ付きURLを生成・コピー・オープンできるシンプルなReactアプリです。ChatGPT/Claude/Perplexity/Bingに対応し、カスタムサービスも指定できます。

### セットアップ

```bash
npm install
```

### 開発サーバー起動

```bash
npm run dev
```

ブラウザで `http://localhost:5173` を開き、サービスとプロンプトを入力するとURLが生成されます。

### 使い方

- 「Service」で対象のAIを選択
- 「Prompt」にクエリを入力
- 生成されたURLを「Copy」でコピー、または「Open」で新規タブ表示
- 「Custom」を選べば任意のベースURLとクエリパラメータ名で生成可能

### スクリプト一覧

- `npm run dev` 開発サーバー
- `npm run build` 本番ビルド
- `npm run preview` ビルド結果プレビュー
- `npm run lint` ESLint
