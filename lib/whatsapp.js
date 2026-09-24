// WhatsApp Mesaj Olusturucu ve Gonderici Yardımcısı

export const VARSAYILAN_WHATSAPP_NUMARA = '905510657907';

export const numaraTemizle = (numara) => {
  if (!numara) return VARSAYILAN_WHATSAPP_NUMARA;
  const temiz = numara.replace(/[^0-9]/g, '');
  if (temiz.startsWith('0')) return '9' + temiz;
  if (!temiz.startsWith('90') && temiz.length === 10) return '90' + temiz;
  return temiz || VARSAYILAN_WHATSAPP_NUMARA;
};

// 1. ADİSYON / FİŞ METNİ OLUŞTURMA
export const adisyonWhatsappMetni = (data, tables = []) => {
  if (!data) return '';

  const masa = tables.find(t => t.id === data.tableId);
  const masaAdi = data.tableName || masa?.name || data.tableId || 'Masa';
  const fisNo = data.id || ('FIS_' + Date.now().toString().slice(-6));
  const tarihSaat = data.paidAt ? new Date(data.paidAt) : (data.openedAt ? new Date(data.openedAt) : new Date());
  
  const tarihStr = tarihSaat.toLocaleDateString('tr-TR');
  const saatStr = tarihSaat.toLocaleTimeString('tr-TR', { hour: '2-digit', minute: '2-digit' });

  const items = data.items || [];
  const subtotal = data.subtotal || items.reduce((acc, cur) => cur.status !== 'cancelled' ? acc + (cur.price * cur.quantity) : acc, 0);
  const discount = data.discount || 0;
  const total = data.totalPaid || data.total || Math.max(0, subtotal - discount);

  let metin = `🧾 *CAFE SIR - KAPANAN MASA / ADİSYON FİŞİ*\n`;
  metin += `-----------------------------------\n`;
  metin += `📍 *Masa:* ${masaAdi}\n`;
  metin += `👤 *Garson:* ${data.waiterName || 'Garson'}\n`;
  metin += `📅 *Tarih:* ${tarihStr} | ⏰ *Saat:* ${saatStr}\n`;
  metin += `🆔 *Fiş No:* ${fisNo}\n`;
  metin += `-----------------------------------\n\n`;
  metin += `📋 *SİPARİŞ DETAYLARI:*\n`;

  items.forEach(item => {
    const isIptal = item.status === 'cancelled';
    if (isIptal) {
      metin += `❌ ~${item.quantity}x ${item.name} (~${item.price * item.quantity} TL) - İptal~\n`;
    } else {
      const tutar = item.isComplimentary ? 'İKRAM (0 TL)' : `${item.price * item.quantity} TL`;
      metin += `• *${item.quantity}x ${item.name}* - ${tutar}\n`;
      if (item.note) {
        metin += `   └ *Not:* _${item.note}_\n`;
      }
    }
  });

  metin += `\n-----------------------------------\n`;
  metin += `💵 *Ara Toplam:* ${subtotal} TL\n`;
  if (discount > 0) {
    metin += `🏷️ *İndirim / İkram:* -${discount} TL\n`;
  }
  metin += `💰 *GENEL TOPLAM:* *${total} TL*\n`;

  if (data.paymentType || data.paymentMethod) {
    const odeme = (data.paymentType || data.paymentMethod) === 'nakit' ? '💵 Nakit' : '💳 Kredi Kartı';
    metin += `💳 *Ödeme Tipi:* ${odeme}\n`;
  }

  if (data.customerName) {
    metin += `👤 *Müşteri:* ${data.customerName}\n`;
  }

  metin += `-----------------------------------\n`;
  metin += `✨ _CAFE SIR - Sırrı Lezzetinde Gizli..._ ☕`;

  return metin;
};

// 2. GÜN SONU Z-RAPORU METNİ OLUŞTURMA
export const zRaporuWhatsappMetni = (zRaporu) => {
  if (!zRaporu) return '';

  const zNo = zRaporu.zNo || zRaporu.id || 'Z-RAPORU';
  const tarihStr = zRaporu.date || new Date().toLocaleDateString('tr-TR');
  const saatStr = new Date(zRaporu.closedAt || Date.now()).toLocaleTimeString('tr-TR', { hour: '2-digit', minute: '2-digit' });

  let metin = `📊 *CAFE SIR - GÜN SONU Z-RAPORU BELGESİ*\n`;
  metin += `-----------------------------------\n`;
  metin += `🆔 *Rapor No:* ${zNo}\n`;
  metin += `📅 *Tarih:* ${tarihStr} | ⏰ *Kapanış Saat:* ${saatStr}\n`;
  metin += `-----------------------------------\n\n`;

  metin += `💰 *FİNANSAL CİRO ÖZETİ:*\n`;
  metin += `🏆 *TOPLAM CİRO:* *${zRaporu.totalSales || zRaporu.toplamCiro || 0} TL*\n`;
  metin += `💵 *Nakit Tahsilat:* ${zRaporu.nakit || zRaporu.nakitToplam || 0} TL\n`;
  metin += `💳 *Kredi Kartı:* ${(zRaporu.kart || 0) + (zRaporu.yemek || 0) + (zRaporu.veresiye || 0)} TL\n`;
  if (zRaporu.indirim || zRaporu.toplamIndirim) {
    metin += `🏷️ *Toplam İndirim:* -${zRaporu.indirim || zRaporu.toplamIndirim || 0} TL\n`;
  }
  metin += `📝 *Toplam Fiş / İşlem Sayısı:* ${zRaporu.transactionCount || zRaporu.islemSayisi || 0} Adet\n\n`;

  const urunler = zRaporu.itemsBreakdown || zRaporu.urunDetaylari || [];
  if (urunler.length > 0) {
    metin += `📦 *SATILAN ÜRÜNLER DÖKÜMÜ:*\n`;
    urunler.slice(0, 15).forEach((u, i) => {
      metin += `${i + 1}. *${u.name}*: ${u.count} Adet (${u.amount || 0} TL)\n`;
    });
    if (urunler.length > 15) {
      metin += `... ve ${urunler.length - 15} çeşit ürün daha.\n`;
    }
  }

  if (zRaporu.note) {
    metin += `\n💬 *Not:* ${zRaporu.note}\n`;
  }

  metin += `-----------------------------------\n`;
  metin += `✅ _Gün sonu kasası başarıyla kapatılmış ve arşivlenmiştir._`;

  return metin;
};

// 3. ÖN YÜZ WHATSAPP LİNKİ İLE GÖNDERME
export const whatsappMesajGonder = (metin, hedefNumara = VARSAYILAN_WHATSAPP_NUMARA) => {
  if (!metin) return;
  const numara = numaraTemizle(hedefNumara);
  const encodedText = encodeURIComponent(metin);
  const waUrl = `https://api.whatsapp.com/send?phone=${numara}&text=${encodedText}`;
  
  if (typeof window !== 'undefined') {
    window.open(waUrl, '_blank');
  }
};

// 4. KENDİ BOTUNUZA OTOMATİK ARKA PLAN GÖNDERİMİ (CUSTOM BOT ENTEGRASYONU)
export const ozelBotaOtomatikGonder = async ({ botUrl, botToken, numara, event, metin, payload = {} }) => {
  if (!botUrl || !metin) return false;
  const targetNumber = numaraTemizle(numara || VARSAYILAN_WHATSAPP_NUMARA);

  try {
    const res = await fetch(botUrl, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        ...(botToken ? { 'Authorization': `Bearer ${botToken}` } : {})
      },
      body: JSON.stringify({
        event: event || 'notification',
        phone: targetNumber,
        to: targetNumber,
        message: metin,
        data: payload,
        sentAt: new Date().toISOString()
      }),
      signal: AbortSignal.timeout(5000)
    });
    console.log(`[BOT-OTE-SENDER] Bot yanit verdi: ${res.status}`);
    return res.ok;
  } catch (err) {
    console.log('[BOT-OTE-SENDER-HATA]', err.message);
    return false;
  }
};
