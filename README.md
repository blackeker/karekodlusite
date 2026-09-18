# ☕ CAFE SIR - Dijital QR Menü Sistemi (Next.js 14 & GitHub Sync)

Next.js 14 App Router, Tailwind CSS ve Lucide-React ile geliştirilmiş, görselleri ve menüyü doğrudan GitHub deponuza commit eden dijital QR menü uygulaması.

---

## 🌐 Vercel + GitHub Otomatik Kayıt Kurulumu

Projenizi Vercel'de yayınladığınızda menü değişikliklerinin ve yüklenen fotoğrafların **kalıcı olarak kaybolmaması ve doğrudan GitHub reponuza kaydedilmesi** için Vercel'e 3 adet çevre değişkeni (Environment Variables) eklemeniz yeterlidir:

### 1. GitHub Personal Access Token (PAT) Alma:
1. GitHub hesabınızda **Settings > Developer Settings > Personal Access Tokens > Tokens (classic)** sayfasına gidin.
2. **Generate new token (classic)** butonuna tıklayın.
3. İsim verin (örn: `Vercel-Menu-Sync`) ve **`repo`** kutucuğunu işaretleyip jetonu oluşturun.
4. Oluşturulan token kodunu kopyalayın (örn: `ghp_xxxxxxxxxxxxxxxxxxxx`).

### 2. Vercel Ortam Değişkenlerini (Environment Variables) Ekleme:
Vercel projenizin **Settings > Environment Variables** bölümüne şu 3 değişkeni ekleyin:

- `GITHUB_TOKEN`: `ghp_xxxxxxxxxxxxxxxxxxxx` *(1. adımda kopyaladığınız token)*
- `GITHUB_REPO`: `blackeker/karekodlusite` *(GitHub KullanıcıAdı/RepoAdı)*
- `GITHUB_BRANCH`: `main`

Artık admin panelinden yüklediğiniz her fotoğraf ve yaptığınız her fiyat/ürün değişikliği **anında GitHub reponuza commit edilecek** ve Vercel tarafından otomatik olarak yayınlanacaktır!

---

## 🛠️ Yerel Çalıştırma (Local Setup)

1. Bağımlılıkları yükleyin:
   ```bash
   npm install
   ```

2. Geliştirme sunucusunu başlatın:
   ```bash
   npm run dev
   ```

3. Tarayıcınızda açın:
   `http://localhost:3000`
