export function cerezAyarla(ad, deger, gun = 7) {
  if (typeof document === 'undefined') return;
  const maxAge = Math.floor(gun * 24 * 60 * 60);
  const guvenli = typeof window !== 'undefined' && window.location.protocol === 'https:' ? '; Secure' : '';
  const degerDizgesi = typeof deger === 'object' ? JSON.stringify(deger) : String(deger);
  document.cookie = `${encodeURIComponent(ad)}=${encodeURIComponent(degerDizgesi)}; path=/; max-age=${maxAge}; SameSite=Lax${guvenli}`;
}

export function cerezOku(ad) {
  if (typeof document === 'undefined') return null;
  const adEslesme = encodeURIComponent(ad) + '=';
  const parcalar = document.cookie.split(';');
  for (let i = 0; i < parcalar.length; i++) {
    let p = parcalar[i].trim();
    if (p.indexOf(adEslesme) === 0) {
      const hamDeger = p.substring(adEslesme.length);
      try {
        const cozulen = decodeURIComponent(hamDeger);
        try {
          return JSON.parse(cozulen);
        } catch {
          return cozulen;
        }
      } catch (e) {
        return hamDeger;
      }
    }
  }
  return null;
}

export function cerezSil(ad) {
  if (typeof document === 'undefined') return;
  const guvenli = typeof window !== 'undefined' && window.location.protocol === 'https:' ? '; Secure' : '';
  document.cookie = `${encodeURIComponent(ad)}=; path=/; max-age=0; expires=Thu, 01 Jan 1970 00:00:00 GMT; SameSite=Lax${guvenli}`;
}
