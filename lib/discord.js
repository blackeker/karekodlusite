const discordWebhookUrl = process.env.DISCORD_WEBHOOK_URL || 'https://discord.com/api/webhooks/1557703563910586519/XL4gOVEEJIRzfOIeZ-fjD7ZH-OMMJZGTLOIUdw8C3fTTcvztQZcMSwHQVp5NCyIbSQ-W';

export async function discordYedekGonder(tip, veriler, ozet = '') {
  if (!discordWebhookUrl) return;

  try {
    const tarih = new Date().toLocaleString('tr-TR', { timeZone: 'Europe/Istanbul' });

    let title = tip === 'menu' ? '☕ CAFE SIR - Menü Güncelleme Yedeği' : '💼 CAFE SIR - POS & Adisyon Yedeği';
    let color = tip === 'menu' ? 0xeab308 : 0x10b981; // Amber for menu, Emerald for POS

    const catCount = veriler?.categories?.length || 0;
    const itemCount = veriler?.items?.length || 0;
    
    // Anlaşılır ve şık kategori detay özeti
    let categoryDetails = '';
    if (tip === 'menu' && Array.isArray(veriler?.categories)) {
      categoryDetails = veriler.categories.map(c => {
        const cName = typeof c === 'string' ? c : (c.name || c.id);
        const cId = typeof c === 'string' ? c : c.id;
        const count = Array.isArray(veriler.items) ? veriler.items.filter(i => i.category === cId).length : 0;
        return `• **${cName}** (${count} ürün)`;
      }).slice(0, 10).join('\n');
    }

    let description = ozet || (tip === 'menu'
      ? `**Toplam Kategori:** ${catCount}\n**Toplam Ürün:** ${itemCount}\n\n**Kategori Detayları:**\n${categoryDetails}`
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
        },
        {
          name: '📎 Tam Veritabanı Yedeği',
          value: 'Ekteki `.json` dosyasını indirerek tam yedek verilerine erişebilirsiniz.',
          inline: false
        }
      ],
      footer: {
        text: 'CAFE SIR Otomatik Veritabanı & Güvenlik Sistemi'
      },
      timestamp: new Date().toISOString()
    };

    const jsonStr = JSON.stringify(veriler, null, 2);

    const bodyPayload = {
      username: 'CAFE SIR Veritabanı Botu',
      avatar_url: 'https://cdn-icons-png.flaticon.com/512/2936/2936886.png',
      embeds: [embed]
    };

    const formData = new FormData();
    formData.append('payload_json', JSON.stringify(bodyPayload));
    
    const timeFormatted = new Date().toISOString().slice(0,19).replace(/[:T]/g, '-');
    const fileName = `${tip}_yedek_${timeFormatted}.json`;
    const jsonBlob = new Blob([jsonStr], { type: 'application/json' });
    formData.append('files[0]', jsonBlob, fileName);

    fetch(discordWebhookUrl, {
      method: 'POST',
      body: formData,
      signal: AbortSignal.timeout(6000)
    }).catch(() => {});
  } catch (err) {
    // Non-blocking background error handling
  }
}

export async function discordSifreGonder(yeniSifre) {
  if (!discordWebhookUrl) return;

  try {
    const tarih = new Date().toLocaleString('tr-TR', { timeZone: 'Europe/Istanbul' });

    const embed = {
      title: '🔐 CAFE SIR - Yönetici Şifresi Güncellendi',
      description: `Yönetici paneli giriş şifresi başarıyla değiştirildi.`,
      color: 0xef4444, // Bright Red
      fields: [
        {
          name: '🔑 Yeni Admin Şifresi',
          value: `\`\`\`${yeniSifre}\`\`\``,
          inline: false
        },
        {
          name: '📅 İşlem Tarihi',
          value: tarih,
          inline: true
        },
        {
          name: '🛡️ Güvenlik Uyarısı',
          value: 'Lütfen bu yeni şifreyi yetkisiz kişilerle paylaşmayın.',
          inline: false
        }
      ],
      footer: {
        text: 'CAFE SIR Otomatik Güvenlik ve Şifre Bildirim Sistemi'
      },
      timestamp: new Date().toISOString()
    };

    const bodyPayload = {
      username: 'CAFE SIR Güvenlik Botu',
      avatar_url: 'https://cdn-icons-png.flaticon.com/512/3064/3064155.png',
      embeds: [embed]
    };

    fetch(discordWebhookUrl, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(bodyPayload),
      signal: AbortSignal.timeout(4000)
    }).catch(() => {});
  } catch (err) {}
}


