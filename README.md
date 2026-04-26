# ツイッター風アプリ

シンプルな Twitter クローンアプリ。つぶやき、いいね、削除ができる。

## 技術スタック

- **フロントエンド**：Next.js 14 + React + TypeScript + TailwindCSS
- **バックエンド**：Supabase (PostgreSQL)
- **デプロイ**：Vercel

## セットアップ手順

### 1. Supabase プロジェクト作成

1. [Supabase](https://supabase.com) にアクセス
2. 新規プロジェクト作成
3. プロジェクト URL と Anon Key をコピー

### 2. Supabase テーブル作成

Supabase の SQL エディタで以下を実行：

```sql
-- users テーブル
CREATE TABLE users (
  id UUID PRIMARY KEY,
  username TEXT UNIQUE NOT NULL,
  email TEXT UNIQUE NOT NULL,
  created_at TIMESTAMP DEFAULT now()
);

-- tweets テーブル
CREATE TABLE tweets (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  content TEXT NOT NULL,
  created_at TIMESTAMP DEFAULT now(),
  updated_at TIMESTAMP DEFAULT now()
);

-- likes テーブル
CREATE TABLE likes (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  tweet_id UUID NOT NULL REFERENCES tweets(id) ON DELETE CASCADE,
  created_at TIMESTAMP DEFAULT now(),
  UNIQUE(user_id, tweet_id)
);

-- RLS (Row Level Security) 設定
ALTER TABLE tweets ENABLE ROW LEVEL SECURITY;
ALTER TABLE likes ENABLE ROW LEVEL SECURITY;

-- tweets は誰でも読み取り可能
CREATE POLICY "tweets_select" ON tweets FOR SELECT USING (true);

-- likes は誰でも読み取り可能
CREATE POLICY "likes_select" ON likes FOR SELECT USING (true);
```

### 3. 環境変数設定

`.env.local` ファイルを作成し、以下を入力：

```
NEXT_PUBLIC_SUPABASE_URL=https://your-project.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=your-anon-key
```

### 4. 依存パッケージインストール

```bash
npm install
```

### 5. ローカルで実行

```bash
npm run dev
```

ブラウザで [http://localhost:3000](http://localhost:3000) を開く

## Vercel へのデプロイ

### 1. Vercel にログイン

```bash
vercel login
```

### 2. デプロイ

```bash
vercel
```

### 3. 環境変数設定

Vercel ダッシュボードで：
- Settings → Environment Variables
- `NEXT_PUBLIC_SUPABASE_URL` と `NEXT_PUBLIC_SUPABASE_ANON_KEY` を追加

### 4. 自動デプロイ設定

Git に push すると自動でデプロイされる

## 機能

- ✅ つぶやき作成（280文字まで）
- ✅ つぶやき一覧表示
- ✅ つぶやき削除（自分の投稿のみ）
- ✅ いいね機能
- ✅ 簡単な認証（localStorage でユーザー管理）

## 注意点

- 環境変数は `.env.local` で管理し、Git に push しない
- 本番環境ではユーザー認証を強化することをお勧め
- Supabase の RLS ポリシーをカスタマイズする場合は注意が必要
