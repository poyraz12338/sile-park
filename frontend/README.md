# IşıkPark – Akıllı Kampüs Otopark (PWA)

Işık Üniversitesi Şile Kampüsü için çevrimdışı çalışan demo otopark uygulaması. Tamamen frontend'dir (React + Vite + Tailwind);
backend, veritabanı, harici API veya CDN kullanmaz. Tüm veriler cihazdaki LocalStorage'da tutulur ve yalnızca o cihazda geçerlidir.

Demo giriş: Öğrenci no `20260001`, demo kimlik no `00000000000` (gerçek kimlik doğrulaması değildir).

## Kurulum (yerel)

```bash
cd frontend
yarn install
yarn dev        # http://localhost:3000
yarn build      # çıktı: frontend/dist
```

Service Worker yalnızca derlenmiş (`yarn build`) sürümde etkinleşir.
Yerel deneme: `cd dist && python3 -m http.server 4173` → http://localhost:4173

## GitHub Pages'e yayınlama

Tüm yollar göreli (`base: "./"`) olduğundan `https://<kullanıcı>.github.io/<repo>/` alt klasöründe çalışır.

**Yöntem 1 – elle:**
1. `cd frontend && yarn build`
2. `dist/` klasörünün içeriğini bir `gh-pages` dalına (veya reponun `docs/` klasörüne) kopyalayıp gönderin.
3. GitHub → Settings → Pages → kaynak olarak ilgili dal/klasörü seçin.

**Yöntem 2 – GitHub Actions:** Settings → Pages → Source: "GitHub Actions" seçin ve `.github/workflows/pages.yml` ekleyin:

```yaml
name: Pages
on: { push: { branches: [main] } }
permissions: { contents: read, pages: write, id-token: write }
jobs:
  deploy:
    runs-on: ubuntu-latest
    environment: { name: github-pages }
    steps:
      - uses: actions/checkout@v4
      - uses: actions/setup-node@v4
        with: { node-version: 22 }
      - run: cd frontend && yarn install --frozen-lockfile && yarn build
      - uses: actions/upload-pages-artifact@v3
        with: { path: frontend/dist }
      - uses: actions/deploy-pages@v4
```

## iPhone'a ekleme

Safari'de sayfayı açın → Paylaş → **Ana Ekrana Ekle**. İlk açılışta "Çevrimdışı kullanım hazır" bildirimi görüldükten sonra
uygulama internetsiz çalışır.

## Harita verisini düzeltme

- `src/data/parkLines.ts`: 6 bölge ve 22 çizginin kapasiteleri + koordinatları (1514×1470 referans görsel düzlemi).
  Yalnızca `points` değerlerini değiştirerek konum düzeltilir; 485 park yeri otomatik üretilir.
  `verified: false` olan çizgiler (4, 10, 14, 16, 17) doğrulanmalıdır.
- `src/data/campusSketch.ts`: özgün kroki (yollar, alanlar, bina etiketleri).

## Demo verileri

İlk açılışta (veya Profil → Demo verilerini sıfırla) bölge başına başlangıç doluluğu rastgele dağıtılır
(Toplam 485: 312 boş, 173 dolu). Sonraki açılışlarda veriler değişmez.
