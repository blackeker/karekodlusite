import { NextResponse } from 'next/server';
import { posOku, posYaz } from '../../../../lib/posDb';
import { menuOku } from '../../../../lib/db';
import { zRaporuWhatsappMetni, ozelBotaOtomatikGonder } from '../../../../lib/whatsapp';
import { arkaPlanEmailGonder } from '../../../../lib/email';

export async function GET(istek) {
  try {
    const { searchParams } = new URL(istek.url);
    const seciliTarih = searchParams.get('tarih');

    const pos = await posOku();
    const transactions = pos.transactions || [];

    const simdi = new Date();
    const bugunStr = simdi.toISOString().split('T')[0];
    const hedefTarih = seciliTarih || bugunStr;

    const hedefIslemler = transactions.filter(t => t.timestamp && t.timestamp.startsWith(hedefTarih));

    let nakitToplam = 0;
    let kartToplam = 0;
    let yemekKartiToplam = 0;
    let veresiyeToplam = 0;
    let toplamIndirim = 0;
    let urunSatisMiktari = {};

    hedefIslemler.forEach(t => {
      const paid = parseFloat(t.totalPaid || 0);
      toplamIndirim += parseFloat(t.discount || 0);

      if (t.paymentType === 'nakit') nakitToplam += paid;
      else if (t.paymentType === 'kredi_karti') kartToplam += paid;
      else if (t.paymentType === 'yemek_karti') yemekKartiToplam += paid;
      else if (t.paymentType === 'veresiye') veresiyeToplam += paid;
      else nakitToplam += paid;

      if (t.items && Array.isArray(t.items)) {
        t.items.forEach(item => {
          if (item.status !== 'cancelled') {
            const key = item.name;
            const q = item.quantity || 1;
            const p = parseFloat(item.price || 0) * q;
            if (!urunSatisMiktari[key]) {
              urunSatisMiktari[key] = { count: 0, amount: 0 };
            }
            urunSatisMiktari[key].count += q;
            urunSatisMiktari[key].amount += p;
          }
        });
      }
    });

    const toplamCiro = nakitToplam + kartToplam + yemekKartiToplam + veresiyeToplam;

    const urunDetaylari = Object.entries(urunSatisMiktari)
      .map(([name, data]) => ({ name, count: data.count, amount: data.amount }))
      .sort((a, b) => b.count - a.count);

    return NextResponse.json({
      basarili: true,
      rapor: {
        tarih: hedefTarih,
        islemSayisi: hedefIslemler.length,
        toplamCiro,
        nakitToplam,
        kartToplam,
        yemekKartiToplam,
        veresiyeToplam,
        toplamIndirim,
        urunDetaylari,
        cokSatanlar: urunDetaylari.slice(0, 5),
        aktifMasaSayisi: Object.keys(pos.orders || {}).length
      },
      islemler: hedefIslemler,
      zReports: pos.z_reports || []
    });
  } catch (hata) {
    return NextResponse.json({ basarili: false, mesaj: 'Rapor üretilemedi' }, { status: 500 });
  }
}

export async function POST(istek) {
  try {
    const govde = await istek.json();
    const { islem, note } = govde;
    const pos = await posOku();

    if (islem === 'z_kapat') {
      const simdi = new Date();
      const bugunStr = simdi.toISOString().split('T')[0];
      const transactions = pos.transactions || [];
      const bugunkuIslemler = transactions.filter(t => t.timestamp && t.timestamp.startsWith(bugunStr));

      let nakit = 0, kart = 0, yemek = 0, veresiye = 0, indirim = 0;
      let urunSatisMiktari = {};

      bugunkuIslemler.forEach(t => {
        const paid = parseFloat(t.totalPaid || 0);
        indirim += parseFloat(t.discount || 0);
        if (t.paymentType === 'nakit') nakit += paid;
        else if (t.paymentType === 'kredi_karti') kart += paid;
        else if (t.paymentType === 'yemek_karti') yemek += paid;
        else if (t.paymentType === 'veresiye') veresiye += paid;
        else nakit += paid;

        if (t.items && Array.isArray(t.items)) {
          t.items.forEach(item => {
            if (item.status !== 'cancelled') {
              const key = item.name;
              const q = item.quantity || 1;
              const p = parseFloat(item.price || 0) * q;
              if (!urunSatisMiktari[key]) {
                urunSatisMiktari[key] = { count: 0, amount: 0 };
              }
              urunSatisMiktari[key].count += q;
              urunSatisMiktari[key].amount += p;
            }
          });
        }
      });

      const zNo = `Z-${bugunStr.replace(/-/g, '')}-${String((pos.z_reports?.length || 0) + 1).padStart(3, '0')}`;
      const urunDetaylari = Object.entries(urunSatisMiktari)
        .map(([name, data]) => ({ name, count: data.count, amount: data.amount }))
        .sort((a, b) => b.count - a.count);

      const zRaporu = {
        id: 'z_' + Date.now(),
        zNo,
        date: bugunStr,
        closedAt: simdi.toISOString(),
        totalSales: nakit + kart + yemek + veresiye,
        nakit,
        kart,
        yemek,
        veresiye,
        indirim,
        transactionCount: bugunkuIslemler.length,
        itemsBreakdown: urunDetaylari,
        note: note || 'Gün sonu Z Raporu başarıyla kapatıldı'
      };

      if (!pos.z_reports) pos.z_reports = [];
      pos.z_reports.unshift(zRaporu);

      pos.register = {
        status: 'open',
        openedAt: simdi.toISOString(),
        openingBalance: pos.register?.openingBalance || 1000
      };

      await posYaz(pos);

      // Kendi WhatsApp Botunuza Otomatik Arka Plan Z-Raporu Bildirimi Gönder
      try {
        const menu = await menuOku();
        const botUrl = menu?.restaurant?.botUrl;
        const botToken = menu?.restaurant?.botToken;
        const targetNum = menu?.restaurant?.whatsapp || '905510657907';
        if (botUrl) {
          const metin = zRaporuWhatsappMetni(zRaporu);
          ozelBotaOtomatikGonder({ botUrl, botToken, numara: targetNum, event: 'z_report', metin, payload: zRaporu }).catch(() => {});
        }
      } catch (err) {}

      return NextResponse.json({ basarili: true, mesaj: 'Z-Raporu oluşturuldu ve gün kapatıldı', zRaporu });
    }

    return NextResponse.json({ basarili: false, mesaj: 'Geçersiz işlem' }, { status: 400 });
  } catch (hata) {
    return NextResponse.json({ basarili: false, mesaj: 'Sunucu hatası' }, { status: 500 });
  }
}
