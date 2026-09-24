import nodemailer from 'nodemailer';

export const epostaHTMLOlustur = ({ baslik, icerikMetni, tarihStr }) => {
  return `
    <!DOCTYPE html>
    <html>
      <head>
        <meta charset="utf-8">
        <style>
          body { font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif; background-color: #f4f4f5; color: #18181b; padding: 20px; }
          .container { max-width: 600px; margin: 0 auto; background: #ffffff; border-radius: 16px; padding: 24px; border: 1px solid #e4e4e7; }
          .header { text-align: center; padding-bottom: 16px; border-bottom: 2px dashed #e4e4e7; }
          .header h1 { margin: 0; color: #09090b; font-size: 22px; letter-spacing: 2px; }
          .header p { margin: 4px 0 0; color: #71717a; font-size: 12px; }
          .content { padding: 20px 0; font-family: monospace; white-space: pre-wrap; font-size: 13px; line-height: 1.6; color: #27272a; background: #fafafa; padding: 16px; border-radius: 12px; border: 1px solid #f4f4f5; }
          .footer { text-align: center; padding-top: 16px; border-top: 1px solid #e4e4e7; font-size: 11px; color: #a1a1aa; }
        </style>
      </head>
      <body>
        <div class="container">
          <div class="header">
            <h1>CAFE SIR</h1>
            <p>Rapor & Fiş E-Posta Yedeği • ${tarihStr || new Date().toLocaleDateString('tr-TR')}</p>
          </div>
          <h3>${baslik || 'Belge Yedeği'}</h3>
          <div class="content">${icerikMetni}</div>
          <div class="footer">
            <p>Bu e-posta CAFE SIR Kasa & POS Otomasyonu tarafından otomatik gönderilmiştir.</p>
          </div>
        </div>
      </body>
    </html>
  `;
};

// Mail Gönderme Fonksiyonu (SMTP)
export async function epostaGonder({ aliciEmail, konu, icerikMetni, smtpConfig = {} }) {
  if (!aliciEmail || !icerikMetni) return false;

  const host = smtpConfig.smtpHost || process.env.SMTP_HOST;
  const port = parseInt(smtpConfig.smtpPort || process.env.SMTP_PORT || '587', 10);
  const user = smtpConfig.smtpUser || process.env.SMTP_USER;
  const pass = smtpConfig.smtpPass || process.env.SMTP_PASS;

  if (!host || !user || !pass) {
    console.log('[EMAIL-HATA] SMTP Ayarları eksik.');
    return false;
  }

  try {
    const transporter = nodemailer.createTransport({
      host,
      port,
      secure: port === 465,
      auth: { user, pass },
      tls: { rejectUnauthorized: false }
    });

    const mailOptions = {
      from: `"CAFE SIR POS" <${user}>`,
      to: aliciEmail,
      subject: konu,
      text: icerikMetni,
      html: epostaHTMLOlustur({ baslik: konu, icerikMetni })
    };

    const info = await transporter.sendMail(mailOptions);
    console.log('[EMAIL-BAŞARILI]', info.messageId);
    return true;
  } catch (err) {
    console.log('[EMAIL-HATA]', err.message);
    return false;
  }
}
