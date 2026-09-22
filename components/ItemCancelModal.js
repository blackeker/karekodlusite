'use client';

import { useState } from 'react';
import { X, Trash2, Gift, Edit3, AlertTriangle, Check } from 'lucide-react';

const HIZLI_SEBEPLER = [
  'Müşteri Vazgeçti',
  'Hatalı Sipariş Girişi',
  'Mutfakta / Barda Tükendi',
  'Gecikme Sebebiyle İptal',
  'Zayi / Kusurlu Ürün',
  'Masadan Ayrıldı'
];

export default function ItemCancelModal({
  item,
  tableId,
  tableName,
  onClose,
  onCancelSuccess,
  onIkramSuccess,
  onNoteUpdateSuccess
}) {
  const [seciliSebep, setSeciliSebep] = useState(HIZLI_SEBEPLER[0]);
  const [ozelSebep, setOzelSebep] = useState('');
  const [miktar, setMiktar] = useState(1);
  const [duzenleNot, setDuzenleNot] = useState(item?.note || '');
  const [yukleniyor, setYukleniyor] = useState(false);

  if (!item) return null;

  const toplamAdet = item.quantity || 1;

  // İptal İşlemi
  const handleIptal = async (tamamiMi = false) => {
    setYukleniyor(true);
    const sebep = ozelSebep.trim() || seciliSebep;
    const iptalEdilecekAdet = tamamiMi ? toplamAdet : miktar;

    try {
      const cev = await fetch('/api/pos/orders', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          islem: 'urun_iptal',
          tableId,
          itemId: item.uniqueId,
          cancelReason: sebep,
          cancelQuantity: iptalEdilecekAdet
        })
      });
      const veri = await cev.json();
      if (veri.basarili) {
        if (onCancelSuccess) onCancelSuccess(veri);
        onClose();
      } else {
        alert(veri.mesaj || 'İptal edilemedi');
      }
    } catch (hata) {
      alert('Bağlantı hatası');
    } finally {
      setYukleniyor(false);
    }
  };

  // İkram Durumu Değiştirme
  const handleIkram = async () => {
    setYukleniyor(true);
    try {
      const cev = await fetch('/api/pos/orders', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          islem: 'urun_ikram',
          tableId,
          itemId: item.uniqueId
        })
      });
      const veri = await cev.json();
      if (veri.basarili) {
        if (onIkramSuccess) onIkramSuccess(veri);
        onClose();
      } else {
        alert(veri.mesaj || 'İşlem başarısız');
      }
    } catch (hata) {
      alert('Bağlantı hatası');
    } finally {
      setYukleniyor(false);
    }
  };

  // Not Güncelleme
  const handleNotGuncelle = async () => {
    setYukleniyor(true);
    try {
      const cev = await fetch('/api/pos/orders', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          islem: 'kalem_not_guncelle',
          tableId,
          itemId: item.uniqueId,
          newNote: duzenleNot.trim()
        })
      });
      const veri = await cev.json();
      if (veri.basarili) {
        if (onNoteUpdateSuccess) onNoteUpdateSuccess(veri);
        onClose();
      } else {
        alert(veri.mesaj || 'Not güncellenemedi');
      }
    } catch (hata) {
      alert('Bağlantı hatası');
    } finally {
      setYukleniyor(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 backdrop-blur-sm p-4 overflow-y-auto">
      <div className="bg-stone-900 border border-stone-800 rounded-3xl p-5 max-w-md w-full shadow-2xl space-y-4 my-auto">
        
        {/* Başlık */}
        <div className="flex items-center justify-between pb-3 border-b border-stone-800">
          <div className="flex items-center space-x-2">
            <AlertTriangle className="w-5 h-5 text-rose-500" />
            <div>
              <h3 className="font-black text-white text-sm">Kalem Düzenle & İptal Et</h3>
              <p className="text-[11px] text-stone-400">{tableName || 'Masa'}</p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1 text-stone-400 hover:text-white rounded-lg transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Seçili Ürün Kartı */}
        <div className="bg-stone-950 p-3.5 rounded-2xl border border-stone-800 flex items-center justify-between">
          <div>
            <h4 className="font-extrabold text-white text-sm">{item.name}</h4>
            <p className="text-xs text-stone-400">
              Mevcut Adet: <strong className="text-gold-400">{toplamAdet}</strong> • Birim Fiyat: <strong>{item.price} TL</strong>
            </p>
          </div>
          <div className="text-right">
            <span className="font-black text-base text-gold-400">
              {item.isComplimentary ? '0 TL (İKRAM)' : `${item.price * toplamAdet} TL`}
            </span>
          </div>
        </div>

        {/* İkram Butonu */}
        <div className="bg-purple-950/30 border border-purple-800/50 p-3 rounded-2xl flex items-center justify-between">
          <div>
            <span className="text-xs font-bold text-purple-200 block">
              {item.isComplimentary ? 'Ürün Şu Anda İkram' : 'Bu Ürünü İkram Yap'}
            </span>
            <span className="text-[10px] text-purple-400">
              {item.isComplimentary ? 'Normal ücretli kaleme döndür' : 'Fiyatı 0 TL olarak adisyonda kalsın'}
            </span>
          </div>
          <button
            onClick={handleIkram}
            disabled={yukleniyor}
            className="px-3 py-1.5 bg-purple-600 hover:bg-purple-700 text-white rounded-xl text-xs font-black transition-transform active:scale-95 flex items-center space-x-1"
          >
            <Gift className="w-3.5 h-3.5" />
            <span>{item.isComplimentary ? 'İkramı Kaldır' : 'İkram Et'}</span>
          </button>
        </div>

        {/* Kalem Notu Düzenleme */}
        <div className="space-y-1.5">
          <label className="text-[11px] font-bold text-stone-400 flex items-center space-x-1">
            <Edit3 className="w-3.5 h-3.5 text-gold-400" />
            <span>Sipariş Notunu Güncelle</span>
          </label>
          <div className="flex space-x-2">
            <input
              type="text"
              value={duzenleNot}
              onChange={(e) => setDuzenleNot(e.target.value)}
              placeholder="Örn: Az şekerli, buzsuz..."
              className="flex-1 px-3 py-2 bg-stone-950 border border-stone-800 rounded-xl text-xs text-white focus:outline-none focus:border-gold-500"
            />
            <button
              onClick={handleNotGuncelle}
              disabled={yukleniyor}
              className="px-3 py-2 bg-stone-800 hover:bg-stone-700 text-gold-400 font-bold text-xs rounded-xl transition-colors"
            >
              Kaydet
            </button>
          </div>
        </div>

        {/* İptal Bölümü */}
        <div className="pt-2 border-t border-stone-800 space-y-3">
          <div className="flex items-center justify-between">
            <label className="text-xs font-black text-rose-400 uppercase tracking-wider flex items-center space-x-1">
              <Trash2 className="w-3.5 h-3.5" />
              <span>İptal İşlemi</span>
            </label>

            {toplamAdet > 1 && (
              <div className="flex items-center space-x-1.5 bg-stone-950 px-2 py-1 rounded-xl border border-stone-800">
                <span className="text-[10px] text-stone-400">İptal Adedi:</span>
                <select
                  value={miktar}
                  onChange={(e) => setMiktar(parseInt(e.target.value, 10))}
                  className="bg-transparent text-white font-bold text-xs focus:outline-none cursor-pointer"
                >
                  {Array.from({ length: toplamAdet }, (_, i) => i + 1).map(n => (
                    <option key={n} value={n} className="bg-stone-900 text-white">
                      {n} Adet {n === toplamAdet ? '(Tamamı)' : ''}
                    </option>
                  ))}
                </select>
              </div>
            )}
          </div>

          {/* Hızlı Sebep Seçimi */}
          <div className="space-y-1.5">
            <span className="text-[10px] text-stone-400">Hızlı İptal Sebebi:</span>
            <div className="grid grid-cols-2 gap-1.5">
              {HIZLI_SEBEPLER.map(sebep => (
                <button
                  key={sebep}
                  onClick={() => {
                    setSeciliSebep(sebep);
                    setOzelSebep('');
                  }}
                  className={`px-2.5 py-1.5 rounded-xl text-[11px] font-bold text-left transition-all border ${
                    seciliSebep === sebep && !ozelSebep
                      ? 'bg-rose-950 border-rose-600 text-rose-200'
                      : 'bg-stone-950 border-stone-800 text-stone-400 hover:text-white'
                  }`}
                >
                  {sebep}
                </button>
              ))}
            </div>
          </div>

          {/* Özel İptal Sebebi */}
          <input
            type="text"
            value={ozelSebep}
            onChange={(e) => setOzelSebep(e.target.value)}
            placeholder="Başka bir sebep belirtmek için yazın..."
            className="w-full px-3 py-2 bg-stone-950 border border-stone-800 rounded-xl text-xs text-white focus:outline-none focus:border-rose-500"
          />

          {/* İptal Butonları */}
          <div className="flex space-x-2 pt-1">
            {toplamAdet > 1 && miktar < toplamAdet && (
              <button
                onClick={() => handleIptal(false)}
                disabled={yukleniyor}
                className="flex-1 py-2.5 bg-rose-900 hover:bg-rose-800 text-white font-extrabold rounded-xl text-xs transition-colors"
              >
                {miktar} Adedi İptal Et
              </button>
            )}

            <button
              onClick={() => handleIptal(true)}
              disabled={yukleniyor}
              className="flex-1 py-2.5 bg-rose-600 hover:bg-rose-700 text-white font-black rounded-xl text-xs transition-colors shadow-lg shadow-rose-600/20"
            >
              {toplamAdet > 1 && miktar < toplamAdet ? 'Tümünü İptal Et' : 'Kalemi İptal Et'}
            </button>
          </div>
        </div>

      </div>
    </div>
  );
}
