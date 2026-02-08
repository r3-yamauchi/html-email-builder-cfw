# HTMLメールビルダー

[![Ask DeepWiki](https://deepwiki.com/badge.svg)](https://deepwiki.com/r3-yamauchi/html-email-builder-cfw)

Cloudflare Workers + Hono + Unlayer を使用したHTMLメール作成・送信ツールです。

## 特徴

- 🎨 **プロフェッショナルなエディタ**: Unlayerによる直感的なドラッグ&ドロップ操作
- ⚡ **高速**: Cloudflare Workersによる超高速レスポンス
- 🌐 **グローバル**: Cloudflareのエッジネットワークで世界中どこでも高速
- 📱 **レスポンシブ**: モバイル対応のメールテンプレート作成
- 🔒 **セキュア**: Cloudflare Workersのセキュアな実行環境
- 📧 **リアルタイムプレビュー**: メール送信前に仕上がりを確認
- 🎯 **使いやすいUI**: 豊富なブロックとテンプレート

## 技術スタック

- [Cloudflare Workers](https://workers.cloudflare.com/) - サーバーレス実行環境
- [Hono](https://hono.dev/) - 軽量高速なWebフレームワーク
- [Unlayer](https://unlayer.com/) - プロフェッショナルなHTMLメールエディタ
- TypeScript - 型安全な開発

## セットアップ

### 1. 依存関係のインストール

```bash
npm install
```

### 2. 開発サーバーの起動

```bash
npm run dev
```

ブラウザで `http://localhost:8787` を開いてください。

### 3. メール送信の設定

メール送信機能を有効にするには、以下のいずれかのサービスを使用します：

#### オプションA: Resend（推奨）

1. [Resend](https://resend.com/)でアカウント作成
2. APIキーを取得
3. `.dev.vars`ファイルを作成:

```
RESEND_API_KEY=re_xxxxxxxxxxxxx
SMTP_FROM=noreply@yourdomain.com
```

4. [src/index.ts](src/index.ts) のメール送信ロジックを有効化（コメント解除）

#### オプションB: SendGrid

```
SENDGRID_API_KEY=SG.xxxxxxxxxxxxx
SMTP_FROM=noreply@yourdomain.com
```

#### オプションC: Mailgun

```
MAILGUN_API_KEY=xxxxxxxxxxxxx
MAILGUN_DOMAIN=yourdomain.com
SMTP_FROM=noreply@yourdomain.com
```

## デプロイ

### Cloudflare Workersへのデプロイ

1. Cloudflareアカウントでログイン:

```bash
npx wrangler login
```

2. シークレットの設定:

```bash
npx wrangler secret put RESEND_API_KEY
npx wrangler secret put SMTP_FROM
```

3. デプロイ:

```bash
npm run deploy
```

## 使い方

1. ブラウザでアプリケーションを開く
2. 宛先メールアドレスと件名を入力
3. EmailBuilder.jsエディタでHTMLメールをデザイン
4. 「プレビュー」ボタンで確認
5. 「メール送信」ボタンで送信

## API エンドポイント

### `GET /`
メールエディタのUIを表示

### `POST /api/send`
メールを送信

リクエストボディ:
```json
{
  "to": "recipient@example.com",
  "subject": "メールの件名",
  "html": "<html>...</html>"
}
```

### `GET /health`
ヘルスチェック

## 開発

### ローカル開発

```bash
npm run dev
```

### ビルド

```bash
npm run build
```

## カスタマイズ

### EmailBuilder.jsの設定

[src/index.ts](src/index.ts) の `EmailBuilder` 初期化オプションでカスタマイズできます：

```javascript
emailEditor = new EmailBuilder({
  container: document.getElementById('editor-container'),
  locale: 'ja', // 言語設定
  appearance: {
    theme: 'light', // テーマ
    panels: {
      tools: {
        dock: 'left' // ツールパネルの位置
      }
    }
  }
});
```

### スタイルのカスタマイズ

HTMLの`<style>`セクションでUIをカスタマイズできます。

## 制限事項

- Cloudflare Workersは直接SMTPプロトコルをサポートしていません
- メール送信には外部API（Resend、SendGrid等）の使用を推奨します
- Workersのリクエストサイズ制限: 100MB
- CPU時間制限: 50ms（有料プランで延長可能）

## トラブルシューティング

### EmailBuilder.jsが読み込まれない

CDNからの読み込みに失敗している可能性があります。ネットワーク接続を確認してください。

### メール送信エラー

1. 環境変数が正しく設定されているか確認
2. APIキーが有効か確認
3. 送信元メールアドレスのドメインが認証されているか確認

## ライセンス

MIT

## リンク

- [Cloudflare Workers ドキュメント](https://developers.cloudflare.com/workers/)
- [Hono ドキュメント](https://hono.dev/)
- [EmailBuilder.js GitHub](https://github.com/usewaypoint/email-builder-js)
