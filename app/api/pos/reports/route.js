import { NextResponse } from 'next/server';
import { posOku, posYaz } from '../../../../lib/posDb';

export async function GET() {
  try {
    const pos = await posOku();
    const transactions = pos.transactions || [];

    // Bugünün başlangıcı
    const bugunStr = new Date().toISOString().split('T')[0];

    const bugunkuIslemler = transactions.filter(t => t.timestamp && t.timestamp.startsWith(bugunStr));

    let nakitToplam = 0;
    let kartToplam = 0;
    let yemekKartiToplam = 0;
    let veresiyeToplam = 0;
    let toplamIndirim = 0;
    let urunSatisMiktari = {};

    bugunkuIslemler.forEach(t => {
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
            urunSatisMiktari[key] = (urunSatisMiktari[key] || 0) + (item.quantity || 1);
          }
        });
      }
    });

    const toplamCiro = nakitToplam + kartToplam + yemekKartiToplam + veresiyeToplam;

    // En çok satan ilk 5 ürün
    const cokSatanlar = Object.entries(urunSatisMiktari)
      .map(([name, count]) => ({ name, count }))
      .sort((a, b) => b.count - a.count)
      .slice(0, 5);

    return NextResponse.json({
      basarili: true,
      rapor: {
        tarih: bugunStr,
        islemSayisi: bugunkuIslemler.length,
        toplamCiro,
        nakitToplam,
        kartToplam,
        yemekKartiToplam,
        veresiyeToplam,
        toplamIndirim,
        cokSatanlar,
        aktifMasaSayisi: Object.keys(pos.orders || {}).length
      },
      islemler: bugunkuIslemler,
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
      const bugunStr = new Date().toISOString().split('T')[0];
      const transactions = pos.transactions || [];
      const bugunkuIslemler = transactions.filter(t => t.timestamp && t.timestamp.startsWith(bugunStr));

      let nakit = 0, kart = 0, yemek = 0, veresiye = 0, indirim = 0;
      bugunkuIslemler.forEach(t => {
        const paid = parseFloat(t.totalPaid || 0);
        indirim += parseFloat(t.discount || 0);
        if (t.paymentType === 'nakit') nakit += paid;
        else if (t.paymentType === 'kredi_karti') kart += paid;
        else if (t.paymentType === 'yemek_karti') yemek += paid;
        else if (t.paymentType === 'veresiye') veresiye += paid;
        else nakit += paid;
      });

      const zRaporu = {
        id: 'z_' + Date.now(),
        date: bugunStr,
        closedAt: new Date().toISOString(),
        totalSales: nakit + kart + yemek + veresiye,
        nakit,
        kart,
        yemek,
        veresiye,
        indirim,
        transactionCount: bugunkuIslemler.length,
        note: note || 'Gün sonu Z Raporu kapatıldı'
      };

      if (!pos.z_reports) pos.z_reports = [];
      pos.z_reports.unshift(zRaporu);

      pos.register = {
        status: 'open',
        openedAt: new Date().toISOString(),
        openingBalance: pos.register?.openingBalance || 1000
      };

      await posYaz(pos);
      return NextResponse.json({ basarili: true, mesaj: 'Z-Raporu oluşturuldu ve gün kapatıldı', zRaporu });
    }

    return NextResponse.json({ basarili: false, mesaj: 'Geçersiz işlem' }, { status: 400 });
  } catch (hata) {
    return NextResponse.json({ basarili: false, mesaj: 'Sunucu hatası' }, { status: 500 });
  }
}

