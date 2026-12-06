# AGENTS.md: BTÜ MATRO web sitesi

Bursa Teknik Üniversitesi **MATRO** (Makine Teknolojileri Robot ve Otomasyon Topluluğu) için **Astro 7** ve **Tailwind CSS v4** ile geliştirilen, **GitHub Pages** üzerinde (`btumatro.github.io`, özel alan adı `https://btumatro.com`) yayınlanan statik tanıtım sitesi. İçerik, geliştirici olmayan topluluk üyelerinin **Pages CMS** (`app.pagescms.org`, `.pages.yml`) üzerinden Türkçe arayüzle düzenleyebileceği şekilde kuruldu; her yeni veri alanını hem `src/content.config.ts` ya da `src/data/*.json` şemasına hem de `.pages.yml` dosyasına birlikte ekle. Taşınan ayrıntılar, yarım kalan medya işleri ve devir kayıtları [docs/kurallar-ayrinti.md](docs/kurallar-ayrinti.md) dosyasındadır.

## Komutlar ve yayın

```bash
npm install
npm run dev      # localhost:4321
npm run build    # dist/ üretir, tip ve şema hatalarını yakalar
npm run preview
```

- Her değişiklikten sonra önce `npm run build` çalıştırıp hatasız derlendiğini doğrula, ardından commit at; çünkü `.github/workflows/deploy.yml` her `main` push işleminde ve her gün 06:00 TR'de (süresi geçen duyurular düşsün diye) doğrudan yayına çıkar.
- Astro geliştirme sunucusu `4321` portunda önbellekli içerik gösterebildiğinde üretim çıktısını `npm run build` sonrasında `python3 -m http.server 4341 --bind 127.0.0.1 --directory dist` ile doğrula; canlı yayını `gh run list` ve `https://btumatro.com` (`curl -I`) üzerinden kontrol et.
- Bu proje boyunca commit iletileri, kod yorumları ve kullanıcı yanıtları Türkçe yazıldı; yeni katkılarda da doğal Türkçeyi koru.

## Dizin haritası

- `src/pages/*.astro`: sabit sayfalar; `src/pages/takimlarimiz/{index,[slug]}.astro` (`src/content/teams/*.md` üzerinden üretilir).
- `src/content/{teams,activities,haberler}/*.md`: Zod şemalı (`src/content.config.ts`) içerik koleksiyonları; her üçünde `image` yanında `gallery: string[]` çoklu görsel alanı vardır (`src/components/MediaGaleri.astro`, [DESIGN.md](DESIGN.md)).
- `src/data/*.json`: sayfa bazlı düz veriler (`achievements.json`, `sponsorship.json`, `radyo.json` vb.).
- `src/components/*.astro` ve `src/lib/utils.ts`: paylaşılan bileşenler ile `url()`, `media()`, `instagramUrl()`, `teamIndex()`, `teamHref()`, `publishedNews()`, `packageTone()`, `degreeTone()`, `NAV`.
- `public/media/`: optimize edilmiş görseller ve radyo sesleri ([public/media/README.md](public/media/README.md)); `scripts/*.mjs`: marka, OG, radyo ve sponsor logo betikleri; `.pages.yml`: Türkçe etiketli Pages CMS şeması.
- Belgeler: [docs/README.md](docs/README.md), [docs/podcast/RADYO-YAYIN-PLANI.md](docs/podcast/RADYO-YAYIN-PLANI.md), [docs/topluluk-sarkisi/README.md](docs/topluluk-sarkisi/README.md), [docs/takim-sunumlari/README.md](docs/takim-sunumlari/README.md), [docs/sticker-paketi/README.md](docs/sticker-paketi/README.md).

## Temel kurallar ve nedenleri

- **Kök adres (`BASE_PATH='/'`):** `site.config.mjs` içinde `SITE_URL='https://btumatro.com'` ve `BASE_PATH='/'` değerlerini koru; çünkü depo kök alan adında yayınlanıyor ve alt dizin öneki tüm iç bağlantıları kırar.
- **Sade metin (emojisiz yazım):** Site metinlerini, duyuruları ve commit iletilerini emojisiz düz metinle yaz, Instagram gibi dış kaynaklardaki emojileri aktarırken temizle; çünkü topluluğun kurumsal tasarım dili sade tipografi üzerine kurulu.
- **Kişisel veri ve gizlilik:** Telefon ve e-posta bilgilerini yalnız ilgili kişinin açık onayıyla yayınla; daha önce kaldırılan danışman e-postasını, mühendis telefonunu ve sponsor `logoKaynak` Drive bağlantılarını mahremiyet nedeniyle kapalı tut. Depo geçmişini de olduğu gibi bırak (Zeki güncel `main` dalının temiz olmasını yeterli buldu; geçmişi yeniden yazmak klonları bozar).
- **Sponsorluk akışı ve liste doğruluğu:** Sponsorluk başvurularını doğrudan PDF form yerine "önce bizimle iletişime geçin" akışıyla (`sponsorluk.astro` ve `sponsorship.json` `officialForm`) yürüt; çünkü resmî BTÜ formu ön görüşme sonrasında paylaşılıyor. Yalnızca bir etkinlikte ikram desteği veren Komagene gibi kurumları sponsor listesinin dışında tut.
- **Veriden türetilen sayaçlar:** Başarı sayılarını elle yazmak yerine `achievements.json` verisinden hesapla (`basarilarimiz.astro` içindeki `items.length` ve `"31.lik"` gibi sahte eşleşmeleri ayıklayan `firstPlaces` ifadesi); böylece yeni başarı eklendiğinde sayaçlar tutarlı kalır.
- **Taslak ve süreli içerik:** Yayınlanmaya hazır olmayan haberleri `draft: true`, süreli duyuruları `expiresOn` alanıyla işaretle; `publishedNews()` (`src/lib/utils.ts`) yayına yalnız aktif kayıtları alır.
- **Türe göre takım yapısı ve yönlendirmeler:** Takım sayfalarını sezonluk özel ad yerine türe göre adlandır (`title` tür adı, `subtitle` aktif alt takım, slug tür adı: ör. `insansiz-kara-araci`); özel adlı takım ve araçları (`LUNA`, `MATROVER`, `ASHİNA`, `BÜRKÜT`) `altTakimlar: []` listesine ekle, kendi sayfası varsa `sayfa` alanını doldur ve eski slug'ları `astro.config.mjs` `redirects` tablosundan yönlendir. Haberlerde `teams: []` ve `aliases: []` alanlarını kullanarak takım bağlantılarını koru ([ayrıntı](docs/kurallar-ayrinti.md#sabit-kurallar-ve-takim-yapisi)).
- **Yalın depo sınırı:** Bu depoda yalnız MATRO web sitesini ve yayınlanacak topluluk içeriğini tut; genel amaçlı yapay zekâ ve çok modlu içerik üretimi seminer malzemelerini `/Users/wildgenie/Projects/icerik-uretimi-egitim` deposunda geliştir ki site deposu şişmesin.

## MATRO Radyo ve görsel kuralları

- **MATRO Radyo (`src/components/Radyo.astro`, `Header.astro`):** Çalma listesi `src/data/radyo.json`, ses dosyaları `public/media/ses/` altındadır (`matro-radyo*` anahtarlarıyla `localStorage`/`sessionStorage` durumu). Radyo bloklarını `node scripts/radyo-yayin.mjs [ad]`, konuşmaları `node scripts/podcast-tts.mjs`, kapakları `scripts/gemini-gorsel.mjs` ile üret; `GEMINI_API_KEY` değerini yalnız ortam değişkeninden oku ki herkese açık depoya anahtar sızmasın ([plan ve akış](docs/podcast/RADYO-YAYIN-PLANI.md)).
- **Görsel optimizasyonu ve galeriler:** Görselleri `public/media/` altına `sharp` ile optimize edilmiş JPEG (`mozjpeg`, kalite 78-84; kapak ~1600 px, galeri ~1200 px) veya saydam PNG rozet olarak kaydet; birden fazla gerçek fotoğraf varsa hepsini `gallery` dizisine ekle ([örnek sharp kodu](docs/kurallar-ayrinti.md#gorsel-kurallari)).
- **Sponsor rozet kesimi:** Yeni sponsor duyurusunda koordinatları elle tahmin etmek yerine `scripts/crop-sponsor-logos.mjs` içindeki `jobs` listesine satır ekleyip betiği çalıştır; çünkü renk maskesi ve yarıçap normalizasyonu rozetleri aynı ölçüde keser.
- **Görsel kaynak doğrulaması:** Instagram veya Drive'dan görsel ve video çekerken yalnız klasör ya da dosya adına güvenmek yerine dosyayı açıp hangi takıma ve etkinliğe ait olduğunu doğrula, emin olamadığın görseli dışarıda bırak; çünkü kaynak arşivde klasör adlarıyla fotoğraf içerikleri birkaç kez uyuşmadı. Yarım kalan galeri, sponsorluk seçkisi ve video kodlama işlerine başlamadan önce [docs/kurallar-ayrinti.md](docs/kurallar-ayrinti.md#devam-eden-yarim-kalan-isler) bölümünü oku.
