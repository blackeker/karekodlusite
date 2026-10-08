export async function githubaIsle(yol, icerikTamponu, mesaj) {
  const anahtar = process.env.GITHUB_TOKEN;
  const repo = process.env.GITHUB_REPO || 'blackeker/karekodlusite';
  const dal = process.env.GITHUB_BRANCH || 'main';

  if (!anahtar) {
    return { basarili: false };
  }

  try {
    const adres = `https://api.github.com/repos/${repo}/contents/${yol}`;
    let sha = null;
    
    const kontrol = await fetch(`${adres}?ref=${dal}`, {
      headers: {
        Authorization: `Bearer ${anahtar}`,
        Accept: 'application/vnd.github.v3+json',
        'User-Agent': 'NextJS-App',
      },
      cache: 'no-store',
    });

    if (kontrol.ok) {
      const dosyaVerisi = await kontrol.json();
      sha = dosyaVerisi.sha;
    }

    const base64Icerik = icerikTamponu.toString('base64');

    const gonder = await fetch(adres, {
      method: 'PUT',
      headers: {
        Authorization: `Bearer ${anahtar}`,
        Accept: 'application/vnd.github.v3+json',
        'Content-Type': 'application/json',
        'User-Agent': 'NextJS-App',
      },
      body: JSON.stringify({
        message: mesaj,
        content: base64Icerik,
        branch: dal,
        ...(sha ? { sha } : {}),
      }),
    });

    if (gonder.ok) {
      const sonuc = await gonder.json();
      return { basarili: true, veri: sonuc };
    } else {
      return { basarili: false };
    }
  } catch (hata) {
    return { basarili: false };
  }
}
