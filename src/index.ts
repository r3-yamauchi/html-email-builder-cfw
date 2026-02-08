import { Hono } from 'hono';
import { cors } from 'hono/cors';
import { html } from 'hono/html';
import { sendEmailViaResend, sendEmailViaSendGrid, sendEmailViaMailgun } from './email';

type Bindings = {
  // Resend
  RESEND_API_KEY?: string;
  // SendGrid
  SENDGRID_API_KEY?: string;
  // Mailgun
  MAILGUN_API_KEY?: string;
  MAILGUN_DOMAIN?: string;
  // 共通
  SMTP_FROM?: string;
  EMAIL_PROVIDER?: 'resend' | 'sendgrid' | 'mailgun';
};

const app = new Hono<{ Bindings: Bindings }>();

// CORS設定
app.use('/*', cors());

// メインページ - EmailBuilder.jsのエディタUI
app.get('/', (c) => {
  return c.html(html`
    <!DOCTYPE html>
    <html lang="ja">
    <head>
      <meta charset="UTF-8">
      <meta name="viewport" content="width=device-width, initial-scale=1.0">
      <title>HTMLメールビルダー</title>
      <style>
        * {
          margin: 0;
          padding: 0;
          box-sizing: border-box;
        }
        body {
          font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Oxygen, Ubuntu, Cantarell, sans-serif;
          background: #f5f5f5;
        }
        .header {
          background: #fff;
          border-bottom: 1px solid #e0e0e0;
          padding: 1rem 2rem;
          box-shadow: 0 2px 4px rgba(0,0,0,0.05);
        }
        .header h1 {
          font-size: 1.5rem;
          color: #333;
        }
        .container {
          max-width: 1400px;
          margin: 0 auto;
          padding: 2rem;
        }
        .email-form {
          background: #fff;
          padding: 1.5rem;
          border-radius: 8px;
          margin-bottom: 2rem;
          box-shadow: 0 2px 8px rgba(0,0,0,0.1);
        }
        .form-group {
          margin-bottom: 1rem;
        }
        .form-group label {
          display: block;
          margin-bottom: 0.5rem;
          font-weight: 600;
          color: #333;
        }
        .form-group input {
          width: 100%;
          padding: 0.75rem;
          border: 1px solid #ddd;
          border-radius: 4px;
          font-size: 1rem;
        }
        .form-group input:focus {
          outline: none;
          border-color: #4CAF50;
        }
        #editor-container {
          background: #fff;
          border-radius: 8px;
          box-shadow: 0 2px 8px rgba(0,0,0,0.1);
          min-height: 650px;
          height: 650px;
          margin-bottom: 2rem;
          position: relative;
        }
        .actions {
          display: flex;
          gap: 1rem;
          justify-content: flex-end;
          margin-top: 1rem;
        }
        button {
          padding: 0.75rem 1.5rem;
          border: none;
          border-radius: 4px;
          font-size: 1rem;
          cursor: pointer;
          transition: all 0.2s;
        }
        .btn-primary {
          background: #4CAF50;
          color: white;
        }
        .btn-primary:hover {
          background: #45a049;
        }
        .btn-secondary {
          background: #2196F3;
          color: white;
        }
        .btn-secondary:hover {
          background: #0b7dda;
        }
        .status {
          margin-top: 1rem;
          padding: 1rem;
          border-radius: 4px;
          display: none;
        }
        .status.success {
          background: #d4edda;
          color: #155724;
          border: 1px solid #c3e6cb;
        }
        .status.error {
          background: #f8d7da;
          color: #721c24;
          border: 1px solid #f5c6cb;
        }
      </style>
    </head>
    <body>
      <div class="header">
        <h1>📧 HTMLメールビルダー</h1>
      </div>

      <div class="container">
        <div class="email-form">
          <div class="form-group">
            <label for="to">宛先:</label>
            <input type="email" id="to" placeholder="recipient@example.com" required>
          </div>
          <div class="form-group">
            <label for="subject">件名:</label>
            <input type="text" id="subject" placeholder="メールの件名" required>
          </div>
        </div>

        <div id="editor-container"></div>

        <div class="actions">
          <button class="btn-secondary" onclick="previewEmail()">プレビュー</button>
          <button class="btn-primary" onclick="sendEmail()">メール送信</button>
        </div>

        <div class="status" id="status"></div>
      </div>

      <!-- Unlayer Email Editor をCDNから読み込み -->
      <script src="https://editor.unlayer.com/embed.js"></script>

      <script>
        let emailEditor;

        // Unlayerの初期化
        document.addEventListener('DOMContentLoaded', function() {
          emailEditor = unlayer.createEditor({
            id: 'editor-container',
            projectId: 0, // 無料版は0を指定
            displayMode: 'email',
            appearance: {
              theme: 'light',
              panels: {
                tools: {
                  dock: 'left'
                }
              }
            },
            locale: 'ja-JP',
            features: {
              textEditor: {
                spellChecker: false
              },
              preview: true,
              imageEditor: true
            },
            tools: {
              // ツールの表示設定
              image: {
                enabled: true
              },
              button: {
                enabled: true
              },
              divider: {
                enabled: true
              },
              html: {
                enabled: true
              },
              text: {
                enabled: true
              },
              social: {
                enabled: true
              }
            },
            mergeTags: []
          });

          // サンプルテンプレートをロード
          emailEditor.loadDesign({
            body: {
              rows: [
                {
                  cells: [1],
                  columns: [
                    {
                      contents: [
                        {
                          type: 'text',
                          values: {
                            containerPadding: '30px',
                            _meta: {
                              htmlID: 'u_content_text_1',
                              htmlClassNames: 'u_content_text'
                            },
                            color: '#ffffff',
                            textAlign: 'center',
                            lineHeight: '140%',
                            linkStyle: {
                              inherit: true,
                              linkColor: '#0000ee',
                              linkHoverColor: '#0000ee',
                              linkUnderline: true,
                              linkHoverUnderline: true
                            },
                            text: '<h1 style="margin: 0; font-size: 32px;">ようこそ！</h1>'
                          }
                        }
                      ],
                      values: {
                        backgroundColor: '#667eea',
                        padding: '0px',
                        _meta: {
                          htmlID: 'u_column_1',
                          htmlClassNames: 'u_column'
                        }
                      }
                    }
                  ],
                  values: {
                    columns: false,
                    backgroundColor: '',
                    columnsBackgroundColor: '',
                    backgroundImage: {
                      url: '',
                      fullWidth: true,
                      repeat: false,
                      center: true,
                      cover: false
                    },
                    padding: '0px',
                    _meta: {
                      htmlID: 'u_row_1',
                      htmlClassNames: 'u_row'
                    }
                  }
                },
                {
                  cells: [1],
                  columns: [
                    {
                      contents: [
                        {
                          type: 'text',
                          values: {
                            containerPadding: '30px',
                            _meta: {
                              htmlID: 'u_content_text_2',
                              htmlClassNames: 'u_content_text'
                            },
                            color: '#333333',
                            textAlign: 'left',
                            lineHeight: '160%',
                            text: '<p style="font-size: 16px; line-height: 160%;">このエディタでHTMLメールを作成できます。左側のブロックをドラッグ&ドロップして、プロフェッショナルなメールをデザインしてください。</p><p style="font-size: 16px; line-height: 160%;">テキスト、画像、ボタンなどの要素を自由に配置できます。</p>'
                          }
                        },
                        {
                          type: 'button',
                          values: {
                            containerPadding: '10px',
                            href: '#',
                            buttonColors: {
                              color: '#FFFFFF',
                              backgroundColor: '#667eea',
                              hoverColor: '#FFFFFF',
                              hoverBackgroundColor: '#5568d3'
                            },
                            size: {
                              autoWidth: false,
                              width: '100%'
                            },
                            textAlign: 'center',
                            lineHeight: '120%',
                            padding: '12px 30px',
                            border: {},
                            borderRadius: '5px',
                            text: '<span style="font-size: 16px; line-height: 19.2px;">詳細を見る</span>'
                          }
                        }
                      ],
                      values: {
                        backgroundColor: '#ffffff',
                        padding: '0px',
                        border: {},
                        _meta: {
                          htmlID: 'u_column_2',
                          htmlClassNames: 'u_column'
                        }
                      }
                    }
                  ],
                  values: {
                    columns: false,
                    backgroundColor: '',
                    columnsBackgroundColor: '',
                    padding: '0px',
                    _meta: {
                      htmlID: 'u_row_2',
                      htmlClassNames: 'u_row'
                    }
                  }
                },
                {
                  cells: [1],
                  columns: [
                    {
                      contents: [
                        {
                          type: 'text',
                          values: {
                            containerPadding: '20px',
                            _meta: {
                              htmlID: 'u_content_text_3',
                              htmlClassNames: 'u_content_text'
                            },
                            color: '#666666',
                            textAlign: 'center',
                            lineHeight: '140%',
                            text: '<p style="font-size: 12px; line-height: 140%;">© 2026 Your Company. All rights reserved.</p>'
                          }
                        }
                      ],
                      values: {
                        backgroundColor: '#f5f5f5',
                        padding: '0px',
                        _meta: {
                          htmlID: 'u_column_3',
                          htmlClassNames: 'u_column'
                        }
                      }
                    }
                  ],
                  values: {
                    columns: false,
                    backgroundColor: '',
                    columnsBackgroundColor: '',
                    padding: '0px',
                    _meta: {
                      htmlID: 'u_row_3',
                      htmlClassNames: 'u_row'
                    }
                  }
                }
              ],
              values: {
                backgroundColor: '#f9f9f9',
                backgroundImage: {
                  url: '',
                  fullWidth: true,
                  repeat: false,
                  center: true,
                  cover: false
                },
                contentWidth: '600px',
                fontFamily: {
                  label: 'Arial',
                  value: 'arial,helvetica,sans-serif'
                },
                _meta: {
                  htmlID: 'u_body',
                  htmlClassNames: 'u_body'
                }
              }
            }
          });
        });

        // HTMLをエクスポート
        function getEmailHTML() {
          return new Promise((resolve, reject) => {
            emailEditor.exportHtml(function(data) {
              const { html } = data;
              if (!html || html.trim() === '') {
                reject(new Error('HTMLが空です'));
              } else {
                resolve(html);
              }
            });
          });
        }

        // プレビュー機能
        async function previewEmail() {
          try {
            const html = await getEmailHTML();
            const previewWindow = window.open('', 'preview', 'width=800,height=600,scrollbars=yes');
            if (previewWindow) {
              previewWindow.document.write(html);
              previewWindow.document.close();
            } else {
              showStatus('ポップアップがブロックされました。ポップアップを許可してください。', 'error');
            }
          } catch (error) {
            showStatus('プレビューエラー: ' + error.message, 'error');
          }
        }

        // メール送信
        async function sendEmail() {
          const to = document.getElementById('to').value;
          const subject = document.getElementById('subject').value;

          if (!to || !subject) {
            showStatus('宛先と件名を入力してください。', 'error');
            return;
          }

          // メールアドレスの簡易バリデーション
          const emailRegex = /^[^\\s@]+@[^\\s@]+\\.[^\\s@]+$/;
          if (!emailRegex.test(to)) {
            showStatus('有効なメールアドレスを入力してください。', 'error');
            return;
          }

          try {
            showStatus('メールを送信しています...', 'success');
            const html = await getEmailHTML();

            if (!html || html.trim() === '') {
              showStatus('メール本文が空です。', 'error');
              return;
            }

            const response = await fetch('/api/send', {
              method: 'POST',
              headers: {
                'Content-Type': 'application/json',
              },
              body: JSON.stringify({
                to,
                subject,
                html
              })
            });

            const result = await response.json();

            if (response.ok) {
              showStatus(\`メールが正常に送信されました！\${result.messageId ? ' (ID: ' + result.messageId + ')' : ''}\`, 'success');
            } else {
              showStatus('エラー: ' + (result.error || 'メール送信に失敗しました'), 'error');
            }
          } catch (error) {
            showStatus('送信エラー: ' + error.message, 'error');
          }
        }

        function showStatus(message, type) {
          const statusDiv = document.getElementById('status');
          statusDiv.textContent = message;
          statusDiv.className = 'status ' + type;
          statusDiv.style.display = 'block';

          if (type === 'success' && !message.includes('送信しています')) {
            setTimeout(() => {
              statusDiv.style.display = 'none';
            }, 5000);
          }
        }
      </script>
    </body>
    </html>
  `);
});

// メール送信APIエンドポイント
app.post('/api/send', async (c) => {
  try {
    const { to, subject, html } = await c.req.json();

    if (!to || !subject || !html) {
      return c.json({ error: '必須パラメータが不足しています' }, 400);
    }

    const smtpFrom = c.env.SMTP_FROM;
    if (!smtpFrom) {
      return c.json({
        error: 'SMTP_FROM環境変数が設定されていません',
        info: 'メール送信元アドレスを設定してください'
      }, 500);
    }

    // メール送信プロバイダーの自動検出または指定
    const provider = c.env.EMAIL_PROVIDER || 'auto';
    let result;

    if (provider === 'resend' || (provider === 'auto' && c.env.RESEND_API_KEY)) {
      if (!c.env.RESEND_API_KEY) {
        return c.json({ error: 'RESEND_API_KEYが設定されていません' }, 500);
      }
      result = await sendEmailViaResend(
        { to, subject, html },
        c.env.RESEND_API_KEY,
        smtpFrom
      );
    } else if (provider === 'sendgrid' || (provider === 'auto' && c.env.SENDGRID_API_KEY)) {
      if (!c.env.SENDGRID_API_KEY) {
        return c.json({ error: 'SENDGRID_API_KEYが設定されていません' }, 500);
      }
      result = await sendEmailViaSendGrid(
        { to, subject, html },
        c.env.SENDGRID_API_KEY,
        smtpFrom
      );
    } else if (provider === 'mailgun' || (provider === 'auto' && c.env.MAILGUN_API_KEY)) {
      if (!c.env.MAILGUN_API_KEY || !c.env.MAILGUN_DOMAIN) {
        return c.json({ error: 'MAILGUN_API_KEYとMAILGUN_DOMAINが設定されていません' }, 500);
      }
      result = await sendEmailViaMailgun(
        { to, subject, html },
        c.env.MAILGUN_API_KEY,
        c.env.MAILGUN_DOMAIN,
        smtpFrom
      );
    } else {
      return c.json({
        error: 'メール送信プロバイダーが設定されていません',
        info: 'RESEND_API_KEY, SENDGRID_API_KEY, またはMAILGUN_API_KEYのいずれかを設定してください'
      }, 500);
    }

    if (result.success) {
      return c.json({
        success: true,
        message: 'メールが正常に送信されました',
        messageId: result.messageId
      });
    } else {
      return c.json({
        error: result.error || 'メール送信に失敗しました'
      }, 500);
    }
  } catch (error) {
    return c.json({
      error: 'メール送信エラー',
      details: error instanceof Error ? error.message : '不明なエラー'
    }, 500);
  }
});

// ヘルスチェック
app.get('/health', (c) => {
  return c.json({ status: 'ok', service: 'html-email-builder' });
});

export default app;
