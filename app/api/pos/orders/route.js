import { NextResponse } from 'next/server';
import { posOku, posYaz } from '../../../../lib/posDb';

export async function POST(istek) {
  try {
    const govde = await istek.json();
    const { 
      islem, 
      tableId, 
      items, 
      waiterName, 
      notes, 
      itemId, 
      status, 
      cancelReason, 
      cancelQuantity,
      newNote
    } = govde;

    const pos = await posOku();

    // 1. SİPARİŞ KAYDET / MUTFAĞA GÖNDER
    if (islem === 'siparis_kaydet') {
      if (!tableId || !items || !Array.isArray(items)) {
        return NextResponse.json({ basarili: false, mesaj: 'Geçersiz sipariş verisi' }, { status: 400 });
      }

      let order = pos.orders[tableId];
      const simdi = new Date().toISOString();

      if (!order) {
        order = {
          id: 'ord_' + Date.now(),
          tableId,
          waiterName: waiterName || 'Garson',
          openedAt: simdi,
          items: [],
          subtotal: 0,
          discount: 0,
          total: 0,
          status: 'active',
          notes: notes || ''
        };
      }

      // Yeni kalemleri işle veya mevcut kalemlerin adetlerini güncelle
      items.forEach(newItem => {
        const existingIndex = order.items.findIndex(
          i => i.id === newItem.id && i.note === (newItem.note || '') && i.status !== 'cancelled' && !i.isComplimentary
        );

        if (existingIndex > -1) {
          order.items[existingIndex].quantity += newItem.quantity || 1;
        } else {
          order.items.push({
            uniqueId: 'item_' + Date.now() + '_' + Math.random().toString(36).substring(2, 7),
            id: newItem.id,
            name: newItem.name,
            price: parseFloat(newItem.price),
            quantity: newItem.quantity || 1,
            category: newItem.category,
            note: newItem.note || '',
            status: 'kitchen_sent',
            sentAt: simdi,
            isComplimentary: false
          });
        }
      });

      // Toplam tutarları hesapla
      let subtotal = 0;
      order.items.forEach(item => {
        if (item.status !== 'cancelled') {
          subtotal += item.price * item.quantity;
        }
      });

      order.subtotal = subtotal;
      order.total = Math.max(0, subtotal - (order.discount || 0));
      if (notes !== undefined) order.notes = notes;

      pos.orders[tableId] = order;

      pos.tables = pos.tables.map(t => {
        if (t.id === tableId) {
          return { ...t, status: 'occupied', total: order.total };
        }
        return t;
      });

      await posYaz(pos);
      return NextResponse.json({
        basarili: true,
        mesaj: 'Sipariş mutfağa aktarıldı',
        order,
        tables: pos.tables,
        orders: pos.orders
      });
    }

    // 2. MUTFAK / SERVİS DURUM GÜNCELLEMESİ
    if (islem === 'durum_guncelle') {
      if (!tableId || !itemId || !status) {
        return NextResponse.json({ basarili: false, mesaj: 'Eksik parametre' }, { status: 400 });
      }

      const order = pos.orders[tableId];
      if (order && order.items) {
        order.items = order.items.map(item => {
          if (item.uniqueId === itemId) {
            return { ...item, status };
          }
          return item;
        });
        pos.orders[tableId] = order;
        await posYaz(pos);
      }

      return NextResponse.json({ basarili: true, mesaj: 'Durum güncellendi', orders: pos.orders });
    }

    // 3. ÜRÜN İPTALİ (TAM VEYA KISMİ ADET İPTALİ)
    if (islem === 'urun_iptal') {
      if (!tableId || !itemId) {
        return NextResponse.json({ basarili: false, mesaj: 'İptal için masa ve ürün gerekli' }, { status: 400 });
      }

      const order = pos.orders[tableId];
      if (order && order.items) {
        const itemIndex = order.items.findIndex(i => i.uniqueId === itemId);
        if (itemIndex > -1) {
          const hedefItem = order.items[itemIndex];
          const miktar = parseInt(cancelQuantity, 10);

          if (miktar && miktar > 0 && miktar < hedefItem.quantity) {
            // Kısmi iptal: mevcut kalemin adedini düşür, iptal edilen miktar kadar iptal satırı ekle
            hedefItem.quantity -= miktar;
            order.items.push({
              ...hedefItem,
              uniqueId: 'item_canc_' + Date.now() + '_' + Math.random().toString(36).substring(2, 6),
              quantity: miktar,
              status: 'cancelled',
              cancelReason: cancelReason || 'Kısmi Adet İptali',
              cancelledAt: new Date().toISOString()
            });
          } else {
            // Tam iptal
            hedefItem.status = 'cancelled';
            hedefItem.cancelReason = cancelReason || 'Garson İptali';
            hedefItem.cancelledAt = new Date().toISOString();
          }
        }

        // Yeniden hesapla
        let subtotal = 0;
        order.items.forEach(item => {
          if (item.status !== 'cancelled') {
            subtotal += item.price * item.quantity;
          }
        });
        order.subtotal = subtotal;
        order.total = Math.max(0, subtotal - (order.discount || 0));

        pos.orders[tableId] = order;

        pos.tables = pos.tables.map(t => {
          if (t.id === tableId) {
            return { ...t, total: order.total };
          }
          return t;
        });

        await posYaz(pos);
      }

      return NextResponse.json({ 
        basarili: true, 
        mesaj: 'Kalem iptal edildi', 
        order, 
        tables: pos.tables, 
        orders: pos.orders 
      });
    }

    // 4. İKRAM ET / İKRAMI GERİ AL (COMPLIMENTARY)
    if (islem === 'urun_ikram') {
      if (!tableId || !itemId) {
        return NextResponse.json({ basarili: false, mesaj: 'Masa ve ürün ID gerekli' }, { status: 400 });
      }

      const order = pos.orders[tableId];
      if (order && order.items) {
        order.items = order.items.map(item => {
          if (item.uniqueId === itemId && item.status !== 'cancelled') {
            const yeniIkramDurumu = !item.isComplimentary;
            if (yeniIkramDurumu) {
              return {
                ...item,
                isComplimentary: true,
                originalPrice: item.originalPrice || item.price,
                price: 0,
                note: (item.note ? item.note + ' • ' : '') + 'İKRAM'
              };
            } else {
              return {
                ...item,
                isComplimentary: false,
                price: item.originalPrice || item.price,
                note: (item.note || '').replace(' • İKRAM', '').replace('İKRAM', '').trim()
              };
            }
          }
          return item;
        });

        let subtotal = 0;
        order.items.forEach(item => {
          if (item.status !== 'cancelled') {
            subtotal += item.price * item.quantity;
          }
        });
        order.subtotal = subtotal;
        order.total = Math.max(0, subtotal - (order.discount || 0));

        pos.orders[tableId] = order;
        pos.tables = pos.tables.map(t => {
          if (t.id === tableId) return { ...t, total: order.total };
          return t;
        });

        await posYaz(pos);
      }

      return NextResponse.json({ 
        basarili: true, 
        mesaj: 'İkram durumu güncellendi', 
        order, 
        tables: pos.tables, 
        orders: pos.orders 
      });
    }

    // 5. KALEM NOTUNU GÜNCELLE
    if (islem === 'kalem_not_guncelle') {
      if (!tableId || !itemId) {
        return NextResponse.json({ basarili: false, mesaj: 'Masa ve ürün ID gerekli' }, { status: 400 });
      }

      const order = pos.orders[tableId];
      if (order && order.items) {
        order.items = order.items.map(item => {
          if (item.uniqueId === itemId) {
            return { ...item, note: newNote || '' };
          }
          return item;
        });
        pos.orders[tableId] = order;
        await posYaz(pos);
      }

      return NextResponse.json({ basarili: true, mesaj: 'Kalem notu güncellendi', orders: pos.orders });
    }

    // 6. MASAYI TAMAMEN İPTAL ET / SIFIRLA
    if (islem === 'masa_iptal') {
      if (!tableId) return NextResponse.json({ basarili: false, mesaj: 'Masa ID gerekli' }, { status: 400 });

      delete pos.orders[tableId];
      pos.tables = pos.tables.map(t => {
        if (t.id === tableId) {
          return { ...t, status: 'empty', total: 0 };
        }
        return t;
      });

      await posYaz(pos);
      return NextResponse.json({ 
        basarili: true, 
        mesaj: 'Masa siparişi tamamen iptal edildi', 
        tables: pos.tables, 
        orders: pos.orders 
      });
    }

    // 7. HESAP İSTENDİ
    if (islem === 'hesap_istendi') {
      if (!tableId) return NextResponse.json({ basarili: false, mesaj: 'Masa ID gerekli' }, { status: 400 });
      pos.tables = pos.tables.map(t => {
        if (t.id === tableId) {
          return { ...t, status: 'bill_requested' };
        }
        return t;
      });
      await posYaz(pos);
      return NextResponse.json({ basarili: true, mesaj: 'Hesap istendi olarak işaretlendi', tables: pos.tables });
    }

    return NextResponse.json({ basarili: false, mesaj: 'Geçersiz işlem' }, { status: 400 });
  } catch (hata) {
    return NextResponse.json({ basarili: false, mesaj: 'Sunucu hatası' }, { status: 500 });
  }
}
