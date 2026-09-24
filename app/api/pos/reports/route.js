import { NextResponse } from 'next/server';
import { posOku, posYaz } from '../../../../lib/posDb';
import { menuOku } from '../../../../lib/db';
import { epostaGonder } from '../../../../lib/email';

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
    let toplamIndirim = 0;
    let urunSatisMiktari = {};

    hedefIslemler.forEach(t => {
      const paid = parseFloat(t.totalPaid || 0);
      toplamIndirim += parseFloat(t.discount || 0);

      if (t.paymentType === 'kredi_karti') {
        kartToplam += paid;
      } else {
        nakitToplam += paid;
      }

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

    const toplamCiro = nakitToplam + kartToplam;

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

      let nakit = 0, kart = 0, indirim = 0;
      let urunSatisMiktari = {};

      bugunkuIslemler.forEach(t => {
        const paid = parseFloat(t.totalPaid || 0);
        indirim += parseFloat(t.discount || 0);
        if (t.paymentType === 'kredi_karti') {
          kart += paid;
        } else {
          nakit += paid;
        }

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
        totalSales: nakit + kart,
        nakit,
        kart,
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

      // Otomatik Gmail Bildirimi Gönder
      try {
        const menu = await menuOku();
        const gmailAdresi = menu?.restaurant?.gmailAdresi;
        const gmailSifre = menu?.restaurant?.gmailSifre;
        const hedefEmail = menu?.restaurant?.aliciEmail || gmailAdresi;

        if (gmailAdresi && gmailSifre && hedefEmail) {
          let metin = `CAFE SIR - GÜN SONU Z-RAPORU (${zNo})\n`;
          metin += `-----------------------------------\n`;
          metin += `Tarih: ${bugunStr}\n`;
          metin += `TOPLAM CİRO: ${nakit + kart} TL\n`;
          metin += `Nakit Tahsilat: ${nakit} TL\n`;
          metin += `Kredi Kartı: ${kart} TL\n`;
          metin += `Toplam İndirim: ${indirim} TL\n`;
          metin += `İşlem Sayısı: ${bugunkuIslemler.length} Fiş\n`;

          epostaGonder({
            aliciEmail: hedefEmail,
            konu: `📊 CAFE SIR - Gün Sonu Z-Raporu (${zNo})`,
            icerikMetni: metin,
            smtpConfig: { gmailAdresi, gmailSifre }
          }).catch(() => {});
        }
      } catch (err) {}

      return NextResponse.json({ basarili: true, mesaj: 'Z-Raporu oluşturuldu ve gün kapatıldı', zRaporu });
    }

    return NextResponse.json({ basarili: false, mesaj: 'Geçersiz işlem' }, { status: 400 });
  } catch (hata) {
    return NextResponse.json({ basarili: false, mesaj: 'Sunucu hatası' }, { status: 500 });
  }
}
