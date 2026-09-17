let menuVerisi = null;
let mevcutUrunler = [];
let aktifKategori = 'all';

// DOM Elemanları
const restoranAdi = document.getElementById('restoran-adi');
const restoranSlogani = document.getElementById('restoran-slogani');
const restoranAdresi = document.getElementById('restoran-adresi');
const restoranTelefonu = document.getElementById('restoran-telefonu');
const kategorilerListesi = document.getElementById('kategoriler-listesi');
const menuIzgarasi = document.getElementById('menu-izgarasi');
const aramaGirdisi = document.getElementById('arama-girdisi');
const mevcutKategoriBasligi = document.getElementById('mevcut-kategori-basligi');

const karekodButonu = document.getElementById('karekod-butonu');
const karekodModali = document.getElementById('karekod-modali');
const modalKapatButonu = document.getElementById('modal-kapat');
const karekodGorseli = document.getElementById('karekod-gorseli');
const karekodUrlGostergesi = document.getElementById('karekod-url-gostergesi');

const gizliLogoTetikleyici = document.getElementById('gizli-logo-tetikleyici');
const gizliFooterTetikleyici = document.getElementById('gizli-footer-tetikleyici');

let tiklamaSayisi = 0;
let tiklamaZamanlayici = null;

// Sayfa yüklendiğinde çalışacak ana fonksiyon
document.addEventListener('DOMContentLoaded', () => {
  menuVerisiniCek();
  olayDinleyicileriniKur();
});

// JSON verilerini çek
async function menuVerisiniCek() {
  try {
    const yanıt = await fetch('/api/menu');
    if (!yanıt.ok) {
      const yedekYanıt = await fetch('data/menu.json');
      menuVerisi = await yedekYanıt.json();
    } else {
      menuVerisi = await yanıt.json();
    }
    siteyiBaslat();
  } catch (hata) {
    console.error('Menü verisi yüklenirken hata oluştu:', hata);
    if (menuIzgarasi) {
      menuIzgarasi.innerHTML = `<p style="color: red; text-align: center;">Menü verisi yüklenemedi. Lütfen sayfayı yenileyin.</p>`;
    }
  }
}

// Siteye verileri aktar
function siteyiBaslat() {
  if (!menuVerisi) return;

  // Restoran bilgileri
  if (restoranAdi && menuVerisi.restaurant.name) restoranAdi.textContent = menuVerisi.restaurant.name;
  if (restoranSlogani && menuVerisi.restaurant.slogan) restoranSlogani.textContent = menuVerisi.restaurant.slogan;
  if (restoranAdresi && menuVerisi.restaurant.address) restoranAdresi.textContent = menuVerisi.restaurant.address;
  if (restoranTelefonu && menuVerisi.restaurant.phone) restoranTelefonu.textContent = menuVerisi.restaurant.phone;

  // Kategorileri render et
  if (kategorilerListesi && menuVerisi.categories) {
    kategorileriEkranaBas(menuVerisi.categories);
  }

  // Başlangıçta ürünleri yerleştir
  if (menuVerisi.items) {
    mevcutUrunler = [...menuVerisi.items];
  }

  // Menüyü Ekrana Bas
  if (menuIzgarasi) {
    menuyuEkranaBas(mevcutUrunler);
  }
}

// Kategorileri Ekrana Çizme
function kategorileriEkranaBas(kategoriler) {
  if (!kategorilerListesi) return;

  const kategoriButonlariHTML = kategoriler.map(kategori => `
    <button class="cat-btn" data-cat="${kategori.id}">
      ${kategori.icon} ${kategori.name}
    </button>
  `).join('');
  
  kategorilerListesi.innerHTML = `<button class="cat-btn aktif" data-cat="all">✨ Tümü</button>` + kategoriButonlariHTML;

  // Kategori tıklama olayları
  document.querySelectorAll('.cat-btn').forEach(buton => {
    buton.addEventListener('click', (olay) => {
      document.querySelectorAll('.cat-btn').forEach(b => b.classList.remove('aktif'));
      const hedefButon = olay.currentTarget;
      hedefButon.classList.add('aktif');
      
      aktifKategori = hedefButon.getAttribute('data-cat');
      menuyuFiltreleVeEkranaBas();
    });
  });
}

// Menü Ürünlerini Ekrana Basma
function menuyuEkranaBas(urunler) {
  if (!menuIzgarasi) return;

  if (!urunler || urunler.length === 0) {
    menuIzgarasi.innerHTML = `
      <div style="grid-column: 1/-1; text-align: center; padding: 40px; color: var(--metin-soluk);">
        Aramanıza veya seçilen kategoriye uygun ürün bulunamadı. ☕
      </div>
    `;
    return;
  }

  menuIzgarasi.innerHTML = urunler.map(urun => `
    <div class="menu-karti">
      <div class="menu-karti-gorsel-sarici">
        <img src="${urun.image}" alt="${urun.name}" class="menu-karti-gorsel" loading="lazy" onerror="this.src='https://images.unsplash.com/photo-1546069901-ba9599a7e63c?auto=format&fit=crop&w=500&q=80'">
        <div class="menu-etiketleri">
          ${(urun.tags || []).map(etiket => `<span class="etiket">${etiket}</span>`).join('')}
        </div>
      </div>
      <div class="menu-karti-govde">
        <h3 class="menu-karti-baslik">${urun.name}</h3>
        <div class="menu-karti-altlik">
          <span class="fiyat">${urun.price} TL</span>
        </div>
      </div>
    </div>
  `).join('');
}

// Filtreleme ve Arama Mantığı
function menuyuFiltreleVeEkranaBas() {
  if (!menuVerisi || !menuVerisi.items) return;
  const arananMetin = aramaGirdisi ? aramaGirdisi.value.toLowerCase().trim() : '';

  let filtrelenenler = menuVerisi.items.filter(urun => {
    const kategoriEslesti = aktifKategori === 'all' || urun.category === aktifKategori;
    const aramaEslesti = urun.name.toLowerCase().includes(arananMetin);
    return kategoriEslesti && aramaEslesti;
  });

  // Başlığı güncelle
  if (mevcutKategoriBasligi) {
    if (aktifKategori === 'all') {
      mevcutKategoriBasligi.textContent = 'Tüm Menü';
    } else {
      const kategoriNesnesi = menuVerisi.categories ? menuVerisi.categories.find(k => k.id === aktifKategori) : null;
      mevcutKategoriBasligi.textContent = `${kategoriNesnesi ? kategoriNesnesi.name : aktifKategori}`;
    }
  }

  menuyuEkranaBas(filtrelenenler);
}

// Event Listener'lar
function olayDinleyicileriniKur() {
  // Arama Girişi
  if (aramaGirdisi) {
    aramaGirdisi.addEventListener('input', () => {
      menuyuFiltreleVeEkranaBas();
    });
  }

  // QR Modal Aç/Kapa
  if (karekodButonu && karekodModali && modalKapatButonu && karekodGorseli && karekodUrlGostergesi) {
    karekodButonu.addEventListener('click', () => {
      const mevcutAdres = window.location.href;
      karekodUrlGostergesi.textContent = mevcutAdres;
      karekodGorseli.src = `https://api.qrserver.com/v1/create-qr-code/?size=200x200&data=${encodeURIComponent(mevcutAdres)}`;
      karekodModali.classList.add('open');
    });

    modalKapatButonu.addEventListener('click', () => {
      karekodModali.classList.remove('open');
    });

    window.addEventListener('click', (olay) => {
      if (olay.target === karekodModali) {
        karekodModali.classList.remove('open');
      }
    });
  }

  // Gizli Admin Tetikleyici (Logo üzerine 3 hızlı tıklama)
  if (gizliLogoTetikleyici) {
    gizliLogoTetikleyici.addEventListener('click', () => {
      tiklamaSayisi++;
      clearTimeout(tiklamaZamanlayici);

      if (tiklamaSayisi >= 3) {
        window.location.href = '/admin';
        tiklamaSayisi = 0;
      } else {
        tiklamaZamanlayici = setTimeout(() => {
          tiklamaSayisi = 0;
        }, 1000);
      }
    });
  }

  // Gizli Admin Tetikleyici 2 (Footer altı gizli geçiş)
  if (gizliFooterTetikleyici) {
    gizliFooterTetikleyici.addEventListener('click', () => {
      window.location.href = '/admin';
    });
  }
}
