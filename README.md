# Sailora API

[Sailora](https://github.com/info-flywork/sailora) oyununun isteğe bağlı yedekleme sunucusu: Express, MySQL ve geliştirirken SQLite. Oyun sunucu olmadan da çalışır.

## Çalıştırma

Node 22.13+ gerekir. Yerel geliştirmede Node 24 kullanıldı.

```sh
cp -n .env.example .env
npm ci
npm start
```

Testler: `npm test`.

## Canlıya alma

Sunucuda, proje klasöründe `.env` hazırken:

```sh
npm ci --omit=dev
npm run migrate
pm2 startOrReload ecosystem.config.js --update-env && pm2 save
```

`npm run migrate` tabloyu kurar ve veritabanı girişinin çalışıp çalışmadığını gösterir. Güncellemede önce `git pull --ff-only` çalıştırılır.

## Ayarlar

`.env` repoya girmez, örneği `.env.example` girer. Ayarlar `src/config/env.js` içinde açılışta doğrulanır, hatalı değerde sunucu başlamaz. `DB_HOST` doluysa kayıtlar MySQL'e, boşsa yerel SQLite dosyasına yazılır. `voyages` tablosu ilk açılışta oluşur.

## Mimari

- `app`, `container` ve `core/route` ortak katmanlardır. `modules/voyage` içindeki routes, schemas, service ve repository HTTP sözleşmesini, Zod doğrulamasını, yedeklemeyi ve veritabanı işlemlerini ayırır.
- Uç noktalar: `GET /health`, `GET` ve `PUT /api/v1/voyage`. Misafir cihazı 32 baytlık rastgele anahtar üretir ve onunla tanınır.
- Sunucu yalnızca daha yüksek revizyonu kabul eder. Eski ve yeni kayıt biçimlerini birlikte kabul eder, `progress` içindeki bilinmeyen alanları saklar. Bu yüzden önce sunucu, sonra oyun güncellenmelidir.
- Sunucu istemcinin ekonomi verilerine güvenir. Çevrimiçi rekabet veya gerçek ödeme için uygun değildir.
