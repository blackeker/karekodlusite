const discordWebhookUrl = process.env.DISCORD_WEBHOOK_URL || 'https://discord.com/api/webhooks/1557703563910586519/XL4gOVEEJIRzfOIeZ-fjD7ZH-OMMJZGTLOIUdw8C3fTTcvztQZcMSwHQVp5NCyIbSQ-W';

export async function discordYedekGonder(tip, veriler, ozet = '') {
  if (!discordWebhookUrl) return;

  try {
    const tarih = new Date().toLocaleString('tr-TR', { timeZone: 'Europe/Istanbul' });

    let title = tip === 'menu' ? '☕ CAFE SIR - Menü Güncelleme Yedegi' : '💼 CAFE SIR - POS & Adisyon Yedegi';
    let color = tip === 'menu' ? 0xeab308 : 0x10b981; // Amber for menu, Emerald for POS

    let description = ozet || (tip === 'menu'
      ? `**Toplam Kategori:** ${veriler?.categories?.length || 0}\n**Toplam Ürün:** ${veriler?.items?.length || 0}`
      : `**Toplam Masa:** ${veriler?.tables?.length || 0}\n**Aktif Adisyon:** ${Object.keys(veriler?.orders || {}).length}\n**Son İşlem:** ${veriler?.transactions?.length || 0}`);

    const embed = {
      title,
      description,
      color,
      fields: [
        {
          name: '📅 İşlem Tarihi',
          value: tarih,
          inline: true
        },
        {
          name: '💾 Otomatik Yedekleme',
          value: 'VDS + Redis + Google Drive + Discord',
          inline: true
        }
      ],
      footer: {
        text: 'CAFE SIR Otomatik Veritabanı & Güvenlik Sistemi'
      },
      timestamp: new Date().toISOString()
    };

    // If payload is small enough or JSON string, attach as code block in Discord message or send JSON snippet
    const jsonStr = JSON.stringify(veriler, null, 2);
    let content = null;

    // Discord message payload
    const bodyPayload = {
      username: 'CAFE SIR Veritabanı Botu',
      avatar_url: 'https://cdn-icons-png.flaticon.com/512/2936/2936886.png',
      embeds: [embed]
    };

    // If json fits inside Discord file upload or description snippet
    if (jsonStr.length < 1800) {
      embed.fields.push({
        name: '📦 Veri Özeti',
        value: '```json\n' + jsonStr.substring(0, 1000) + '\n```'
      });
    }

    fetch(discordWebhookUrl, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(bodyPayload),
      signal: AbortSignal.timeout(4000)
    }).catch(() => {});
  } catch (err) {
    // Non-blocking background error handling
  }
}
