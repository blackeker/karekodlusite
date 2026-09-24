import { NextResponse } from 'next/server';
import { posOku, posYaz } from '../../../../lib/posDb';
import { menuOku } from '../../../../lib/db';
import { adisyonWhatsappMetni, ozelBotaOtomatikGonder } from '../../../../lib/whatsapp';

export async function POST(istek) {
  try {
    const govde = await istek.json();
    const { islem, tableId, paymentType, amountPaid, discountAmount, discountNote, customerName } = govde;
    const pos = await posOku();

    if (islem === 'odeme_al') {
      if (!tableId) {
        return NextResponse.json({ basarili: false, mesaj: 'Masa seçilmedi' }, { status: 400 });
      }

      const order = pos.orders[tableId];
      if (!order) {
        return NextResponse.json({ basarili: false, mesaj: 'Bu masada ödenek adisyon bulunamadı' }, { status: 400 });
      }

      const indirim = parseFloat(discountAmount || 0);
      const nihaiTutar = Math.max(0, (order.subtotal || 0) - indirim);
      const simdi = new Date().toISOString();

      
      const islemKaydi = {
        id: 'trx_' + Date.now(),
        orderId: order.id,
        tableId,
        tableName: pos.tables.find(t => t.id === tableId)?.name || tableId,
        waiterName: order.waiterName || 'Garson',
        paymentType: paymentType || 'nakit', 
        subtotal: order.subtotal,
        discount: indirim,
        discountNote: discountNote || '',
        totalPaid: amountPaid ? parseFloat(amountPaid) : nihaiTutar,
        changeGiven: amountPaid ? Math.max(0, parseFloat(amountPaid) - nihaiTutar) : 0,
        customerName: customerName || '',
        items: order.items,
        timestamp: simdi
      };

      if (!pos.transactions) pos.transactions = [];
      pos.transactions.unshift(islemKaydi);

      
      delete pos.orders[tableId];

      pos.tables = pos.tables.map(t => {
        if (t.id === tableId) {
          return { ...t, status: 'empty', total: 0 };
        }
        return t;
      });

      await posYaz(pos);

      // Kendi WhatsApp Botunuza Otomatik Arka Plan Adisyon Fişi Gönder
      try {
        const menu = await menuOku();
        const botUrl = menu?.restaurant?.botUrl;
        const botToken = menu?.restaurant?.botToken;
        const targetNum = menu?.restaurant?.whatsapp || '905510657907';
        if (botUrl) {
          const metin = adisyonWhatsappMetni(islemKaydi, pos.tables);
          ozelBotaOtomatikGonder({ botUrl, botToken, numara: targetNum, event: 'receipt', metin, payload: islemKaydi }).catch(() => {});
        }
      } catch (err) {}

      return NextResponse.json({
        basarili: true,
        mesaj: 'Hesap kapatıldı ve ödeme alındı',
        transaction: islemKaydi,
        tables: pos.tables,
        orders: pos.orders
      });
    }

    if (islem === 'parcali_odeme') {
      if (!tableId || !amountPaid || parseFloat(amountPaid) <= 0) {
        return NextResponse.json({ basarili: false, mesaj: 'Ödenecek tutar geçersiz' }, { status: 400 });
      }

      const order = pos.orders[tableId];
      if (!order) {
        return NextResponse.json({ basarili: false, mesaj: 'Masa adisyonu bulunamadı' }, { status: 400 });
      }

      const paidVal = parseFloat(amountPaid);
      const simdi = new Date().toISOString();

      
      const islemKaydi = {
        id: 'trx_part_' + Date.now(),
        orderId: order.id,
        tableId,
        tableName: pos.tables.find(t => t.id === tableId)?.name || tableId,
        waiterName: order.waiterName || 'Garson',
        paymentType: paymentType || 'nakit',
        subtotal: paidVal,
        discount: 0,
        totalPaid: paidVal,
        isPartial: true,
        timestamp: simdi
      };

      if (!pos.transactions) pos.transactions = [];
      pos.transactions.unshift(islemKaydi);

      
      const yeniTotal = Math.max(0, order.total - paidVal);
      order.total = yeniTotal;
      pos.orders[tableId] = order;

      if (yeniTotal === 0) {
        
        delete pos.orders[tableId];
        pos.tables = pos.tables.map(t => {
          if (t.id === tableId) return { ...t, status: 'empty', total: 0 };
          return t;
        });
      } else {
        pos.tables = pos.tables.map(t => {
          if (t.id === tableId) return { ...t, total: yeniTotal };
          return t;
        });
      }

      await posYaz(pos);
      return NextResponse.json({
        basarili: true,
        mesaj: `Parçalı ödeme (${paidVal} TL) alındı. Kalan: ${yeniTotal} TL`,
        transaction: islemKaydi,
        tables: pos.tables,
        orders: pos.orders
      });
    }

    return NextResponse.json({ basarili: false, mesaj: 'Geçersiz işlem' }, { status: 400 });
  } catch (hata) {
    return NextResponse.json({ basarili: false, mesaj: 'Sunucu hatası' }, { status: 500 });
  }
}

