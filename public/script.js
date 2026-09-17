let menuData = null;
let currentItems = [];
let activeCategory = 'all';

// DOM Elemanları
const restaurantName = document.getElementById('restaurant-name');
const restaurantSlogan = document.getElementById('restaurant-slogan');
const restaurantAddress = document.getElementById('restaurant-address');
const restaurantPhone = document.getElementById('restaurant-phone');
const categoriesList = document.getElementById('categories-list');
const menuGrid = document.getElementById('menu-grid');
const randomCard = document.getElementById('random-card');
const searchInput = document.getElementById('search-input');
const currentCategoryTitle = document.getElementById('current-category-title');

const shuffleBtn = document.getElementById('shuffle-btn');
const randomSortBtn = document.getElementById('random-sort-btn');
const qrBtn = document.getElementById('qr-btn');
const qrModal = document.getElementById('qr-modal');
const closeModal = document.getElementById('close-modal');
const qrImg = document.getElementById('qr-img');
const qrUrlDisplay = document.getElementById('qr-url-display');

// Sayfa yüklendiğinde çalışacak ana fonksiyon
document.addEventListener('DOMContentLoaded', () => {
  fetchMenuData();
  setupEventListeners();
});

// JSON verilerini çek
async function fetchMenuData() {
  try {
    const response = await fetch('/api/menu');
    if (!response.ok) {
      // Fallback local fetch
      const fallbackResponse = await fetch('data/menu.json');
      menuData = await fallbackResponse.json();
    } else {
      menuData = await response.json();
    }
    initSite();
  } catch (error) {
    console.error('Menü verisi yüklenirken hata oluştu:', error);
    menuGrid.innerHTML = `<p style="color: red;">Menü verisi yüklenemedi. Lütfen sayfayı yenileyin.</p>`;
  }
}

// Siteye verileri aktar
function initSite() {
  // Restoran bilgileri
  restaurantName.textContent = menuData.restaurant.name;
  restaurantSlogan.textContent = menuData.restaurant.slogan;
  restaurantAddress.textContent = menuData.restaurant.address;
  restaurantPhone.textContent = menuData.restaurant.phone;

  // Kategorileri render et
  renderCategories(menuData.categories);

  // Başlangıçta ürünleri rastgele karıştırarak başla
  currentItems = [...menuData.items];
  shuffleArray(currentItems);

  // Rastgele Günün Önerisini Seç
  renderRandomHighlight();

  // Menüyü Ekrana Bas
  renderMenu(currentItems);
}

// Fisher-Yates Shuffle Algoritması (Diziyi rastgele karıştırır)
function shuffleArray(array) {
  for (let i = array.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [array[i], array[j]] = [array[j], array[i]];
  }
  return array;
}

// Kategorileri Ekrana Çizme
function renderCategories(categories) {
  const catButtonsHTML = categories.map(cat => `
    <button class="cat-btn" data-cat="${cat.id}">
      ${cat.icon} ${cat.name}
    </button>
  `).join('');
  
  categoriesList.innerHTML = `<button class="cat-btn active" data-cat="all">✨ Tümü</button>` + catButtonsHTML;

  // Kategori tıklama olayları
  document.querySelectorAll('.cat-btn').forEach(btn => {
    btn.addEventListener('click', (e) => {
      document.querySelectorAll('.cat-btn').forEach(b => b.classList.remove('active'));
      const targetBtn = e.currentTarget;
      targetBtn.classList.add('active');
      
      activeCategory = targetBtn.getAttribute('data-cat');
      filterAndRenderMenu();
    });
  });
}

// Rastgele Öneri Kartını Oluşturma
function renderRandomHighlight() {
  if (!menuData || !menuData.items.length) return;
  const randomIndex = Math.floor(Math.random() * menuData.items.length);
  const item = menuData.items[randomIndex];

  randomCard.innerHTML = `
    <img src="${item.image}" alt="${item.name}" class="random-card-img" onerror="this.src='https://images.unsplash.com/photo-1546069901-ba9599a7e63c?auto=format&fit=crop&w=500&q=80'">
    <div class="random-card-body">
      <span class="random-badge">🎲 Günün Sürpriz Önerisi</span>
      <h3 class="random-card-title">${item.name}</h3>
      <p class="random-card-desc">${item.description}</p>
      <div class="random-card-price">${item.price} TL</div>
    </div>
  `;
}

// Menü Ürünlerini Ekrana Basma
function renderMenu(items) {
  if (items.length === 0) {
    menuGrid.innerHTML = `
      <div style="grid-column: 1/-1; text-align: center; padding: 40px; color: var(--text-muted);">
        Aramanıza veya seçilen kategoriye uygun ürün bulunamadı. 😔
      </div>
    `;
    return;
  }

  menuGrid.innerHTML = items.map(item => `
    <div class="menu-card">
      <div class="menu-card-img-wrap">
        <img src="${item.image}" alt="${item.name}" class="menu-card-img" loading="lazy" onerror="this.src='https://images.unsplash.com/photo-1546069901-ba9599a7e63c?auto=format&fit=crop&w=500&q=80'">
        <div class="menu-tags">
          ${(item.tags || []).map(tag => `<span class="tag">${tag}</span>`).join('')}
        </div>
      </div>
      <div class="menu-card-body">
        <h3 class="menu-card-title">${item.name}</h3>
        <p class="menu-card-desc">${item.description}</p>
        <div class="menu-card-footer">
          <span class="price">${item.price} TL</span>
        </div>
      </div>
    </div>
  `).join('');
}

// Filtreleme ve Arama Mantığı
function filterAndRenderMenu() {
  const searchTerm = searchInput.value.toLowerCase().trim();

  let filtered = menuData.items.filter(item => {
    const matchesCategory = activeCategory === 'all' || item.category === activeCategory;
    const matchesSearch = item.name.toLowerCase().includes(searchTerm) || 
                          item.description.toLowerCase().includes(searchTerm);
    return matchesCategory && matchesSearch;
  });

  // Başlığı güncelle
  if (activeCategory === 'all') {
    currentCategoryTitle.textContent = 'Tüm Menü (Rastgele Sıralı)';
  } else {
    const catObj = menuData.categories.find(c => c.id === activeCategory);
    currentCategoryTitle.textContent = `${catObj ? catObj.name : activeCategory} Kategorisi`;
  }

  renderMenu(filtered);
}

// Event Listener'lar
function setupEventListeners() {
  // Yeniden Karıştır Butonu
  shuffleBtn.addEventListener('click', () => {
    renderRandomHighlight();
  });

  // Arama Girişi
  searchInput.addEventListener('input', () => {
    filterAndRenderMenu();
  });

  // QR Modal Aç/Kapa
  qrBtn.addEventListener('click', () => {
    const currentUrl = window.location.href;
    qrUrlDisplay.textContent = currentUrl;
    // Google Chart API veya QuickChart API ile ücretsiz anlık QR Kod üret
    qrImg.src = `https://api.qrserver.com/v1/create-qr-code/?size=200x200&data=${encodeURIComponent(currentUrl)}`;
    qrModal.classList.add('open');
  });

  closeModal.addEventListener('click', () => {
    qrModal.classList.remove('open');
  });

  window.addEventListener('click', (e) => {
    if (e.target === qrModal) {
      qrModal.classList.remove('open');
    }
  });
}
