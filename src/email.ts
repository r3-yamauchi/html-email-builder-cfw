/**
 * メール送信ユーティリティ
 *
 * Resend API を使用したメール送信機能
 * 他のメール送信サービス（SendGrid, Mailgun等）にも対応可能
 */

export interface EmailOptions {
  to: string;
  subject: string;
  html: string;
  from?: string;
}

/**
 * Resend APIを使用してメールを送信
 */
export async function sendEmailViaResend(
  options: EmailOptions,
  apiKey: string,
  defaultFrom: string
): Promise<{ success: boolean; messageId?: string; error?: string }> {
  try {
    const response = await fetch('https://api.resend.com/emails', {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${apiKey}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        from: options.from || defaultFrom,
        to: options.to,
        subject: options.subject,
        html: options.html,
      }),
    });

    const data = await response.json();

    if (!response.ok) {
      return {
        success: false,
        error: data.message || 'メール送信に失敗しました',
      };
    }

    return {
      success: true,
      messageId: data.id,
    };
  } catch (error) {
    return {
      success: false,
      error: error instanceof Error ? error.message : '不明なエラー',
    };
  }
}

/**
 * SendGrid APIを使用してメールを送信
 */
export async function sendEmailViaSendGrid(
  options: EmailOptions,
  apiKey: string,
  defaultFrom: string
): Promise<{ success: boolean; messageId?: string; error?: string }> {
  try {
    const response = await fetch('https://api.sendgrid.com/v3/mail/send', {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${apiKey}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        personalizations: [
          {
            to: [{ email: options.to }],
          },
        ],
        from: { email: options.from || defaultFrom },
        subject: options.subject,
        content: [
          {
            type: 'text/html',
            value: options.html,
          },
        ],
      }),
    });

    if (!response.ok) {
      const data = await response.json();
      return {
        success: false,
        error: data.errors?.[0]?.message || 'メール送信に失敗しました',
      };
    }

    return {
      success: true,
      messageId: response.headers.get('X-Message-Id') || undefined,
    };
  } catch (error) {
    return {
      success: false,
      error: error instanceof Error ? error.message : '不明なエラー',
    };
  }
}

/**
 * Mailgun APIを使用してメールを送信
 */
export async function sendEmailViaMailgun(
  options: EmailOptions,
  apiKey: string,
  domain: string,
  defaultFrom: string
): Promise<{ success: boolean; messageId?: string; error?: string }> {
  try {
    const formData = new FormData();
    formData.append('from', options.from || defaultFrom);
    formData.append('to', options.to);
    formData.append('subject', options.subject);
    formData.append('html', options.html);

    const response = await fetch(`https://api.mailgun.net/v3/${domain}/messages`, {
      method: 'POST',
      headers: {
        'Authorization': `Basic ${btoa(`api:${apiKey}`)}`,
      },
      body: formData,
    });

    const data = await response.json();

    if (!response.ok) {
      return {
        success: false,
        error: data.message || 'メール送信に失敗しました',
      };
    }

    return {
      success: true,
      messageId: data.id,
    };
  } catch (error) {
    return {
      success: false,
      error: error instanceof Error ? error.message : '不明なエラー',
    };
  }
}
