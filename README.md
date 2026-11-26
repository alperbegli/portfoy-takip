# Portföy Defteri

Hisse, ETF, fon, döviz ve gram altın portföyünü takip eden web uygulaması. Güncel fiyatları kendisi çeker. Her kullanıcının verisi kendi tarayıcısında durur, sunucuya kaydedilmez.

## Dosyalar

- `index.html`: uygulamanın kendisi
- `api/prices.js`: fiyatları çeken sunucu fonksiyonu (Vercel çalıştırır)

## Yayınlama (yaklaşık 10 dakika, ücretsiz)

### 1. GitHub
1. https://github.com adresinden hesap aç (varsa giriş yap).
2. Sağ üstteki **+** → **New repository**.
3. İsim: `portfoy-defteri`, **Public** seç, **Create repository**.
4. Açılan sayfada **uploading an existing file** linkine tıkla.
5. Zip'ten çıkan **index.html**, **README.md** dosyalarını ve **api** klasörünü sürükleyip bırak. `api/prices.js` dosyası `api` klasörünün içinde kalmalı.
6. **Commit changes**.

### 2. Vercel
1. https://vercel.com → **Sign Up** → **Continue with GitHub**.
2. **Add New… → Project** → listeden `portfoy-defteri` için **Import**.
3. Ayarlara dokunmadan **Deploy**.
4. Bir dakika içinde `https://portfoy-defteri-xxxx.vercel.app` gibi bir linkin olur. Bu link herkese açık, istediğinle paylaşabilirsin.

Sonradan bir dosyayı değiştirmek istersen GitHub'da dosyayı güncellemen yeterli. Vercel her değişiklikte siteyi kendisi yeniden yayınlar.

### Telefona app gibi eklemek
- iPhone (Safari): Paylaş → **Ana Ekrana Ekle**
- Android (Chrome): ⋮ → **Ana ekrana ekle**

## Fiyat kaynakları

| Varlık | Kaynak | Kod örneği |
| --- | --- | --- |
| BIST hissesi | Yahoo Finance (`THYAO.IS`) | THYAO |
| ABD hisse/ETF | Yahoo Finance | VOO, AAPL |
| TEFAS fonu | tefas.gov.tr | AFT, TTE |
| Döviz | Yahoo Finance (`USDTRY=X`) | USD, EUR, GBP |
| Gram altın | ons altın vadeli (`GC=F`) × USD/TRY ÷ 31,1035 | — |

Notlar:
- Fiyatlar gecikmeli gelir (BIST yaklaşık 15 dk). Sunucu aynı sorguyu 5 dakika önbellekte tutar.
- Gram altın ons fiyatından hesaplandığı için kuyumcu fiyatından biraz farklıdır.
- Yahoo ve TEFAS'ın bu kullanımı resmi bir API değil. Bozulursa ya da engellenirse o varlıkta kaynağı "Elle gir" yapıp fiyatı elle yazabilirsin. Çok kullanıcılı ya da ticari kullanımda lisanslı bir veri sağlayıcıya geçmek gerekir.
- Uygulama yatırım tavsiyesi vermez.
