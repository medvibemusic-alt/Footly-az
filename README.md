# FOOTLY

## Kurulum (Node.js 18+)
1. https://dashboard.api-football.com adresinde hesap açın ve API anahtarınızı alın.
2. `.env.example` dosyasını `.env` adıyla kopyalayın, anahtarı `API_FOOTBALL_KEY=` satırına yazın.
3. `node server.js` çalıştırın ve http://localhost:3000 adresini açın.

Ek paket kurmak gerekmez.

## Android telefonda (Termux)
    pkg install nodejs unzip
    unzip footly.zip && cd footly
    cp .env.example .env && nano .env
    node server.js

## Render'da yayınlama
1. Bu klasörün içindekileri bir GitHub deposuna yükleyin (`.env` hariç).
2. Render'da **New > Blueprint** ile depoyu bağlayın.
3. `API_FOOTBALL_KEY` sorulunca anahtarınızı girin.

## Sınırlar
- `DAILY_LIMIT`: sunucunun günde API'ye gönderdiği en fazla istek. `render.yaml` ücretsiz API planı için 90 kullanır; ücretli planda Render ayarlarından yükseltin.
- Ekran 30 saniyede bir yenilenir. Sürekli açık bir canlı sayfa günde yaklaşık 2880 istek harcar.
- Sayaç ve önbellek bellekte tutulur; sunucu yeniden başlayınca sıfırlanır.


## Player profiles and market values

Player search, player profile, current-season statistics, transfers and trophies are provided by API-Football through the server. Player profiles now retrieve market values, previous/highest values and market-value history from Transfermarkt through the API.SH Transfermarkt data API. Set `APISH_KEY` on the server. The key is never exposed to visitors. Search results are matched to the selected player by name; if no reliable match is found, the app displays no value rather than inventing one. API.SH advertises 1,000 free credits per month; review its current pricing and terms before public launch.


## Transfer Merkezi (Transfer Center)

| Bölüm | Kaynak | Sunucu değişkeni |
|---|---|---|
| Onaylanan transferler, en pahalı, sözleşme, fotoğraf | Transfermarkt verisi, API.SH üzerinden | `APISH_KEY` |
| Söylentiler | Sportmonks Transfer Rumours (ücretli ek paket) | `SPORTMONKS_TOKEN` |

- Anahtar yoksa ilgili bölüm kurulum uyarısı gösterir. Örnek veya uydurma veri yoktur.
- `TM_DAILY_LIMIT` (varsayılan 100): günlük en fazla API.SH isteği. Her istek 1 kredidir; ücretsiz plan ayda 1.000 kredi verir, yani ortalama günde yaklaşık 33. Ücretsiz planda 33 yapın.
- İlk açılışta onaylanan liste 4, en pahalı liste 8 istek harcar. Yanıtlar 6 saat bellekte tutulur; sunucu yeniden başlayınca silinir.
- "En pahalı", yüklenen kayıtlar içindeki en yüksek bedellerdir; tüm zamanların listesi değildir.
- Sözleşme tarihi, oyuncu ayrıntısı açılınca gelir. İmzalanan süre değil, bitiş tarihidir.
- Dönemler tarihe göre hesaplanır: haziran–eylül yaz, aralık–şubat kış.
- Yayına almadan önce API.SH, Sportmonks ve Transfermarkt kullanım şartlarını kontrol edin.

### Gündem (News)

Anahtar gerekmez. Başlıklar [GDELT Project](https://www.gdeltproject.org/) üzerinden gelir, 10 dakika bellekte tutulur. GDELT kaynak gösterilmesini ve sitesine bağlantı verilmesini ister; sekmedeki bağlantıyı kaldırmayın. Başlıklar onaylanmış transfer sayılmaz.

### Önbellek, kulüpler, telefona kurulum
- API.SH yanıtları `data/tm-cache.json` dosyasına yazılır (`DATA_DIR` ile değiştirilebilir). Render ücretsiz planında disk kalıcı değildir; kalıcılık için ücretli disk ekleyip `DATA_DIR` değerini ona yönlendirin.
- Kulüpler sekmesinde en fazla 6 kulüp takip edilir; her kulüp 1 kredi harcar (6 saat önbellek). Takip listesi yalnızca o tarayıcıda durur.
- Telefona kurulum HTTPS adresinde (veya localhost'ta) çalışır: tarayıcı menüsünden "Ana ekrana ekle".

### Hesaplar ve yorumlar
- Kullanıcı adı ve şifreyle hesap açılır. Şifreler scrypt ile özetlenir. E-posta yoktur, bu yüzden şifre sıfırlama da yoktur.
- Veriler `data/community.json` dosyasındadır. **Render ücretsiz planında bu dosya yeniden başlatmada silinir**; yayına almadan önce kalıcı disk bağlayıp `DATA_DIR` değerini ayarlayın ve dosyayı yedekleyin.
- `ADMINS=kullaniciadi`: bu hesaplar her yorumu silebilir. Adı yazmadan önce o hesabı kendiniz açın.
- Kötü söz filtresi ve şikâyet düğmesi yoktur. Herkese açmadan önce ekleyin.
