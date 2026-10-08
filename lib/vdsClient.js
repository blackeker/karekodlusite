const vdsUrl = process.env.VDS_DB_URL || 'http://111.235.150.203:5050';
const vdsToken = process.env.VDS_DB_TOKEN || 'cafesir_vds_secret_key_2026';

// 1. Menu Read & Write from VDS
export async function vdsMenuOku() {
  if (!vdsUrl) return null;
  try {
    const res = await fetch(`${vdsUrl}/api/menu`, {
      headers: { Authorization: `Bearer ${vdsToken}` },
      cache: 'no-store',
      signal: AbortSignal.timeout(1500)
    });
    if (res.ok) {
      const data = await res.json();
      if (data && !data.error && (data.categories || data.items || data.restaurant)) {
        return data;
      }
    }
  } catch (err) {}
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
      signal: AbortSignal.timeout(3000)
    });
    if (res.ok) {
      const data = await res.json();
      return data.basarili;
    }
  } catch (err) {}
  return false;
}

// 2. POS Read & Write from VDS
export async function vdsPosOku() {
  if (!vdsUrl) return null;
  try {
    const res = await fetch(`${vdsUrl}/api/pos`, {
      headers: { Authorization: `Bearer ${vdsToken}` },
      cache: 'no-store',
      signal: AbortSignal.timeout(1500)
    });
    if (res.ok) {
      const data = await res.json();
      if (data && !data.error && (data.tables || data.orders || data.waiters)) {
        return data;
      }
    }
  } catch (err) {}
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
      signal: AbortSignal.timeout(3000)
    });
    if (res.ok) {
      const data = await res.json();
      return data.basarili;
    }
  } catch (err) {}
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
      signal: AbortSignal.timeout(5000)
    });
    if (res.ok) {
      const data = await res.json();
      if (data.basarili && data.url) {
        return data.url;
      }
    }
  } catch (err) {}
  return null;
}
