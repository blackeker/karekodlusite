const vdsUrl = process.env.VDS_DB_URL || 'http://111.235.150.203:5050';
const vdsToken = process.env.VDS_DB_TOKEN || 'cafesir_vds_secret_key_2026';

let vdsOfflineUntil = 0;

function vdsErisilebilirMi() {
  if (!vdsUrl) return false;
  return Date.now() > vdsOfflineUntil;
}

function vdsHataIsle() {
  // VDS geçici olarak erişilemezse 15 saniye boyunca bekletmeden yerel depolamadan 0ms'de çalış
  vdsOfflineUntil = Date.now() + 15000;
}

function vdsBasariIsle() {
  vdsOfflineUntil = 0;
}

// 1. Menu Read & Write from VDS
export async function vdsMenuOku() {
  if (!vdsErisilebilirMi()) return null;
  try {
    const res = await fetch(`${vdsUrl}/api/menu`, {
      headers: { Authorization: `Bearer ${vdsToken}` },
      cache: 'no-store',
      signal: AbortSignal.timeout(4000)
    });
    if (res.ok) {
      const data = await res.json();
      if (data && !data.error && (data.categories || data.items || data.restaurant)) {
        vdsBasariIsle();
        return data;
      }
    } else {
      vdsHataIsle();
    }
  } catch (err) {
    vdsHataIsle();
  }
  return null;
}

export async function vdsMenuYaz(yeniVeri) {
  if (!vdsUrl) return false;
  try {
    const res = await fetch(`${vdsUrl}/api/menu`, {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${vdsToken}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(yeniVeri),
      signal: AbortSignal.timeout(2500)
    });
    if (res.ok) {
      const data = await res.json();
      vdsBasariIsle();
      return !!data.basarili;
    }
  } catch (err) {
    vdsHataIsle();
  }
  return false;
}

// 2. POS Read & Write from VDS
export async function vdsPosOku() {
  if (!vdsErisilebilirMi()) return null;
  try {
    const res = await fetch(`${vdsUrl}/api/pos`, {
      headers: { Authorization: `Bearer ${vdsToken}` },
      cache: 'no-store',
      signal: AbortSignal.timeout(4000)
    });
    if (res.ok) {
      const data = await res.json();
      if (data && !data.error && (data.tables || data.orders || data.waiters)) {
        vdsBasariIsle();
        return data;
      }
    } else {
      vdsHataIsle();
    }
  } catch (err) {
    vdsHataIsle();
  }
  return null;
}

export async function vdsPosYaz(yeniVeri) {
  if (!vdsUrl) return false;
  try {
    const res = await fetch(`${vdsUrl}/api/pos`, {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${vdsToken}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(yeniVeri),
      signal: AbortSignal.timeout(2500)
    });
    if (res.ok) {
      const data = await res.json();
      vdsBasariIsle();
      return !!data.basarili;
    }
  } catch (err) {
    vdsHataIsle();
  }
  return false;
}

// 3. Image Upload to VDS
export async function vdsGorselYukle(filename, base64) {
  if (!vdsUrl) return null;
  try {
    const res = await fetch(`${vdsUrl}/api/upload`, {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${vdsToken}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ filename, base64 }),
      signal: AbortSignal.timeout(4000)
    });
    if (res.ok) {
      const data = await res.json();
      if (data.basarili && data.url) {
        vdsBasariIsle();
        return data.url;
      }
    }
  } catch (err) {
    vdsHataIsle();
  }
  return null;
}
