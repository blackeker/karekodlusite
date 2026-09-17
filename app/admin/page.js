'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { Lock, Coffee, Plus, Trash2, Edit3, ArrowLeft, Key, Save, FolderPlus, CheckCircle2 } from 'lucide-react';

export default function AdminPage() {
  const router = useRouter();
  const [password, setPassword] = useState('');
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [authError, setAuthError] = useState('');

  const [menuData, setMenuData] = useState(null);
  const [toastMessage, setToastMessage] = useState('');

  // Cafe Info Form
  const [restaurantName, setRestaurantName] = useState('');
  const [restaurantSlogan, setRestaurantSlogan] = useState('');
  const [restaurantPhone, setRestaurantPhone] = useState('');
  const [restaurantAddress, setRestaurantAddress] = useState('');

  // Category Form
  const [newCatId, setNewCatId] = useState('');
  const [newCatName, setNewCatName] = useState('');
  const [newCatIcon, setNewCatIcon] = useState('☕');

  // Item Form
  const [editingItemId, setEditingItemId] = useState(null);
  const [itemName, setItemName] = useState('');
  const [itemCategory, setItemCategory] = useState('');
  const [itemPrice, setItemPrice] = useState('');
  const [itemImage, setItemImage] = useState('');
  const [itemTags, setItemTags] = useState('');

  // Password Update Form
  const [newPassword, setNewPassword] = useState('');

  const showToast = (msg) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(''), 3000);
  };

  const handleLogin = async (e) => {
    e.preventDefault();
    setAuthError('');
    try {
      const res = await fetch('/api/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ sifre: password }),
      });
      const data = await res.json();
      if (data.basarili) {
        setIsAuthenticated(true);
        loadMenuData();
        showToast('Yönetim paneline hoş geldiniz!');
      } else {
        setAuthError(data.mesaj || 'Hatalı şifre!');
      }
    } catch (err) {
      setAuthError('Sunucuya bağlanılamadı.');
    }
  };

  const loadMenuData = async () => {
    try {
      const res = await fetch('/api/menu');
      const data = await res.json();
      setMenuData(data);
      if (data.restaurant) {
        setRestaurantName(data.restaurant.name || '');
        setRestaurantSlogan(data.restaurant.slogan || '');
        setRestaurantPhone(data.restaurant.phone || '');
        setRestaurantAddress(data.restaurant.address || '');
      }
      if (data.categories && data.categories.length > 0) {
        setItemCategory(data.categories[0].id);
      }
    } catch (err) {
      console.error('Menü yüklenemedi:', err);
    }
  };

  const saveToServer = async (updatedData, msg = 'Değişiklikler kaydedildi!') => {
    try {
      const res = await fetch('/api/menu', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          sifre: password,
          yeniVeri: updatedData,
        }),
      });
      const data = await res.json();
      if (data.basarili) {
        setMenuData(updatedData);
        showToast(msg);
      } else {
        alert(data.mesaj || 'Kaydetme hatası.');
      }
    } catch (err) {
      alert('Sunucu iletişim hatası.');
    }
  };

  const handleSaveRestaurantInfo = (e) => {
    e.preventDefault();
    const updated = {
      ...menuData,
      restaurant: {
        name: restaurantName,
        slogan: restaurantSlogan,
        phone: restaurantPhone,
        address: restaurantAddress,
      },
    };
    saveToServer(updated, 'Kafe bilgileri güncellendi!');
  };

  const handleAddCategory = (e) => {
    e.preventDefault();
    if (!newCatId || !newCatName) return;
    const catId = newCatId.trim().toLowerCase().replace(/\s+/g, '-');
    
    if (menuData.categories.some((c) => c.id === catId)) {
      alert('Bu kategori ID zaten mevcut!');
      return;
    }

    const updated = {
      ...menuData,
      categories: [...menuData.categories, { id: catId, name: newCatName, icon: newCatIcon || '☕' }],
    };

    setNewCatId('');
    setNewCatName('');
    setNewCatIcon('☕');
    saveToServer(updated, 'Yeni kategori eklendi!');
  };

  const handleDeleteCategory = (catId) => {
    if (!confirm('Bu kategoriyi silmek istediğinizden emin misiniz?')) return;
    const updated = {
      ...menuData,
      categories: menuData.categories.filter((c) => c.id !== catId),
    };
    saveToServer(updated, 'Kategori silindi!');
  };

  const handleSaveItem = (e) => {
    e.preventDefault();
    const tagsArr = itemTags ? itemTags.split(',').map((t) => t.trim()).filter(Boolean) : [];
    const priceNum = parseFloat(itemPrice);

    let updatedItems = [...menuData.items];

    if (editingItemId) {
      // Edit existing
      updatedItems = updatedItems.map((item) =>
        item.id === editingItemId
          ? {
              ...item,
              name: itemName,
              category: itemCategory,
              price: priceNum,
              image: itemImage,
              tags: tagsArr,
            }
          : item
      );
    } else {
      // Add new
      const newId = updatedItems.length ? Math.max(...updatedItems.map((i) => i.id)) + 1 : 1;
      updatedItems.push({
        id: newId,
        name: itemName,
        category: itemCategory,
        price: priceNum,
        image: itemImage,
        tags: tagsArr,
      });
    }

    const updated = { ...menuData, items: updatedItems };
    resetItemForm();
    saveToServer(updated, editingItemId ? 'Ürün güncellendi!' : 'Yeni ürün menüye eklendi!');
  };

  const handleEditItem = (item) => {
    setEditingItemId(item.id);
    setItemName(item.name);
    setItemCategory(item.category);
    setItemPrice(item.price);
    setItemImage(item.image);
    setItemTags((item.tags || []).join(', '));
    window.scrollTo({ top: 400, behavior: 'smooth' });
  };

  const handleDeleteItem = (itemId) => {
    if (!confirm('Bu ürünü silmek istediğinizden emin misiniz?')) return;
    const updated = {
      ...menuData,
      items: menuData.items.filter((i) => i.id !== itemId),
    };
    saveToServer(updated, 'Ürün silindi!');
  };

  const handleMoveCategory = (itemId, newCat) => {
    const updatedItems = menuData.items.map((i) =>
      i.id === itemId ? { ...i, category: newCat } : i
    );
    const updated = { ...menuData, items: updatedItems };
    saveToServer(updated, 'Ürün yeni kategoriye taşındı!');
  };

  const resetItemForm = () => {
    setEditingItemId(null);
    setItemName('');
    setItemPrice('');
    setItemImage('');
    setItemTags('');
  };

  const handleChangePassword = async (e) => {
    e.preventDefault();
    if (!newPassword || newPassword.length < 4) {
      alert('Şifre en az 4 karakter olmalıdır.');
      return;
    }

    try {
      const res = await fetch('/api/menu', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          sifre: password,
          yeniVeri: menuData,
          yeniSifre: newPassword,
        }),
      });
      const data = await res.json();
      if (data.basarili) {
        setPassword(newPassword);
        setNewPassword('');
        showToast('Yönetici şifreniz başarıyla değiştirildi!');
      } else {
        alert(data.mesaj || 'Şifre değiştirilemedi.');
      }
    } catch (err) {
      alert('Sunucu hatası.');
    }
  };

  if (!isAuthenticated) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-cafe-50 p-4">
        <div className="bg-white rounded-3xl p-8 max-w-sm w-full shadow-xl border border-stone-200/80 text-center">
          <div className="w-14 h-14 bg-cafe-100 text-cafe-600 rounded-2xl flex items-center justify-center mx-auto mb-4 border border-cafe-200">
            <Lock className="w-7 h-7" />
          </div>
          <h2 className="text-xl font-bold text-stone-900 mb-1">CAFE SIR Yönetici Girişi</h2>
          <p className="text-xs text-stone-500 mb-6">Menüyü düzenlemek için şifrenizi girin.</p>

          <form onSubmit={handleLogin} className="space-y-4">
            <div>
              <input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Yönetici Şifresi"
                required
                autoFocus
                className="w-full px-4 py-3 bg-stone-50 border border-stone-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-cafe-500/30 focus:border-cafe-500 transition-all text-center text-stone-800"
              />
            </div>

            {authError && <p className="text-xs font-semibold text-rose-600">{authError}</p>}

            <button
              type="submit"
              className="w-full bg-cafe-500 hover:bg-cafe-600 text-white font-bold py-3 rounded-xl text-sm transition-all shadow-md active:scale-95"
            >
              Giriş Yap
            </button>
          </form>

          <button
            onClick={() => router.push('/')}
            className="mt-4 inline-flex items-center text-xs font-semibold text-stone-500 hover:text-stone-800 transition-colors"
          >
            <ArrowLeft className="w-3.5 h-3.5 mr-1" />
            Menüye Geri Dön
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-stone-100 pb-16">
      {/* Toast Notification */}
      {toastMessage && (
        <div className="fixed bottom-6 right-6 z-50 bg-stone-900 text-white px-5 py-3 rounded-2xl text-xs font-bold shadow-2xl flex items-center space-x-2 animate-in fade-in slide-in-from-bottom-3 duration-200 border border-stone-800">
          <CheckCircle2 className="w-4 h-4 text-emerald-400" />
          <span>{toastMessage}</span>
        </div>
      )}

      {/* Admin Header */}
      <header className="bg-stone-900 text-white py-5 px-4 shadow-lg border-b border-stone-800">
        <div className="max-w-4xl mx-auto flex items-center justify-between">
          <div className="flex items-center space-x-3">
            <div className="p-2 bg-stone-800 rounded-xl">
              <Coffee className="w-6 h-6 text-cafe-400" />
            </div>
            <div>
              <h1 className="text-lg font-bold">CAFE SIR - Yönetim Paneli</h1>
              <p className="text-xs text-stone-400">Canlı menü ve fiyat yönetimi</p>
            </div>
          </div>

          <div className="flex items-center space-x-2">
            <button
              onClick={() => router.push('/')}
              className="flex items-center space-x-1.5 bg-stone-800 hover:bg-stone-700 text-stone-200 px-3.5 py-2 rounded-xl text-xs font-semibold border border-stone-700 transition-all"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              <span>Menüye Dön</span>
            </button>
            <button
              onClick={() => setIsAuthenticated(false)}
              className="bg-rose-900/40 hover:bg-rose-900/70 text-rose-300 px-3.5 py-2 rounded-xl text-xs font-semibold border border-rose-800/50 transition-all"
            >
              Çıkış
            </button>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-4xl mx-auto px-4 mt-8 space-y-6">
        
        {/* 1. Restaurant Info Form */}
        <section className="bg-white rounded-3xl p-6 shadow-sm border border-stone-200/80">
          <div className="flex items-center space-x-2 mb-4 pb-3 border-b border-stone-100">
            <Coffee className="w-5 h-5 text-cafe-500" />
            <h2 className="text-base font-bold text-stone-900">Kafe & Mekan Bilgileri</h2>
          </div>

          <form onSubmit={handleSaveRestaurantInfo} className="space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-bold text-stone-700 mb-1">Kafe Adı</label>
                <input
                  type="text"
                  value={restaurantName}
                  onChange={(e) => setRestaurantName(e.target.value)}
                  required
                  className="w-full px-3.5 py-2.5 bg-stone-50 border border-stone-200 rounded-xl text-xs font-medium focus:outline-none focus:ring-2 focus:ring-cafe-500/30"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-stone-700 mb-1">Slogan</label>
                <input
                  type="text"
                  value={restaurantSlogan}
                  onChange={(e) => setRestaurantSlogan(e.target.value)}
                  className="w-full px-3.5 py-2.5 bg-stone-50 border border-stone-200 rounded-xl text-xs font-medium focus:outline-none focus:ring-2 focus:ring-cafe-500/30"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-bold text-stone-700 mb-1">Telefon</label>
                <input
                  type="text"
                  value={restaurantPhone}
                  onChange={(e) => setRestaurantPhone(e.target.value)}
                  className="w-full px-3.5 py-2.5 bg-stone-50 border border-stone-200 rounded-xl text-xs font-medium focus:outline-none focus:ring-2 focus:ring-cafe-500/30"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-stone-700 mb-1">Adres</label>
                <input
                  type="text"
                  value={restaurantAddress}
                  onChange={(e) => setRestaurantAddress(e.target.value)}
                  className="w-full px-3.5 py-2.5 bg-stone-50 border border-stone-200 rounded-xl text-xs font-medium focus:outline-none focus:ring-2 focus:ring-cafe-500/30"
                />
              </div>
            </div>

            <button
              type="submit"
              className="flex items-center space-x-1.5 bg-cafe-500 hover:bg-cafe-600 text-white px-4 py-2.5 rounded-xl text-xs font-bold transition-all shadow-sm"
            >
              <Save className="w-4 h-4" />
              <span>Bilgileri Kaydet</span>
            </button>
          </form>
        </section>

        {/* 2. Category Manager */}
        <section className="bg-white rounded-3xl p-6 shadow-sm border border-stone-200/80">
          <div className="flex items-center space-x-2 mb-4 pb-3 border-b border-stone-100">
            <FolderPlus className="w-5 h-5 text-cafe-500" />
            <h2 className="text-base font-bold text-stone-900">Kategori Yönetimi</h2>
          </div>

          <form onSubmit={handleAddCategory} className="grid grid-cols-1 sm:grid-cols-3 gap-3 mb-6">
            <input
              type="text"
              value={newCatId}
              onChange={(e) => setNewCatId(e.target.value)}
              placeholder="ID (örn: kahveler)"
              required
              className="px-3.5 py-2.5 bg-stone-50 border border-stone-200 rounded-xl text-xs font-medium focus:outline-none focus:ring-2 focus:ring-cafe-500/30"
            />
            <input
              type="text"
              value={newCatName}
              onChange={(e) => setNewCatName(e.target.value)}
              placeholder="Kategori Adı (örn: Soğuk Kahveler)"
              required
              className="px-3.5 py-2.5 bg-stone-50 border border-stone-200 rounded-xl text-xs font-medium focus:outline-none focus:ring-2 focus:ring-cafe-500/30"
            />
            <div className="flex space-x-2">
              <input
                type="text"
                value={newCatIcon}
                onChange={(e) => setNewCatIcon(e.target.value)}
                placeholder="İkon (☕)"
                className="w-16 px-3 py-2.5 bg-stone-50 border border-stone-200 rounded-xl text-xs text-center font-medium"
              />
              <button
                type="submit"
                className="flex-1 bg-cafe-500 hover:bg-cafe-600 text-white px-4 py-2.5 rounded-xl text-xs font-bold transition-all shadow-sm flex items-center justify-center space-x-1"
              >
                <Plus className="w-4 h-4" />
                <span>Ekle</span>
              </button>
            </div>
          </form>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {(menuData?.categories || []).map((cat) => (
              <div
                key={cat.id}
                className="flex items-center justify-between p-3 bg-stone-50 rounded-2xl border border-stone-200/70 text-xs"
              >
                <div className="flex items-center space-x-2 font-bold text-stone-800">
                  <span className="text-base">{cat.icon}</span>
                  <span>{cat.name}</span>
                  <span className="text-[10px] text-stone-400 font-normal">({cat.id})</span>
                </div>
                <button
                  onClick={() => handleDeleteCategory(cat.id)}
                  className="text-rose-600 hover:bg-rose-50 p-1.5 rounded-lg transition-colors"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            ))}
          </div>
        </section>

        {/* 3. Item Add/Edit Form */}
        <section className="bg-white rounded-3xl p-6 shadow-sm border border-stone-200/80">
          <div className="flex items-center justify-between mb-4 pb-3 border-b border-stone-100">
            <div className="flex items-center space-x-2">
              <Plus className="w-5 h-5 text-cafe-500" />
              <h2 className="text-base font-bold text-stone-900">
                {editingItemId ? 'Ürün Düzenle' : 'Yeni Yemek / İçecek Ekle'}
              </h2>
            </div>
            {editingItemId && (
              <button
                onClick={resetItemForm}
                className="text-xs text-stone-500 hover:text-stone-800 font-semibold"
              >
                İptal Et
              </button>
            )}
          </div>

          <form onSubmit={handleSaveItem} className="space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-bold text-stone-700 mb-1">Ürün Adı</label>
                <input
                  type="text"
                  value={itemName}
                  onChange={(e) => setItemName(e.target.value)}
                  placeholder="örn: Espresso Sır Spesiyal"
                  required
                  className="w-full px-3.5 py-2.5 bg-stone-50 border border-stone-200 rounded-xl text-xs font-medium focus:outline-none focus:ring-2 focus:ring-cafe-500/30"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-stone-700 mb-1">Kategori</label>
                <select
                  value={itemCategory}
                  onChange={(e) => setItemCategory(e.target.value)}
                  required
                  className="w-full px-3.5 py-2.5 bg-stone-50 border border-stone-200 rounded-xl text-xs font-medium focus:outline-none focus:ring-2 focus:ring-cafe-500/30"
                >
                  {(menuData?.categories || []).map((cat) => (
                    <option key={cat.id} value={cat.id}>
                      {cat.icon} {cat.name}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-bold text-stone-700 mb-1">Fiyat (TL)</label>
                <input
                  type="number"
                  value={itemPrice}
                  onChange={(e) => setItemPrice(e.target.value)}
                  placeholder="85"
                  required
                  min="0"
                  step="0.5"
                  className="w-full px-3.5 py-2.5 bg-stone-50 border border-stone-200 rounded-xl text-xs font-medium focus:outline-none focus:ring-2 focus:ring-cafe-500/30"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-stone-700 mb-1">Görsel URL / Yolu</label>
                <input
                  type="text"
                  value={itemImage}
                  onChange={(e) => setItemImage(e.target.value)}
                  placeholder="images/turk_kahvesi.jpg veya https://..."
                  required
                  className="w-full px-3.5 py-2.5 bg-stone-50 border border-stone-200 rounded-xl text-xs font-medium focus:outline-none focus:ring-2 focus:ring-cafe-500/30"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold text-stone-700 mb-1">Etiketler (Virgülle ayırın)</label>
              <input
                type="text"
                value={itemTags}
                onChange={(e) => setItemTags(e.target.value)}
                placeholder="örn: İmzalı Lezzet, Sıcak, Glutensiz"
                className="w-full px-3.5 py-2.5 bg-stone-50 border border-stone-200 rounded-xl text-xs font-medium focus:outline-none focus:ring-2 focus:ring-cafe-500/30"
              />
            </div>

            <button
              type="submit"
              className="bg-cafe-500 hover:bg-cafe-600 text-white px-5 py-2.5 rounded-xl text-xs font-bold transition-all shadow-sm flex items-center space-x-1.5"
            >
              <Save className="w-4 h-4" />
              <span>{editingItemId ? 'Değişiklikleri Kaydet' : 'Ürünü Menüye Ekle'}</span>
            </button>
          </form>
        </section>

        {/* 4. Items Table */}
        <section className="bg-white rounded-3xl p-6 shadow-sm border border-stone-200/80">
          <div className="flex items-center justify-between mb-4 pb-3 border-b border-stone-100">
            <h2 className="text-base font-bold text-stone-900">Menüdeki Tüm Ürünler ({menuData?.items?.length || 0})</h2>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="bg-stone-50 text-stone-600 border-b border-stone-200">
                  <th className="p-3 rounded-l-xl">Görsel</th>
                  <th className="p-3">Ürün Adı</th>
                  <th className="p-3">Kategori</th>
                  <th className="p-3">Fiyat</th>
                  <th className="p-3">Etiketler</th>
                  <th className="p-3 rounded-r-xl text-right">İşlemler</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-stone-100">
                {(menuData?.items || []).map((item) => (
                  <tr key={item.id} className="hover:bg-stone-50/80 transition-colors">
                    <td className="p-3">
                      <img
                        src={item.image}
                        alt={item.name}
                        className="w-11 h-11 rounded-xl object-cover border border-stone-200"
                        onError={(e) => {
                          e.target.src = 'https://images.unsplash.com/photo-1546069901-ba9599a7e63c?auto=format&fit=crop&w=100&q=80';
                        }}
                      />
                    </td>
                    <td className="p-3 font-bold text-stone-900">{item.name}</td>
                    <td className="p-3">
                      <select
                        value={item.category}
                        onChange={(e) => handleMoveCategory(item.id, e.target.value)}
                        className="bg-stone-100 border border-stone-200 text-stone-700 px-2 py-1 rounded-lg text-xs font-medium focus:outline-none"
                      >
                        {(menuData?.categories || []).map((c) => (
                          <option key={c.id} value={c.id}>
                            {c.icon} {c.name}
                          </option>
                        ))}
                      </select>
                    </td>
                    <td className="p-3 font-extrabold text-cafe-600">{item.price} TL</td>
                    <td className="p-3">
                      <div className="flex flex-wrap gap-1">
                        {(item.tags || []).map((t, idx) => (
                          <span key={idx} className="bg-stone-100 text-stone-700 text-[10px] font-bold px-2 py-0.5 rounded-md">
                            {t}
                          </span>
                        ))}
                      </div>
                    </td>
                    <td className="p-3 text-right space-x-1">
                      <button
                        onClick={() => handleEditItem(item)}
                        className="p-1.5 bg-stone-100 hover:bg-stone-200 text-stone-700 rounded-lg transition-colors inline-flex items-center"
                      >
                        <Edit3 className="w-3.5 h-3.5" />
                      </button>
                      <button
                        onClick={() => handleDeleteItem(item.id)}
                        className="p-1.5 bg-rose-50 hover:bg-rose-100 text-rose-600 rounded-lg transition-colors inline-flex items-center"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>

        {/* 5. Password Update */}
        <section className="bg-white rounded-3xl p-6 shadow-sm border border-stone-200/80">
          <div className="flex items-center space-x-2 mb-4 pb-3 border-b border-stone-100">
            <Key className="w-5 h-5 text-cafe-500" />
            <h2 className="text-base font-bold text-stone-900">Yönetici Şifresini Değiştir</h2>
          </div>

          <form onSubmit={handleChangePassword} className="flex space-x-3 max-w-sm">
            <input
              type="password"
              value={newPassword}
              onChange={(e) => setNewPassword(e.target.value)}
              placeholder="Yeni Şifre (En az 4 karakter)"
              minLength={4}
              required
              className="flex-1 px-3.5 py-2.5 bg-stone-50 border border-stone-200 rounded-xl text-xs font-medium focus:outline-none focus:ring-2 focus:ring-cafe-500/30"
            />
            <button
              type="submit"
              className="bg-stone-900 hover:bg-stone-800 text-white px-4 py-2.5 rounded-xl text-xs font-bold transition-all shadow-sm"
            >
              Güncelle
            </button>
          </form>
        </section>
      </main>
    </div>
  );
}

