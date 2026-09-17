let adminSifre = '';
let menuVerisi = null;

// DOM Elemanları
const girisModali = document.getElementById('admin-giris-modali');
const girisFormu = document.getElementById('giris-formu');
const sifreGirdisi = document.getElementById('admin-sifre-girdisi');
const girisHataMetni = document.getElementById('giris-hata-metni');

const adminPanelIcerik = document.getElementById('admin-panel-icerik');
const oturumKapatBtn = document.getElementById('oturum-kapat-btn');

// Formlar & Tablolar
const mekanBilgiFormu = document.getElementById('mekan-bilgi-formu');
const mekanAdiInput = document.getElementById('mekan-adi');
const mekanSloganiInput = document.getElementById('mekan-slogani');
const mekanTelefonuInput = document.getElementById('mekan-telefonu');
const mekanAdresiInput = document.getElementById('mekan-adresi');

const kategoriEkleFormu = document.getElementById('kategori-ekle-formu');
const katIdInput = document.getElementById('kat-id');
const katAdiInput = document.getElementById('kat-adi');
const katIkonInput = document.getElementById('kat-ikon');
const kategorilerListeAlani = document.getElementById('kategoriler-liste-alani');

const urunFormu = document.getElementById('urun-formu');
const urunFormBaslik = document.getElementById('urun-form-baslik');
const duzenlananUrunIdInput = document.getElementById('duzenlanan-urun-id');
const urunAdiInput = document.getElementById('urun-adi');
const urunKategoriSelect = document.getElementById('urun-kategori');
const urunFiyatInput = document.getElementById('urun-fiyat');
const urunGorselInput = document.getElementById('urun-gorsel');
const urunEtiketlerInput = document.getElementById('urun-etiketler');
const urunKaydetBtn = document.getElementById('urun-kaydet-btn');
const formSifirlaBtn = document.getElementById('form-sifirla-btn');

const urunlerTabloGovdesi = document.getElementById('urunler-tablo-govdesi');
const sifreDegistirFormu = document.getElementById('sifre-degistir-formu');
const yeniSifreGirdisi = document.getElementById('yeni-sifre-girdisi');
const toastBildirim = document.getElementById('toast-bildirim');

document.addEventListener('DOMContentLoaded', () => {
  setupAdminEvents();
});

// Bildirim Göster (Toast)
function bildirimGoster(mesaj) {
  toastBildirim.textContent = mesaj;
  toastBildirim.style.display = 'block';
  setTimeout(() => {
    toastBildirim.style.display = 'none';
  }, 3000);
}

// Olay Dinleyicileri
function setupAdminEvents() {
  // Giriş Yap
  girisFormu.addEventListener('submit', async (e) => {
    e.preventDefault();
    const girilenSifre = sifreGirdisi.value;
    
    try {
      const yanıt = await fetch('/api/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ sifre: girilenSifre })
      });
      const sonuc = await yanıt.json();

      if (sonuc.basarili) {
        adminSifre = girilenSifre;
        girisModali.classList.remove('open');
        girisModali.style.display = 'none';
        adminPanelIcerik.style.display = 'block';
        await verileriYukle();
        bildirimGoster('Yönetim paneline hoş geldiniz!');
      } else {
        girisHataMetni.textContent = sonuc.mesaj || 'Hatalı şifre!';
        girisHataMetni.style.display = 'block';
      }
    } catch (hata) {
      girisHataMetni.textContent = 'Sunucuya bağlanılamadı.';
      girisHataMetni.style.display = 'block';
    }
  });

  // Çıkış Yap
  oturumKapatBtn.addEventListener('click', () => {
    adminSifre = '';
    adminPanelIcerik.style.display = 'none';
    girisModali.style.display = 'flex';
    girisModali.classList.add('open');
    sifreGirdisi.value = '';
  });

  // Mekan Bilgilerini Kaydet
  mekanBilgiFormu.addEventListener('submit', (e) => {
    e.preventDefault();
    menuVerisi.restaurant.name = mekanAdiInput.value;
    menuVerisi.restaurant.slogan = mekanSloganiInput.value;
    menuVerisi.restaurant.phone = mekanTelefonuInput.value;
    menuVerisi.restaurant.address = mekanAdresiInput.value;
    sunucuyaKaydet('Mekan bilgileri güncellendi!');
  });

  // Kategori Ekle
  kategoriEkleFormu.addEventListener('submit', (e) => {
    e.preventDefault();
    const katId = katIdInput.value.trim().toLowerCase().replace(/\s+/g, '-');
    const katAdi = katAdiInput.value.trim();
    const katIkon = katIkonInput.value.trim();

    const mevcutKat = menuVerisi.categories.find(c => c.id === katId);
    if (mevcutKat) {
      alert('Bu ID ile zaten bir kategori var!');
      return;
    }

    menuVerisi.categories.push({ id: katId, name: katAdi, icon: katIkon });
    katIdInput.value = '';
    katAdiInput.value = '';
    katIkonInput.value = '';
    
    kategorileriRenderEt();
    kategoriSelectDoldur();
    sunucuyaKaydet('Yeni kategori eklendi!');
  });

  // Ürün Ekle / Düzenle
  urunFormu.addEventListener('submit', (e) => {
    e.preventDefault();
    const duzenlenenId = duzenlananUrunIdInput.value;
    const urunAdi = urunAdiInput.value.trim();
    const kategori = urunKategoriSelect.value;
    const fiyat = parseFloat(urunFiyatInput.value);
    const gorsel = urunGorselInput.value.trim();
    const etiketlerStr = urunEtiketlerInput.value.trim();
    const etiketler = etiketlerStr ? etiketlerStr.split(',').map(s => s.trim()) : [];

    if (duzenlenenId) {
      // Düzenle
      const urunIndex = menuVerisi.items.findIndex(i => i.id == duzenlenenId);
      if (urunIndex !== -1) {
        menuVerisi.items[urunIndex] = {
          id: parseInt(duzenlenenId),
          name: urunAdi,
          category: kategori,
          price: fiyat,
          image: gorsel,
          tags: etiketler
        };
      }
      formuSifirla();
      sunucuyaKaydet('Ürün güncellendi!');
    } else {
      // Yeni Ekle
      const yeniId = menuVerisi.items.length ? Math.max(...menuVerisi.items.map(i => i.id)) + 1 : 1;
      menuVerisi.items.push({
        id: yeniId,
        name: urunAdi,
        category: kategori,
        price: fiyat,
        image: gorsel,
        tags: etiketler
      });
      formuSifirla();
      sunucuyaKaydet('Yeni ürün menüye eklendi!');
    }
    urunleriTabloyaBas();
  });

  // Form Sıfırla
  formSifirlaBtn.addEventListener('click', formuSifirla);

  // Şifre Değiştir
  sifreDegistirFormu.addEventListener('submit', async (e) => {
    e.preventDefault();
    const yeniSifre = yeniSifreGirdisi.value;
    if (yeniSifre.length < 4) return;

    try {
      const yanıt = await fetch('/api/menu/guncelle', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          sifre: adminSifre,
          yeniVeri: menuVerisi,
          yeniSifre: yeniSifre
        })
      });
      const sonuc = await yanıt.json();

      if (sonuc.basarili) {
        adminSifre = yeniSifre;
        yeniSifreGirdisi.value = '';
        bildirimGoster('Yönetici şifreniz başarıyla değiştirildi!');
      } else {
        alert(sonuc.mesaj || 'Şifre güncellenemedi.');
      }
    } catch (error) {
      alert('Sunucu hatası.');
    }
  });
}

// Verileri Yükle
async function verileriYukle() {
  const yanıt = await fetch('/api/menu');
  menuVerisi = await yanıt.json();

  // Mekan bilgilerini doldur
  if (menuVerisi.restaurant) {
    mekanAdiInput.value = menuVerisi.restaurant.name || '';
    mekanSloganiInput.value = menuVerisi.restaurant.slogan || '';
    mekanTelefonuInput.value = menuVerisi.restaurant.phone || '';
    mekanAdresiInput.value = menuVerisi.restaurant.address || '';
  }

  kategorileriRenderEt();
  kategoriSelectDoldur();
  urunleriTabloyaBas();
}

// Kategorileri Render Et
function kategorileriRenderEt() {
  kategorilerListeAlani.innerHTML = menuVerisi.categories.map((kat, index) => `
    <div style="display: flex; justify-content: space-between; align-items: center; padding: 10px; border-bottom: 1px solid var(--kenarlik);">
      <div>
        <strong>${kat.icon} ${kat.name}</strong> <span style="font-size: 0.8rem; color: var(--metin-soluk);">(${kat.id})</span>
      </div>
      <div>
        <button onclick="kategoriSil('${kat.id}')" class="kucuk-buton buton-sil">Sil</button>
      </div>
    </div>
  `).join('');
}

// Kategori Select Kutusu Doldur
function kategoriSelectDoldur() {
  urunKategoriSelect.innerHTML = menuVerisi.categories.map(cat => `
    <option value="${cat.id}">${cat.icon} ${cat.name}</option>
  `).join('');
}

// Kategori Sil
window.kategoriSil = function(katId) {
  if (!confirm('Bu kategoriyi silmek istediğinizden emin misiniz?')) return;
  menuVerisi.categories = menuVerisi.categories.filter(c => c.id !== katId);
  kategorileriRenderEt();
  kategoriSelectDoldur();
  sunucuyaKaydet('Kategori silindi!');
};

// Ürünleri Tabloya Bas
function urunleriTabloyaBas() {
  urunlerTabloGovdesi.innerHTML = menuVerisi.items.map(urun => {
    const katObj = menuVerisi.categories.find(c => c.id === urun.category);
    const katAdi = katObj ? `${katObj.icon} ${katObj.name}` : urun.category;

    return `
      <tr>
        <td><img src="${urun.image}" class="gorsel-onizleme" onerror="this.src='https://images.unsplash.com/photo-1546069901-ba9599a7e63c?auto=format&fit=crop&w=100&q=80'"></td>
        <td><strong>${urun.name}</strong></td>
        <td>
          <select onchange="urunKategoriDegistir(${urun.id}, this.value)" style="padding: 4px; border-radius: 6px; font-size: 0.8rem;">
            ${menuVerisi.categories.map(c => `<option value="${c.id}" ${c.id === urun.category ? 'selected' : ''}>${c.icon} ${c.name}</option>`).join('')}
          </select>
        </td>
        <td><strong>${urun.price} TL</strong></td>
        <td>${(urun.tags || []).map(t => `<span class="etiket" style="color: #333; background: #e2e8f0; margin-right: 3px;">${t}</span>`).join('')}</td>
        <td>
          <button onclick="urunDuzenle(${urun.id})" class="kucuk-buton buton-duzenle">Düzenle</button>
          <button onclick="urunSil(${urun.id})" class="kucuk-buton buton-sil">Sil</button>
        </td>
      </tr>
    `;
  }).join('');
}

// Ürün Kategori Değiştir (Başka Menüye / Kategoriye Taşıma)
window.urunKategoriDegistir = function(urunId, yeniKategoriId) {
  const urun = menuVerisi.items.find(i => i.id == urunId);
  if (urun) {
    urun.category = yeniKategoriId;
    sunucuyaKaydet(`"${urun.name}" başka kategoriye taşındı!`);
  }
};

// Ürün Düzenle
window.urunDuzenle = function(urunId) {
  const urun = menuVerisi.items.find(i => i.id == urunId);
  if (!urun) return;

  duzenlananUrunIdInput.value = urun.id;
  urunAdiInput.value = urun.name;
  urunKategoriSelect.value = urun.category;
  urunFiyatInput.value = urun.price;
  urunGorselInput.value = urun.image;
  urunEtiketlerInput.value = (urun.tags || []).join(', ');

  urunFormBaslik.textContent = '✏️ Ürün Düzenle: ' + urun.name;
  urunKaydetBtn.textContent = '💾 Değişiklikleri Kaydet';
  formSifirlaBtn.style.display = 'inline-block';
  
  window.scrollTo({ top: urunFormu.offsetTop - 100, behavior: 'smooth' });
};

// Formu Sıfırla
function formuSifirla() {
  duzenlananUrunIdInput.value = '';
  urunAdiInput.value = '';
  urunFiyatInput.value = '';
  urunGorselInput.value = '';
  urunEtiketlerInput.value = '';

  urunFormBaslik.textContent = '➕ Yeni Yemek / İçecek Ekle';
  urunKaydetBtn.textContent = '💾 Ürünü Kaydet';
  formSifirlaBtn.style.display = 'none';
}

// Ürün Sil
window.urunSil = function(urunId) {
  if (!confirm('Bu ürünü menüden silmek istediğinizden emin misiniz?')) return;
  menuVerisi.items = menuVerisi.items.filter(i => i.id != urunId);
  urunleriTabloyaBas();
  sunucuyaKaydet('Ürün silindi!');
};

// Sunucuya Değişiklikleri Kaydet
async function sunucuyaKaydet(mesaj = 'Değişiklikler kaydedildi!') {
  try {
    const yanıt = await fetch('/api/menu/guncelle', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        sifre: adminSifre,
        yeniVeri: menuVerisi
      })
    });
    const sonuc = await yanıt.json();

    if (sonuc.basarili) {
      bildirimGoster(mesaj);
      urunleriTabloyaBas();
    } else {
      alert(sonuc.mesaj || 'Kaydetme hatası.');
    }
  } catch (error) {
    alert('Sunucu ile iletişim kurulamadı.');
  }
}

