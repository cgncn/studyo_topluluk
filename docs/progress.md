# İlerleme kaydı

## Güncel durum (14/12/2026) — önce bunu oku

Bu bölüm en güncel durumdur. Aşağıdaki eski "Çağan'ı bekliyor" listeleri (07/12) yalnızca geçmiş kaydıdır; maddelerin çoğu kapandı.

**Adresler**
- Site: https://joinstudyo.com (Pages projesi `studyo-topluluk`; www ve joinstudyo.com.tr buraya yönlenir).
- Yönetim: https://studyo-yonetim.pages.dev.
- Girişim paneli: henüz yayında değil. Önerilen Pages projesi `studyo-girisim-paneli`, alan adı `panel.joinstudyo.com`.
- Supabase: Yönetim `jnuegzldptobkhqowunk`, Topluluk `wztqdgbyoiizkudzpqns`.

**Canlıda olanlar:** Aşama 0-5, 4B (4B.1-4B.14), 5.6, 5.7, 5B.1-5B.7, site geri bildirim paketleri (giriş, liquid glass, etkinlik detayı, iz duvarı, mikro animasyonlar), onboarding formları ve Ek bilgi, Aşama 6 (6.1-6.4, 6.6, 6.8). 6.5 Destek talepleri iptal edildi.

**Kapanan eski maddeler:** alan adı (joinstudyo.com alındı), Zoho Mail, Resend alan adı doğrulaması, Topluluk Auth Site URL (https://joinstudyo.com), Topluluk özel SMTP (Resend, noreply@joinstudyo.com) ve Türkçe tasarımlı e-posta şablonları, `PUBLIC_SITE_URL`, harita (artık kendi statik SVG çizimimiz; karo sağlayıcısı kararı düştü).

**Çağan'ı bekliyor**
1. Topluluk'ta admin olacak hesabı seçmek (şu an hiç admin yok; Site yönetimi açılmaz).
2. Girişim paneli Pages projesi: build `pnpm --filter "@topluluk/girisim-paneli..." build`, çıktı `apps/girisim-paneli/dist`, env `NODE_VERSION=22`, `PNPM_VERSION=10.32.1`, `VITE_SUPABASE_URL`, `VITE_SUPABASE_PUBLISHABLE_KEY`; özel alan adı `panel.joinstudyo.com`.
3. Topluluk Auth > Redirect URLs listesine panel adresleri (`/**`).
4. Topluluk Edge Function secret `RESEND_API_KEY` (yeni Resend anahtarı). Ardından `PANEL_URL`, `RESEND_FROM`, Vault `hatirlatma_url` girilir.
5. Yönetim `RESEND_FROM` hâlâ `onboarding@resend.dev` ise `Stüdyo <noreply@joinstudyo.com>` yapılmalı.
6. `sync-contract-v4` etiketi: topluluk `9e99a44` commit'ine, Mac'ten.
7. Görev 6.7: bağımsız girişim başvurusunun alanları, koşulları, değerlendirme süreci.
8. KVKK, kullanım şartları (hukukçu onayı); sonra Kuruluş formlarını açmak (`founding_settings.forms_open` şu an false).
9. Sosyal giriş sağlayıcıları (Google, LinkedIn, GitHub; 14/12 itibarıyla hiçbiri kullanılmadı, açık olup olmadıkları panelden kontrol edilmeli); geri dönüş adresi `https://wztqdgbyoiizkudzpqns.supabase.co/auth/v1/callback`.
10. İçerik: iki yazının onayı, iz duvarı kayıtları ve fotoğrafları, ofis duvarı fotoğrafı (`iz-duvari-arka`), çizim sahnesi dosyası.

**Sıradaki geliştirme:** Görev 6.7 (karar gelince), sonra Aşama 7 ve 8.

## Aşama 6.6: Yatırımlar ve Raporlar sayfaları (13/12/2026)

- `public_investment_totals` (toplam, sayı) ve `public_investments` (şirket adı, kapanış yılı) görünümleri; şirket bazında tutar ve yatırımcı yok.
- Sitede `/yatirimlar` ve `/raporlar` (src/content/reports altındaki PDF ve CSV, ad biçimi `2026-2-faaliyet-raporu.pdf`); altbilgiye iki bağlantı.
- Çağan'ı bekliyor: migration prod'a; ilk rapor dosyası.

## Aşama 6: girişim paneli (13/12/2026, Görev 6.2, 6.3, 6.4, 6.8)

- 6.2 Panel kabuğu: `apps/girisim-paneli` Supabase oturumu, `/giris`, erişim kuralı (`auth/access.ts`), "Stüdyo üyesi" rozeti. Panel yalnız davetle: Yönetim Yayınla `invite_emails` gönderir, sync-in `startup_invites` tablosunu eşitler, `apply_startup_invites()` rolleri verir/geri alır, yeni adreslere Supabase davet e-postası gider (`PANEL_URL`). `current_startup_id()` artık açık panel ister.
- 6.3 Yol haritası (şablon 5 adım, `milestone_templates`), KPI'lar (4 ortak + girişimin kendi), Başarılar (sitede yalnız girişim onaylı, `public_achievements`). Hatırlatma: `hatirlatma` fonksiyonu, cron `panel-hatirlatma-daily` 06:00 UTC, ayın 1'i KPI, kilometre taşına 7 ve 1 gün kala; `panel_reminder_log` tekrarı önler. Resend ayarı yokken yalnız kayda yazar.
- 6.4 Fırsatlar: yönlendirmede son tarih (`deadline_at`) ve durum (Başvuracağım, Geçtim, Başvurdum, Kabul, Ret). Kabul taslak başarı açar, Başvuracağım yol haritasına adım ekler. Durum saatlik çekmeyle Yönetim'e gider.
- 6.5 Destek talepleri ve 6.8 moderasyon Çağan'ın kararıyla yapılmadı (13/12/2026).
- 6.8 Site yönetimi (yönetici panelde): Girişimler (panel durumu, ilerleme, salt okunur panel görünümü), Üyeler (rol, askı, KVKK silme), Şablonlar, Hatırlatmalar, İşlem kaydı (`audit_log`, kişisel değer tutmaz). Üye işlemleri ve kayıt iki adımlı doğrulama (TOTP, aal2) ister.
- sync-contract-v4: `invite_emails`, `deadline_at`, `status` alanları (hepsi isteğe bağlı).
- Çağan'ı bekliyor: panel için Cloudflare Pages projesi ve adresi; Topluluk secrets `PANEL_URL`, `RESEND_API_KEY`, `RESEND_FROM`; Vault `hatirlatma_url`; Auth redirect listesine panel adresi; Auth'ta MFA TOTP açık olmalı; migration'ların prod'a uygulanması ve sync-in, sync-out, hatirlatma deploy.

## Aşama 6 (13/12/2026)

Görev 6.5 (Destek talepleri) Çağan'ın 13/12/2026 kararıyla kalktı: girişim panelinde Destek talepleri ve Başvurular menüsü yok, 6.8'deki moderasyon da yok. 6.7 yer tutucu.

### Görev 6.1: Başvurunun Yönetim kaydına bağlanması

- Harita listesindeki bir girişimden gelen başvuru ya da güncelle/kaldır isteği, kaydın Yönetim kimliğini (`yonetim_org_id`) yükünde taşır; ziyaretçinin gönderdiği aynı adlı alan silinir (`20261213100000_application_org_link`, pgTAP `application_org_link.test.sql`). Yönetim, kararı bununla doğru kuruma uygular.

## Girişim haritası: kendi statik çizimimiz (11/12/2026)

- Leaflet ve OpenStreetMap karoları kalktı. Harita, OpenStreetMap verisinden kendi çizdiğimiz statik bir SVG: kaydırılmaz, yakınlaştırılmaz, Porsuk tonlarında (`lib/eskisehirMap.ts`, üretici `scripts/eskisehir-map/build.py`).
- Haritada yalnız ana noktalar: Eskişehir OSB (Teknopark merkez kampüsü), Anadolu, Osmangazi ve Eskişehir Teknik üniversiteleri (Teknopark), Hasan Polatkan Havalimanı, Eskişehir Garı, Porsuk Çayı. Girişimler `mark` iz noktaları; tıklanınca cam kart açılır, kartta girişimin sayfası.
- `girisimler-harita` fotoğraf yuvası kalktı; harita bölüm başlığının hemen altında, "Girişimini haritaya ekle" cam kutusu haritanın alt kenarında. Künye cam kutuda: "Çizim: Stüdyo · Harita verisi: © OpenStreetMap katkıcıları" (ODbL).
- Girişim yokken harita yine görünür, üstünde kısa not. Liste haritanın altında her zaman açık; Harita/Liste düğmesi kalktı.

## Girişimler açılışı, üç ortaklık yolu, Etkinlikler yan yana (10/12/2026, Görev 4B.14)

- Sayılar sahnesi Girişimler'den kalktı. Yerine `components/GirisimlerIntro.astro`: üç fotoğraf, cam slogan balonu, yerleşme hareketi (transform + clip-path, CLS 0). Fotoğraf yuvaları `girisimler-atolye`, `girisimler-eller`, `girisimler-ekip`, `girisimler-harita`; dosyalar gelene kadar yer tutucu.
- Kuruluş sekmeleri yerine üç kart (`components/Founding.astro`); yeni sayfalar `/acik-cagrilar`, `/fikrini-getir`, `/kurucu-basvurusu`. Oturum yoksa kart `/giris?kayit=1&next=` adresine gider; hedef `lib/next.ts` ile saklanır ve profil hesap hazır olunca açar. Profilde "Kurucu başvurusuna devam et".
- "Açık projeler" her yerde "Açık çağrılar"; eski bağlantılar çalışıyor.
- Harita bölümünde fotoğraf ve cam kutuda "Girişimini haritaya ekle".
- Etkinlikler: iki alan yan yana, görsel kartlar (`components/EventCard.astro`), sağ üstte "Takvime abone ol".
- Yerel Lighthouse: Girişimler 0.99-1.00, Etkinlikler 1.00, CLS 0. Testler 210/210.
- Açık buzlu cam (Çağan, 10/12/2026 gece): füme cam yerine tüm cam yüzeyler `neutral-0` dolgulu, blur 18px, ince çizgili, yazı koyu; footer paneli yuvarlak köşeli (`radius-lg`) ve manzara görselinin üstünde %60 (`components/SiteFooter.astro`, `footer-manzara`). `smoke-900` tokenı kaldırıldı. Kurallar `docs/design-system/05-grid-ve-geometri.md`.
- Bekleyen: gerçek fotoğraflar (footer-manzara dahil); etkinlik katılım bağlantısı ve yarışma son başvuru alanı (veri modelinde yok).

## Liquid glass üst bar ve Kuruluş'un Girişimler'e taşınması (10/12/2026, Görev 4B.13)

- Cam efekti yasağı kalktı (Çağan, 10/12/2026); kapsül, gradient ve glow yasakları sürüyor. Kurallar `docs/design-system/05-grid-ve-geometri.md` "Cam yüzey".
- Üst bar: cam logo balonu, ortada Girişimler / Etkinlikler anahtarı (ana sayfada Girişimler seçili), sağda yuvarlak cam profil düğmesi (oturum varsa `/profil`, yoksa `/giris`). Mobil menü kalktı.
- Sayfa geçişi CSS view transition ile (`styles.css`), bağlantılar speculation rules ile önceden çekiliyor; istemci router'ı yok.
- Kuruluş bölümü `/girisimler` içinde sayılar sahnesinden sonra (`components/Founding.astro`); `/kurulus` 301 ile `/girisimler#kurulus`. Formlar sekme açılınca yükleniyor (`islands/LazyForm.tsx`), böylece Girişimler'in performansı korunuyor.
- Yerel Lighthouse (6 sayfa, 3 tur): performans 0.99-1.00, LCP en çok 2,034 ms.
- Geri bildirim turu (10/12/2026): üst bar sayfanın üstünde yüzüyor (beyaz şerit yok); anahtar önce kayıp sonra sayfayı açıyor; Girişimler tamamen Porsuk yeşili (`theme-porsuk`); fotoğraflar çerçevesiz; harita sitenin renklerinde ve ana sayfanın vitrin bölümünde; açıklama ve görsel sahibi yazıları cam kutuda; ana sayfa karşılaması tam ekran fotoğraf + cam panel; `public/_headers` ile `/_astro/*` bir yıl önbellekte.

## Arama ve paylaşım dosyaları (10/12/2026)

- Her sayfada sekme simgesi (`/favicon.png`), telefon simgesi (`/apple-touch-icon.png`) ve varsayılan paylaşım görseli (`/og.png`); hepsi derlemede `packages/ui` el izinden ve `brand` token'ından üretilir (`lib/og.ts`). Girişim sayfaları kendi görselini korur.
- `/sitemap.xml` derlemede üretilen sayfalardan yazılır (giriş, profil, başvuru durumu ve 404 hariç); `/robots.txt` onu gösterir. Testler `apps/site/tests/seo.test.ts`.
- Canlıda canonical adresi bir süre açılmayan `studyo-topluluk-site.pages.dev` idi; 10/12/2026'da Cloudflare Pages'teki `PUBLIC_SITE_URL` `https://studyo-topluluk.pages.dev` yapıldı ve canlıda doğrulandı. Alan adı alınınca bu değer de değişecek.

## Hata sınırı (10/12/2026)

- Sitede sayfaya bağlanan her React adası artık kendi hata sınırıyla sarılı (`islands/ErrorBoundary.tsx`): çizim hatasında boşluk yerine "Bir şeyler ters gitti." ve "Sayfayı yenile" çıkar. Yeni bir ada sarılmadan eklenirse `tests/error-boundary.test.tsx` kalır. Olay işleyicisi ve veri isteği hataları kapsam dışı.

## Panel arayüz düzeltmeleri (10/12/2026)

- PR #36 birleşti: etkinlik türü renk token'ları ve harita kutularının koyu tema uyumu. Etiket `design-tokens-v2`.
- Yönetim tarafı studyo_yonetim#44: vendor bu etikete eşitlendi. Migration `20261213110000_event_types.sql`, main'deki daha yeni migration'lardan sonra gelsin diye `20261219100000_event_types.sql` adıyla uygulandı (production). Topluluk veritabanında değişiklik yok.

## Aşama 4B (07/12/2026)

Yönerge sırası: 4B.9, 4B.11 (yonetim deposu, notları `studyo_yonetim/docs/progress.md`'de), 4B.1, 4B.2, 4B.3, 4B.4, 4B.10, 4B.7, 4B.8, 4B.5, 4B.6, sonra 4B.12. Her görev ayrı dal ve PR. Metinler `docs/site-metinleri.md` 3. sürümden (studyo_topluluk#22); seçenekli satırlarda Çağan seçene kadar "önerim" işaretli seçenek kullanılıyor.

### Görev 4B.12: "Bir iz bırak" ana sayfası, çizim sahneleri, İz duvarı (iki depo)

- Metinler `docs/site-metinleri.md` 4. sürümden, görsel yuvaları `docs/site-gorseller.md` 2. sürümden (docs PR'ı studyo_topluluk#33). Ana sayfa sırası: Karşılama "Bir iz bırak.", Ne/neden/nasıl (üç satır), kısa manifesto (üç cümle, TextReveal, `#biz`), `#nasil` altı çizim sahnesi, katılım çağrısı ve imza, İz duvarı, Birlikte kurduklarımız, Ekip aradığımız projeler, Bir sonraki buluşma.
- Kaldırılanlar: dört katkı, altı adım, Kurucuları nerede buluyoruz, Eskişehir bölümü, uzun manifesto ve yuvaları (`manifesto-*`, `isimiz`, `yol-*`, `sayi-*`, `kapanis`, `eskisehir-merkez`). Sayılar sahnesi `/girisimler`'in en üstüne taşındı. Yeni yuvalar: `yazi-nasil-kuruyoruz` (3:2), `yazi-neden-eskisehir` (21:9); yazı sayfası kapak yuvasını gösterir.
- Çizim sahneleri (`components/home/Scenes.astro`, `lib/sketch.ts`): koyu zemin, tam ekran yapışkan sahne; kaydırma çizgileri ileri-geri çizer (stroke-dashoffset, feTurbulence kalem dokusu), sahne sonunda silinir, son sahne çizili kalır. dotLottie dosyası gelene kadar beyaz SVG yer tutucular. Oynatıcı yalnız bölüm bir ekran yaklaşınca yüklenir. Reduced-motion'da ve JS yokken altı çizim çizili ve alt alta. "Bu süreci ayrıntılı oku" bağlantısı yalnız `birlikte-nasil-kuruyoruz` yazısı yayındayken görünür.
- İmza: "İlk iz insandan." kaydırmayla beyazdan `--st-mark` rengine döner, altında el izi alttan yukarı açılır (`data-scrub`, `scrubProgress`). El izi şimdilik PNG olduğu için açılma kırpma ile; gerçek çizgi çizimi SVG işaret gelince.
- İz duvarı: `pub_iz_wall` tablosu (anon/authenticated erişimi kapalı), `public_iz_wall` görünümü, herkese açık `iz` kovası (5 MB, JPG/PNG/WebP). Sözleşmeye `iz_wall` eklendi (ek alan, sürüm 1 kaldı). `sync-in` Yayınla'dan gelen kısa ömürlü imzalı bağlantıdan fotoğrafı kopyalar, yol değişmezse yeniden kopyalamaz, yayından düşen fotoğrafları siler. Yalnız yazılı izinli ve yayınlanmış kayıtlar gelir. Sitede 4:5 çerçeve ızgarası; kayıt yokken "Duvardaki ilk iz senin olabilir." ve "Gel, beraber kuralım".
- Kuruluş: "Kütüphanemiz" sekmesi "Açık projeler" oldu, metinler §15'ten (çapa `#kutuphane` bağlantı kararlılığı için aynı kaldı).
- Production: `20261209100000_iz_wall.sql` uygulandı, `sync-in` yeniden dağıtıldı (Yönetim'den önce).
- Testler: pgTAP `iz_wall.test.sql` (8), sözleşme testleri, `tests/home.test.ts` yeni sıra ve altı sahne, kaldırılan bölümler yok, `/girisimler`'de sayılar sahnesi; `tests/motion.test.ts` sahne ve scrub hesabı. 194 vitest geçti.
- Lighthouse kapısı yeni ana sayfayla yeniden çalıştırıldı (yerel, mobil, 3 koşu medyanı): ana sayfa performans 100, erişilebilirlik 96, en iyi uygulamalar 96, SEO 100, LCP 756 ms, CLS 0. Diğer altı sayfa performans 98–100, en düşük LCP `/giris` 2,374 ms. Ana sayfadaki 96'nın nedeni TextReveal'in henüz yanmamış soluk kelimeleri (kontrast denetimi yüklemedeki durumu ölçüyor); okununca ve reduced-motion'da tam opaklık.

### Görev 4B.6: Lighthouse kapısı

- `lighthouserc.json`: yedi adres (ana sayfa, kuruluş, girişimler, etkinlikler, haberler, başvuru, giriş), 3 koşu, medyan; dört kategori ≥ 90, LCP ≤ 2,500 ms, CLS ≤ 0.1. CI'da `lighthouse` işi, raporlar artefakt olarak.
- Düzeltmeler: logo WebP ve boyutlu (`/giris` LCP 3.7 sn'den kapı altına), dört yazı tipi dosyası önceden yükleniyor, girişte Supabase istemcisi ve zod tembel yükleniyor. Derlenmiş sitede odak halkası, `outline-none` yok ve pozitif tabindex yok testleri (studyo_topluluk#32).

### Görev 4B.5: Alt sayfaların cilası ve boş durumlar

- Ortak `EmptyState` (kesik çizgili çerçeve, §13'ten tek cümle, tek eylem): Girişimler "Girişimini ekle" (harita kayıt formu), Etkinlikler ve Yarışmalar "Takvime abone ol" (`/events.ics`), Yazılar "Bizi takip et" (`/sosyal-medya`). Kütüphanemiz boş durumu 4B.7'de, Giriş penceresi 4B.8'de bu dile getirildi; Destek talepleri `/kurulus`'a yönleniyor.
- `Page` sayfa başında kısa büyük başlığın altına `sayfa-girisimler`, `sayfa-etkinlikler`, `sayfa-yazilar` yuvalarını koyar (görsel yokken yer tutucu). Etkinlik, yarışma ve yazı kartları `Reveal` ile gelir.
- Çıplak "yok" satırı kalmadı: boş geçmiş etkinlik arşivi ve boş aylık başvuru tablosu gizlenir; seçili sektörde girişim yoksa "Tüm sektörler" düğmesi filtreyi sıfırlar. Migration yok (studyo_topluluk#30).

### Görev 4B.8: Tek giriş ve sosyal giriş

- `/giris` tek pencere ("Stüdyo'ya hoş geldin"): Google, LinkedIn (`linkedin_oidc`), GitHub ile devam et ve e-posta bağlantısı. Ayrı "üye ol" yok; hesap yoksa ilk girişte oluşur. Her sağlayıcı düğmesi yalnız Supabase Auth'ta o sağlayıcı açıkken görünür (site `/auth/v1/settings`'i okur); şu an üçü de kapalı, yalnız e-posta görünüyor. GitHub'ın yanında el çizimi ok ve "yazılımcılara öneriyoruz" notu.
- İlk girişte profil sayfası karşılama adımını gösterir: ad, başlık, ilgi alanları, KVKK açık rıza; altta "CV'ni, portföyünü ve diğer ayrıntıları sonra profiline ekleyebilirsin." Rıza olmadan hesap tamamlanmaz (`complete_onboarding`, rıza zamanını yalnız veritabanı yazar). 4.7 formuyla üye olanlar tamamlanmış sayılır.
- Sağlayıcıdan gelen ad ve fotoğraf (LinkedIn/Google/GitHub) ön doldurulur; fotoğraf yüklenmemişse sağlayıcı fotoğrafı kullanılır. GitHub ile girenin kullanıcı adı veritabanınca yazılır; üye isterse açık kartında herkese açık depoları (çatal ve arşiv hariç, en çok 6) listelenir. Profil varsayılan olarak gizli; kurucu başvurusu ve CV her durumda yalnız Stüdyo'ya görünür.
- Profil sayfası: ilgi alanları, GitHub depo seçeneği, CV (kurucu başvurusundaki, kısa imzalı bağlantıyla), görselli iş kartları (özel kova, imzalı bağlantı). Girişim kullanıcıları da aynı düğmeden girer; girişim paneli yetkisi davetle gelmeye devam eder. Yönetim paneli değişmedi.
- Testler: pgTAP `single_sign_in.test.sql` (14), `apps/site/tests/signin.test.ts`, derlenmiş sitede tek pencere.

### Görev 4B.7: Kuruluş sayfası, Kütüphanemiz ve iki form (iki depo)

- `/kurulus` (site-metinleri §12): başlık, alt cümle ve `/#nasil` bağlantısı, `sayfa-kurulus` yuvası, üç sekme (Kütüphanemiz / Fikrini getir / Kurucu olmak için başvur). Sekmeler adres çapasıyla açılır (`#kutuphane`, `#fikir`, `#kurucu`), ok tuşlarıyla gezilir. Üst barda üçüncü bağlantı artık "Kuruluş" (Yazılar alt bilgide kaldı); "Gel, beraber kuralım" düğmesi `/kurulus`'a gider; Girişimler altındaki "Destek talepleri" sekmesi kalktı ve `/destek-talepleri` ve `/girisimler/destek-talepleri` 301 ile `/kurulus`'a.
- Kütüphanemiz: `public_library_projects` görünümünden kartlar (sektör, aşama, aranan roller); "Bu ekibe katıl" kurucu sekmesini o proje işaretli açar. Ana sayfadaki önizleme ilk üç kartı gösterir; liste boşsa §13 boş durumu ve "Kurucu profilini gönder".
- Formlar giriş ister; KVKK ve gizlilik/fikri haklar kutuları zorunlu; onay zamanlarını veritabanı yazar. Fikir formu `idea_submissions`'a; kurucu başvurusu (üye başına bir tane, sonradan güncellenebilir) `founder_applications`'a, CV özel `cv` kovasına (PDF, 5 MB), işler `portfolio_items`'a (isteğe bağlı görsel özel `portfolio` kovasına). Her satırı yalnız sahibi görür; anon ve diğer üyeler hiçbir şey göremez. Durumu üye değiştiremez; Yönetim'in kararı Yayınla ile döner ve profilde "Başvurularım" altında görünür. Şehir kısıtı yok.
- Formlar `founding_settings.forms_open` ile açılıp kapanır; varsayılan kapalı (kullanım şartları onaylanana kadar). Kapalıyken "Başvurular şu an kapalı." yazar. `/kullanim-sartlari#kurulus` yer tutucu bölüm.
- Senkron: `sync-out` saatlik çekmeye `idea_submissions` ve `founder_applications`'ı ekler (`founding_pull`, ad ve e-posta ile; CV dosyası gitmez, yalnız `has_cv`). `sync-in` Yayınla'dan `library_projects`'i (kütüphane listesi) ve `founding_decisions`'ı (durum) alır. CV'yi Yönetim'deki yetkili kişi `cv-link` fonksiyonundan (HMAC imzalı istek) 5 dakikalık imzalı bağlantıyla açar.
- Testler: pgTAP `founding.test.sql` (22), `apps/site/tests/founding.test.ts`, sözleşme testleri, derlenmiş sitede `/kurulus` ve yönlendirme.

### Görev 4B.10: Girişim vitrini ve girişim sayfaları (iki depo)

- Veri: Yönetim'de kuruma sayfa adresi (slug), tek cümlelik tanım, açıklama, aşama, web/sosyal bağlantılar ve aranan roller; ekip (`organization_team_members`) ve faaliyetler (`organization_activities`) ayrı tablolar (yonetim PR'ı). Yayınla bunları listelemeyle birlikte gönderir; ekip üyesi yalnız Yönetim'de "sitede görünme rızası" işaretliyse ad, rol ve LinkedIn ile gider. Değerleme, tur ve hisse alanı hiçbir yerde yok; sözleşme (`sync-contract`) bu alanları ve ekip üyesinde ad/rol/LinkedIn dışında her şeyi reddeder.
- Topluluk: `pub_startups`'a sayfa alanları, `public_startups` görünümüne sona eklendi (migration production'a uygulandı). `sync-in` yeni sözleşmeyle yeniden dağıtıldı.
- `/girisimler/<slug>`: her yayınlanan listeleme için statik sayfa. Kapak, logo, ad, tanım, sektör/aşama/"Stüdyo ortaklığı" rozetleri; Ne yapıyor; Ekip (`girisim-<ad>-ekip-<kişi>` yuvası); Faaliyetler zaman çizgisi; Ekip arkadaşı arıyor + "Bu ekibe katıl" (şimdilik `/basvuru`, 4B.7'de Kuruluş'a dönecek); Konum (küçük harita); Bağlantılar. Verisi olmayan bölüm hiç basılmaz. Slug yoksa addan üretilir; `kayit` ve `destek-talepleri` adresleri ayrılmış.
- Her sayfada Open Graph görseli (`/girisimler/<slug>/og.png`, derlemede sharp ile: kapak varsa kapak, yoksa logo ya da el izi marka renginde; yazı çizilmez) ve schema.org Organization JSON-LD. `Base` düzeni artık `og:*` ve `jsonLd` basabiliyor.
- Ana sayfa vitrini: kapak kartlarının kendiliğinden yavaşça kayan satırı; üzerine gelince, odaklanınca, ekran dışındayken durur; Tab ile kartlar gezilir. Reduced-motion'da ya da JS yokken durağan ızgara. Altında harita; haritadaki işaret ve listedeki ad girişim sayfasını açar.
- Testler: `apps/site/tests/venture.test.ts` (boş bölüm yok, slug, bağlantı süzme, sabit rotalarla çakışma, JSON-LD'de para alanı yok, vitrin döngüsü), derlenmiş sitede girişim sayfalarında boş başlık ve "değerleme/yatırım turu/hisse oranı" yok; pgTAP `venture_pages.test.sql` (iki depoda: rızasız üye yayına gitmiyor, anon yazamıyor, slug/aşama denetimi); sözleşme testleri; yonetim e2e `site-sayfasi.spec.ts`.

### Görev 4B.4: Sayılar sahnesi

- `src/components/home/Numbers.astro`: bölüm sabitlenir (`Pin`, 5 ekran), dört sayı sırayla tek tek ekrana gelir (Proje, Üye, Etkinlik, Katılımcı; `site-metinleri.md` 8. bölüm sırası). Her panelde metrik adı, ekranı kaplayan büyük sayı (CountUp, panel ekrana geldiğinde sayar), bağlam cümlesi ve `sayi-*` yuvası. Paneller arası geçiş opaklık, hareket tokenlarıyla.
- Eşik ve çağrı cümleleri `src/lib/numbers.ts`'te (Proje 3, Üye 100, Etkinlik 5, Katılımcı 100). Sayı eşiğin altındaysa ya da yoksa yerinde çağrı cümlesi çıkar; sayı gösterilmez. Veri derleme anında `public_counters`'tan; altta "Son güncelleme: DD/MM/YYYY" (gösterilen metriklerin en yenisi). Production'da şu an dört sayı da 0, yani sitede dört çağrı cümlesi görünüyor.
- `motion.ts`: sabitlenen bölümde `[data-pin-step]` panellerinden ilerlemeye düşeni `data-active` alır (`activeStep`); bu panellerdeki CountUp görünürlükle değil etkinleşmeyle başlar.
- Reduced-motion (Playwright, 375 px): `motion-on` yok, dört panel alt alta, opaklık 1, sabitleme yok; CLS 0.001. Hareket açıkken yalnız etkin panel görünür.
- Testler: `tests/numbers.test.ts` (sıra, eşik ve cümleler `site-metinleri.md` tablosuyla birebir; eşik kuralı; son güncelleme; adım seçimi), `tests/home.test.ts` (derlenmiş sayfada dört panel, Proje ilk, her panelde ya sayı ya çağrı).
- Not: ana sayfadaki harita önizlemesi (`client:visible`) karo istekleri yüzünden sayfanın `load` olayını geciktiriyor; 4B.6 Lighthouse ölçümünde bakılacak.

### Görev 4B.3: Ana sayfa anlatısı

- Ana sayfa `site-metinleri.md` 3. sürüm sırasıyla yeniden kuruldu (`src/components/home/`): Karşılama, Stüdyo'nun işi, `#nasil` Birlikte nasıl kuruyoruz?, `#biz` manifesto, Kütüphanemiz önizlemesi, Girişimler vitrini, Kurucuları nerede buluyoruz?, sayılar, Bir sonraki buluşma, Neden Eskişehir?, kapanış. "Ne değiliz" bölümü yok. Tüm metinler `src/lib/content.ts`'te dosyadan birebir; karşılama başlığında "[A, önerim]" kullanılıyor.
- Karşılama: tam ekran (masaüstü), "Gel, beraber kuralım" (`/basvuru`) ve `#nasil`'a kayan "Nasıl kuruyoruz" ilk ekranda; yanında Parallax'lı `hero-eskisehir` yuvası. 375 px'te düğmenin alt kenarı 585 px (ekran 812), yatay taşma yok.
- `#nasil`: altı adım; masaüstünde bölüm sabitlenir ve adımlar kaydırmayla sola akar (`Pin desktopOnly`, `--pin-progress`), mobilde ve reduced-motion'da dikey akar. "Yatırım geldiğinde" ayrı kutu, adımların altında. 1440×900 ve 1280×720'de başlık üst barın altında kalmıyor, son adım ekrana sığıyor.
- Kütüphanemiz önizlemesi şimdilik 13. bölümdeki boş durumu gösteriyor (halka açık liste 4B.7'de gelecek); eylem "Kurucu profilini gönder". Vitrin `public_startups`'tan ilk altı girişim (Stüdyo ortakları önce), kapak yuvası `girisim-<ad>-kapak` ve harita önizlemesi (`client:visible`); dönen vitrin ve girişim sayfaları 4B.10'da. Sayılar Proje ilk sırada düz satır; sahneye 4B.4'te dönüşecek.
- Görsel yuvaları: altı adım için `yol-fikir`, `yol-projelendirme`, `yol-ekip`, `yol-sozlesme`, `yol-sirket`, `yol-buyutme`; Stüdyo'nun işi için `isimiz`; `yol-topluluk` ve `yol-yarisma` topluluk bölümüne geçti. `docs/site-gorseller.md` buna göre güncellendi.
- Test (`tests/home.test.ts`): bölüm sırası, karşılamada düğme ve `#nasil` bağlantısı, altı adım ve ayrı yatırım kutusu, `#biz`'de manifesto, metinde "yarat", "var etmek", "ödül", "ne değiliz", "değerleme", "yatırım turu" geçmiyor.

### Görev 4B.2: Hareket altyapısı ve görsel yuvaları

- `src/lib/motion.ts` (kütüphane yok; sayfaya gömülü küçük bir betik) ve `src/components/motion/`: Reveal, Parallax, Pin (`--pin-progress` 0–1), CountUp (DD binlik virgül), TextReveal (kelime kelime). Reveal ve Parallax, destekleyen tarayıcıda CSS scroll-driven animations ile çalışır; desteklemeyende IntersectionObserver ve kaydırma dinleyicisine düşer. Süre ve eğri yalnız hareket tokenlarından (`--st-motion-*`, `--st-ease`).
- Gizleyen ya da sabitleyen her kural `prefers-reduced-motion: no-preference` ve `html.motion-on` (betik çalıştı) altında; reduced-motion'da ya da JS yokken içerik olduğu gibi görünür. Playwright ile ölçüldü (375 px): reduced-motion'da `motion-on` yok, bütün kelimeler ve Reveal blokları opaklık 1, Parallax dönüşümü yok, CLS 0.0007.
- Derleme notu: CSS küçültücü `animation-timeline: view()`'u `animation` kısaltmasının içine katıp geçersiz yapıyordu; zaman çizelgesi ayrı `@supports` bloğunda, test bunu denetliyor.
- `ArtSlot`: en-boy oranı (mobil kırpım dahil), odak noktası, alt metin; `src/assets/gorseller/<yuva-adı>.jpg|png` varsa `astro:assets` ile AVIF/WebP ve boyutlarıyla basılır, yoksa marka deseni (süreç ızgarası ve açık daire) ve "görsel gelecek · <yuva>" etiketi. Yuva listesi `src/lib/artSlots.ts`, `docs/site-gorseller.md` tablosuyla birebir; test ikisini karşılaştırıyor. Listede olmayan adla ArtSlot derlemeyi durdurur.
- İlk kullanım: ana sayfa `#biz` manifestosu TextReveal, `manifesto-1` (Parallax) ve `manifesto-2` (Reveal) yuvaları.

### Görev 4B.1: Bilgi mimarisi ve üst bar

- Üst bar: solda logo, ortada Girişimler, Etkinlikler, Yazılar, sağda Giriş. "Birlikte kuralım" düğmesi üst bardan kalktı; "Gel, beraber kuralım" ana sayfanın karşılama alanında (4B.3 karşılamayı yeniden kuracak). Kaydırınca bar 80 px'ten 64 px'e iner ve arka planı yarı saydam olur (hareket tokenları, reduced-motion'da 0 ms). Mobilde tam ekran menü (Esc kapatır, Tab menü içinde kalır, odak düğmeye döner).
- Destek talepleri Girişimler altında sekme (`/girisimler/destek-talepleri`), Yarışmalar Etkinlikler altında sekme (`/etkinlikler/yarismalar`). Hakkında sayfası kaldırıldı; içerik ana sayfada `#biz` bölümünde (manifesto metni).
- 301 yönlendirmeler `apps/site/public/_redirects` (Cloudflare Pages): `/hakkimizda` → `/#biz`, `/destek-talepleri` → `/girisimler/destek-talepleri`, `/yarismalar` → `/etkinlikler/yarismalar` (sonunda / olan biçimleri de).
- Alt bilgi: Kurumsal ve Yasal iki bağlantı sütunu, sosyal medya bağlantısı, "İlk iz insandan." imzası ve 14. bölümdeki kısa açıklama. Sosyal medya hesap adresleri henüz yok; bağlantı `/sosyal-medya` sayfasına gidiyor.
- Testler (`tests/built-site.test.ts`): üst barda en fazla üç bağlantı ve Giriş, başvuru düğmesi yok; derlenmiş sitedeki tüm iç bağlantılar (yönlendirmeler ve `#` hedefleri dahil) bir dosyaya çıkıyor; kaldırılan her adres 301 ile var olan bir hedefe gidiyor.

## Özet (07/12/2026): Aşama 4 ve 5 bitti

Bu çalışmada yönerge sırasıyla yapıldı: dört Excel production'a aktarıldı, 3.8 ve 3.9, Aşama 4 (4.1–4.7) ve Aşama 5 (5.1–5.5). Kapılar beklenmedi. Her görev ayrı dal ve PR; CI yeşil olunca birleştirildi. Aşama 5 bitti, burada duruldu. Ayrıntılar aşağıdaki görev bölümlerinde (Topluluk görevleri `studyo_topluluk/docs/progress.md`, Yönetim görevleri `studyo_yonetim/docs/progress.md`).

### Biten görevler

- Production Excel içe aktarma: 233 kurum, 21 kişi (dry-run sonra gerçek; tekrar çalıştırınca 0 ekliyor).
- Yönetim: 3.8 Bugün özeti, 3.9 zaman çizelgesi, 4.6 Yayınla, 5.1 ilişki hattı, 5.2 etkinlikler ve yarışmalar (CSV katılımcı içe aktarma), 5.3 görevler ve belgeler, 5.4 fırsat takibi, 5.5 hatırlatma altyapısı.
- Topluluk: 4.1 site iskeleti, 4.2 canlı sayaçlar ve etkinlikler, 4.3 girişim başvuru formu, 4.4 girişim haritası, 4.5 açık veri ve gece derlemesi, 4.7 üyelik ve profil.

### Production'a çıkanlar

- Yönetim (`studyo-yonetim`, jnuegzldptobkhqowunk): tüm migration'lar `20261207150000_reminders.sql` dahil uygulandı. Edge Function'lar: `cek`, `invite-user`, `yayinla`, `hatirlatma` (çağıransız istek 401). Cron: `cek-hourly`, `hatirlatma-hourly`. Panel Cloudflare Pages'e main'den otomatik çıkıyor (Kişiler, Kurumlar, İlişki hattı, Etkinlikler, Görevler, Belgeler, Fırsatlar, Yol haritası, Zaman çizelgesi, Harita, Yayın, Yedek, Hesaplar, Denetim).
- Topluluk (`studyo-topluluk`, wztqdgbyoiizkudzpqns): tüm migration'lar `20261207130000_member_profiles.sql` dahil uygulandı (başvuru formu, `public_startups.id`, üye profilleri ve `avatars` kovası). Edge Function'lar: `sync-in`, `sync-out`. Site Cloudflare Pages'te yayında: `studyo-topluluk.pages.dev` (alan adı henüz yok, aşağıda 1).
- Zaten ayarlı olanlar: iki projede aynı `SYNC_SECRET`, Yönetim'de `TOPLULUK_SYNC_URL` ve `PANEL_URL`, Vault'ta `cek_url`. Yalnızca `sb_publishable_` ve `sb_secret_` anahtarları kullanılıyor; eski (legacy) anahtar hiçbir kodda okunmuyor.

### Çağan'ı bekliyor (07/12/2026, ESKİ — güncel liste en üstte)

1. **Alan adı al (studyo.com vb. araştır).** Uygun alan adlarını ve fiyatlarını araştır, birini al. Pek çok madde buna bağlı: Resend gönderen adresi (2), sitenin ve panelin adresi, Topluluk Auth Site URL'si (6), `PUBLIC_SITE_URL`. Site şimdilik `studyo-topluluk.pages.dev` adresinde.
2. **Resend gönderen alan adı (Görev 5.5).** Anahtar girildi ve hatırlatma e-postası uçtan uca çalıştı (aşağıda "Doğrulama"). Ama `RESEND_FROM` şu an Resend'in deneme göndericisi `onboarding@resend.dev`; bu gönderici yalnızca Resend hesabının sahibine e-posta atabilir, ekibin diğer üyelerine gitmez. Alan adını aldıktan sonra Resend'de doğrula (DNS kayıtları) ve: `npx supabase secrets set RESEND_FROM="Stüdyo <hatirlatma@alanadin>" --project-ref jnuegzldptobkhqowunk`.
3. **KVKK metinleri (K16, Görev 4.7).** Aydınlatma metni ve açık rıza metni (hukukçu onayıyla). `/kvkk` sayfası şu an yer tutucu; metni `apps/site/src/pages/kvkk.astro` içine koymak yeterli. Kullanım şartları da aynı durumda.
4. **Görev 6.7: bağımsız girişim başvurusunun içeriği.** Karar verildi: `independent_startup` ayrı başvuru türü (iki projenin enum'unda da var, aşağıda). Görev 6.7'nin yazılabilmesi için senden gerekenler:
   - **Formun alanları:** başvuru formunda hangi sorular olacak, hangileri zorunlu.
   - **Başvuru koşulları:** kimler başvurabilir (aşama, kuruluş, ekip, bölge vb.).
   - **Değerlendirme süreci:** kim değerlendirir, puanlama ölçütleri, aşamalar ve yanıt süresi.
5. **Topluluk Supabase Auth ayarları (Görev 4.7).** Authentication > URL Configuration: Site URL sitenin alan adı, yönlendirme adreslerine `https://<alan adı>/profil`. Özel SMTP (yerleşik e-posta saatte birkaç gönderimle sınırlı; Resend'in SMTP'si de olur) ve Türkçe e-posta şablonu. Bunlar olmadan production'da üyelik bağlantısı doğru adrese gitmez.
6. **Yönetim Supabase Auth: MFA (TOTP) açık mı kontrol et.** Authentication > Multi-Factor'da TOTP açık değilse admin girişi ikinci adımda takılır. Panelin Site URL'si ve davet yönlendirmesi panel adresine ayarlı olmalı.
7. **İsteğe bağlı: Turnstile (Görev 4.3).** Başvuru formunda şimdilik bal küpü ve e-posta sınırı var. Bot sorunu olursa Cloudflare Turnstile site anahtarı açman gerekir.
8. **Karar: harita karo sağlayıcısı (Görev 4.4).** Harita OpenStreetMap'in genel sunucusunu kullanıyor (düşük trafik için uygun). Trafik artarsa bir karo sağlayıcısı seçmek senin kararın.
9. **Karar: açık veri lisansı (Görev 4.5).** CC BY 4.0 yazıldı. Başka bir lisans istersen `packages/shared/src/openData.ts` içindeki `DATA_LICENSE`.
10. **Karar: Senkron ekranı kapsamı.** "Şimdi çek" düğmesi ve son çekme/yayın listesi ayrı bir ekran olarak yapılmadı (Bugün'de son senkron durumu, Yayın ekranında son 10 yayın var). Ayrı ekran istenirse kapsamını belirle.
11. **Kuruluş formlarını aç (Görev 4B.7).** Kullanım şartlarının fikirler, başvurular ve fikri haklar bölümü hukukçu onayından geçince `/kullanim-sartlari` sayfasındaki `#kurulus` bölümüne metni koy ve formları aç: Topluluk SQL Editor'de `update public.founding_settings set forms_open = true;`. O zamana kadar sekmeler görünür ama gönderim kapalı.
12. **Sosyal giriş sağlayıcılarını aç (Görev 4B.8).** Kod hazır; sağlayıcı açılınca düğmesi sitede kendiliğinden görünür, yeniden derleme gerekmez. Üçünde de geri dönüş adresi aynı: `https://wztqdgbyoiizkudzpqns.supabase.co/auth/v1/callback`. Önce 5. maddedeki Site URL ve `https://<alan adı>/profil` yönlendirmesi ayarlı olmalı.
    - **Google:** Google Cloud Console > APIs & Services > OAuth consent screen (uygulama adı Stüdyo, destek e-postası); Credentials > Create credentials > OAuth client ID > Web application; Authorized redirect URI: yukarıdaki adres. Sonra Supabase (Topluluk) > Authentication > Sign In / Providers > Google > Enable; Client ID ve Client Secret'ı gir.
    - **LinkedIn:** linkedin.com/developers > Create app (bir LinkedIn şirket sayfasına bağlanır); Products sekmesinde "Sign In with LinkedIn using OpenID Connect" ekle; Auth sekmesinde Authorized redirect URL: yukarıdaki adres. Supabase > Providers > **LinkedIn (OIDC)** > Enable; Client ID ve Primary Client Secret.
    - **GitHub:** GitHub > Settings > Developer settings > OAuth Apps > New OAuth App; Homepage URL sitenin adresi, Authorization callback URL yukarıdaki adres; Generate a new client secret. Supabase > Providers > GitHub > Enable; Client ID ve Client Secret.
13. **Aşama 3 kapısı.** Bir hafta günlük CRM kullanımı ve engelleyici hata olmadığının onayı. Yönerge gereği beklenmedi; kullanırken bulduğun hataları yaz.
14. **İki yazıyı onayla ve yayınla (Görev 4B.12).** Yönetim > Yazılar'da "Birlikte nasıl kuruyoruz?" ve "Neden Eskişehir?" taslak. Okuyup "Sitede yayınla"yı işaretle ve Yayınla'ya bas; ana sayfadaki "Bu süreci ayrıntılı oku" bağlantısı ilk yazı yayınlanınca çıkar.
15. **İz duvarı kayıtları (Görev 4B.12).** Yönetim > İz duvarı'nda her girişimci için fotoğraf (4:5, en az 1600 × 2000) ve yazılı izin; izin işaretlenmeden yayınlanamaz.
16. **Çizim sahnesi dosyası ve SVG işaret (Görev 4B.12).** `sketch/nasil-kuruyoruz.lottie` (dotLottie) gelince yer tutucu çizimlerin yerine geçecek; el izi işaretinin SVG çizgi sürümü gelince imzadaki el izi gerçekten çizilerek açılacak.

Tamamlananlar (listeden çıktı): sitenin Cloudflare Pages projesi (K12, `studyo-topluluk.pages.dev`), gece açık veri derlemesi için Actions değişkenleri (K15; elle çalıştırma 07/12 başarılı), Yayınla deploy hook'u (K13), Resend anahtarı, Yayınla'nın production'da kayıtla denenmesi.

### Doğrulama (07/12/2026)

- **Hatırlatma e-postası, uçtan uca geçti.** Production'da 9 gün sonraya bir örnek görev açıldı; tetikleyici 7 gün önceki hatırlatmayı kuyruğa koydu. Gönderim zamanı şimdiye çekilip cron'un çağırdığı `private.run_hatirlatma()` elle çalıştırıldı: işlev `mode: email, claimed: 1, sent: 1` döndü, kayıt `sent` / `email` oldu ve e-posta gelen kutusuna ulaştı (konu "Görev hatırlatması: …, 16/12/2026"). Örnek görev ve hatırlatma kaydı silindi. Gönderici şimdilik `onboarding@resend.dev` (yukarıda 2).
- **Yayınla: CORS hatası bulundu ve düzeltildi.** Çağan'ın ilk basışında panel `t.context?.json is not a function` gösterdi ve yayın kaydı oluşmadı, yani istek işleve hiç ulaşmadı. Sebep: production ağ geçidi CORS başlığı eklemiyor. Tarayıcının ön isteğine (OPTIONS) `yayinla` 405 döndü, tarayıcı da asıl isteği göndermedi. Yerel Kong CORS'u kendisi eklediği için e2e testi yerelde geçiyordu. Aynı sorun panelden çağrılan `invite-user`'da da vardı. Düzeltme (studyo_yonetim#27): `_shared/cors.ts`, iki işlev de OPTIONS'a yanıt veriyor ve CORS başlığı ekliyor. Panel artık işlev hatasını güvenle okuyor; istek ulaşmazsa "Yayın işlevine ulaşılamadı" diyor. İki işlev production'a deploy edildi; production'da ön istek 200 dönüyor. Gerçek yayın 14:31 ve 14:35 basışlarıyla doğrulandı (aşağıda).
- **Yayınla: uçtan uca çalışıyor (07/12/2026 14:31).** CORS düzeltmesinden sonra Çağan'ın basışı işleve ulaştı: yayın kaydı `status: ok`, `deploy_status: ok` (Cloudflare deploy hook'u isteği kabul etti), hata yok. Topluluk'un `sync-in` işlevi imzalı isteği kabul etti. Bu basışta gönderilen kayıt sayıları 0'dı, çünkü henüz hiçbir kayıt işaretli değildi (sonraki madde).
- **Yayınla: kayıtla doğrulandı (07/12/2026 14:35).** Çağan bir etkinliği ("deneme etkinliği", 16/12/2026, Milano) işaretleyip bastı. Yayın kaydı `ok`, `deploy_status: ok`, sayılar `events: 1`. Kayıt Topluluk'un `public_events` görünümüne geldi; bütçe ve aşama gibi iç alanlar gelmedi. Site yaklaşık bir dakika içinde yeniden derlendi: etkinlik `/etkinlikler/` sayfasında ve `/events.ics` takviminde görünüyor, bütçe sitede yok.
- **Görev 6.7 enum'u.** Topluluk'un `application_type` enum'u ve senkron sözleşmesi zaten `independent_startup` içeriyordu; Yönetim'in enum'unda yoktu, bu yüzden `cek` böyle bir başvuruyu kaydedemezdi. Yönetim'e `20261208090000_independent_startup.sql` eklendi ve production'a uygulandı. Topluluk'un `submit_application` işlevi bu türü henüz kabul etmiyor; form Görev 6.7'de gelecek.

### Bilinen notlar

- Sektör eşleştirmesi (5.4) büyük/küçük harf duyarsız ama Türkçe "I/ı" farkını tanımıyor ("TARIM" ile "Tarım" eşleşmez). Formda projelerdeki yazımlar öneri olarak çıkıyor; ortak sektör listesi Görev 6.8'de gelecek.
- Girişimin altı durumlu yönlendirme yanıtı (başvuracağız, başvurduk vb.) girişim paneliyle birlikte Görev 6.x'te senkron sözleşmesine eklenecek. Şimdilik yanıt "ilgileniyor / ilgilenmiyor" olarak dönüyor ve durumu otomatik ilerletiyor.
- Proje kartı Görev 6.1'de gelecek. Bağlı görev ve belge bileşeni (`BagliKayitlar`) hazır, oraya eklenecek.

## sync-in ve sync-out: yeni secret API anahtarı

- `sync-in` ve `sync-out` veritabanına `SUPABASE_SECRET_KEYS` içindeki `sb_secret` anahtarıyla bağlanır (`supabase/functions/_shared/keys.ts`); `SUPABASE_SERVICE_ROLE_KEY` artık okunmaz. Kimlik doğrulama değişmedi (HMAC imzası). Yerel uçtan uca sync testi (6) geçti.

## Sabah özeti (07/12/2026) — eski; güncel durum en üstteki özette

Topluluk deposunda bu gece yeni görev yapılmadı; 2.4'ün sözleşme etiketi `sync-contract-v1` yerinde. Gece boyunca biten görevlerin tamamı yönetim deposunda (3.1–3.7); ayrıntılı özet ve Çağan'dan beklenenler `studyo_yonetim/docs/progress.md` dosyasının en üstünde. Aşama 4'e, Aşama 3 kapısı (Çağan'ın bir haftalık gerçek kullanımı) sağlanmadığı için geçilmedi (plan, kural 5).

## Görev 0.1: Topluluk monorepo iskeleti — tamamlandı (06/12/2026)

- Sonuç: PR #1 birleşti; CI yeşil. install, lint, typecheck, test yerelde hatasız.
- Notlar: CLAUDE.md plandaki metinle aynı; repoda .env yok, .env.example değersiz. Depo boş olduğu için önce boş bir "initial commit" ile main oluşturuldu.
- `docs/Stüdyo Tasarım Sistemi/` klasörü bilerek commit edilmedi; Kurulum K18 uyarınca `docs/design-system/` altına Çağan koyacak.

## Görev 0.2: Supabase yerel ortamı — topluluk deposu kısmı tamamlandı

- Sonuç: `pnpm db:start`, `db:reset`, `db:types`, `db:test`, `db:stop` eklendi ve çalıştı. Studio yerelde açılıyor. pgTAP için `supabase/tests/000_smoke.test.sql` eklendi.
- Notlar:
  - Supabase CLI `supabase` paketi olarak devDependency (3.5.0, sabit sürüm).
  - Bu CLI sürümü `supabase init` ile `config.toml` yerine `supabase/config.jsonc` üretiyor; plandaki "config.toml" bu dosyanın karşılığı sayıldı. CLI'nin önerdiği deneysel yığına (`SUPABASE_EXPERIMENTAL_STACK`) geçilmedi.
  - `packages/db-types/src/database.types.ts` üretilmiş dosyadır, Prettier dışında tutulur.
  - Yerel portlar varsayılan (API 54321, DB 54322, Studio 54323).
- Bekleyen: yonetim deposunda aynı iş, Görev 0.4'ten sonra; portlar Topluluk'unkilerle çakışmayacak.

## Görev 0.3: Tasarım tokenları paketi iskeleti — tamamlandı

- Sonuç: `packages/design-tokens` içinde `tokens.json` (boş `{}`), `src/build.ts` ve `src/generate.ts` var. `pnpm build` `dist/css/tokens.css`, `dist/css/theme.css` ve `dist/ts/tokens.ts` üretiyor. Vitest testleri: boş girdi, açık/koyu eşleme, değişiklikte çıktının değişmesi.
- `apps/site` ve `apps/girisim-paneli` paketi workspace bağımlılığı olarak alıyor ve `src/styles.css` içinde `tokens.css` ile `theme.css` import ediyor; uygulamalarda sabit renk kodu yok.
- Notlar:
  - Build `tsx` ile çalışıyor (sabit sürüm); `dist/` git'te yok, `pnpm build` ile üretiliyor.
  - Üreteç `docs/design-system/tokens.json` biçimini (color.tokens, spacing, radius, shadow, breakpoint, zIndex, type.families) şimdiden tanıyor. Semantik tema adları, metin stilleri, hareket değişkenleri ve reduced-motion Görev 1.1'de eklenecek.
  - Tailwind henüz kurulu değil; `@import 'tailwindcss'` satırı kurulunca `styles.css`'e eklenecek.

## Görev 1.1: Tasarım tokenları ve yazı tipleri — tamamlandı

- Önkoşul: K18 için `docs/Stüdyo Tasarım Sistemi/` klasörü, Çağan'ın onayıyla `docs/design-system/` altına taşındı ve commit edildi (`.Rhistory` hariç).
- Sonuç: `packages/design-tokens/tokens.json`, `docs/design-system/tokens.json` ile birebir aynı (testle doğrulanıyor; Prettier dışında tutuldu). Build şunları üretiyor: `css/tokens.css` (tüm renkler `--st-<ad>`, açık `:root`, koyu `[data-theme="dark"]`; spacing, radius, shadow, breakpoint, z-index, hareket 100/150/250/400/600/1200 ms, easing, metin stilleri; `prefers-reduced-motion` altında süreler 0), `css/theme.css` (Tailwind 4 `@theme`, yalnız semantik renkler, font aileleri, metin stilleri, izinli spacing adımları, radius, shadow, kırılımlar, `dark` varyantı), `ts/tokens.ts` (tipli sabitler), `css/fonts.css` (@fontsource latin + latin-ext).
- Testler (44 geçiyor): tokens.css değerleri tokens.json ile aynı; 03-renk.md kontrast tablosundaki 15 satırın her çifti hem eşiği hem tablodaki oranı (±0.05) sağlıyor; theme.css'te porsuk-*/neutral-* yok; uygulama CSS'lerinde ham renk yok.
- ESLint: `apps/**` ve `packages/ui/**` kodunda ham HEX, rgb/hsl vb. ve `text-mark`, `bg-mark`, `border-mark` sınıfları hata veriyor (geçici dosyayla denendi).
- Yazı tipleri: Montserrat 400/500/700/900, Figtree 400/500/600/700, IBM Plex Mono 400/500, latin ve latin-ext. fonttools ile ç ğ ı İ ö ş ü Ç Ğ Ö Ş Ü harflerinin üç ailenin tüm ağırlıklarında bulunduğu doğrulandı. Google Fonts CDN yok.
- Notlar:
  - Mobil satır yüksekliği tasarım sisteminde verilmiyor; display-xl 40/48 ve display-l 32/40 olarak h1 ve h2 çiftlerinden alındı. Değiştirmek istersen söyle.
  - `html lang="tr"` için henüz HTML kökü yok; Görev 1.2'deki /styleguide giriş sayfasına ve Görev 4.1'deki site layout'una eklenecek. Büyük harfe çevirmede i/ı doğrulaması o zaman tarayıcıda yapılacak.
  - `--spacing-*` yalnız 4…128 adımlarını içeriyor (space-0 temada yok); Tailwind varsayılan renk, spacing, text ve radius ölçekleri `initial` ile kapatıldı.

## Görev 1.2: Temel bileşenler — tamamlandı

- Sonuç: `packages/ui` içinde 14 bileşen (Logo, Button, Header, TextField, Select, VentureCard, StageBadge, DataTable, BarChart, Tabs, Toast, Modal, EmptyState, Skeleton) TypeScript React olarak yazıldı; plana ek olarak Checkbox, Card, Badge, Sidebar, ThemeToggle, KanbanBoard, LineChart, DateText, NumberText eklendi. Stil Tailwind 4 sınıflarıyla ve Görev 1.1 temasıyla; `bundle.css` kopyalanmadı.
- Prop uyumu: `src/contract.typecheck.ts`, 14 bileşenin prop tiplerini `docs/design-system/components/index.d.ts` ile birebir eşitlik olarak denetliyor (bir alan eklenince `pnpm typecheck` kırılıyor, denendi).
- `apps/girisim-paneli` artık React + Vite + React Router + Tailwind uygulaması; `/styleguide` tüm bileşenleri önce açık, sonra koyu tema panelinde gösteriyor. `index.html` `lang="tr"` taşıyor. Tarayıcıda iki tema, yazı tipleri ve Türkçe büyük harf (IĞÜŞ) doğrulandı.
- Testler (77 geçiyor): her bileşen için render testi ve axe-core erişilebilirlik testi (ihlal yok); Modal Escape, odak tuzağı ve odağı geri verme; Tabs ok tuşları; Kanban klavyeyle taşıma; DateText `06/12/2026`; NumberText `18,810,000 TL`.
- Notlar:
  - Tema düzeltmeleri (Görev 1.1 çıktısında): `tokens.css` açık değerleri artık `:root, [data-theme="light"]` altında, ve `theme.css` `@theme inline` kullanıyor; böylece bir koyu sayfa içinde açık panel (ve tersi) doğru çalışıyor. `--spacing-0` de temaya eklendi, çünkü `m-0`/`p-0` olmadan Tailwind sıfır boşluk üretemiyor.
  - axe-core jsdom'da renk kontrastını hesaplayamaz; kontrast Görev 1.1'deki token testleriyle güvence altında.
  - Logo şimdilik `packages/ui/src/assets` altındaki geçici el izi PNG'lerini kullanıyor; tek değişiklik noktası `src/logo-assets.ts`.
  - Header mobilde (768 px altı) logo + etiketli "Menü" düğmesi gösteriyor. Sidebar bağlantıları düz `<a>`; React Router ile kullanırken `onClick` verilecek.
  - KanbanBoard kontrollü: ebeveyn `onMove` ile durumu tutar. Klavyede Boşluk alır, ok tuşları taşır, Boşluk/Escape bırakır (Escape taşımayı geri almaz).
  - Küçük tasarım ölçüleri (44 px dokunma hedefi, 120 px textarea, 72 px header) tokenlarda olmadığı için köşeli parantezli değerle yazıldı.

## Görev 2.2: Topluluk çekirdek tabloları ve public görünümler — tamamlandı

- Sonuç: `supabase/migrations/20261206130000_core_tables_and_public_views.sql` şunları oluşturuyor: profiles, startups, applications ve pub_projects, pub_events, pub_news, pub_startups, pub_investment_totals, pub_investments tabloları; public_startups, public_events, public_projects, public_counters görünümleri. Hepsinde RLS açık. pub_ tablolarında hiçbir kullanıcı rolüne (admin dahil) yazma ya da okuma yetkisi yok; yalnızca service role (sync-in) yazar.
- Kullanıcı kaydı: yeni kullanıcıya trigger ile `role = member` profili açılıyor. Üye yalnızca kendi profilini düzenler; `role`, `startup_id`, `suspended_at` değişikliği için trigger yalnızca admin'e (ve auth.uid() olmayan service role'e) izin veriyor.
- Görünümler: anon yalnızca `public_*` görünümlerini okuyabiliyor; tablolara doğrudan erişim "permission denied". `public_startups` yalnızca name, sector, address, lat, lng, website, contact_email, studio_member, updated_at veriyor. `public_counters` uzun biçimde (metric, value, updated_at): members (profiles satır sayısı), events, participants, applications, projects. Açık ve çözülen talep sayıları Görev 6.5'te yeni satır olarak eklenecek.
- Başvurular: anon (ve giriş yapmış kullanıcı) `kvkk_consent_at` doluysa ve `status = new` ise ekleyebiliyor; okuma ve karar yalnızca admin. Başvuru sonrası takip kodu için `tracking_code` sütunu hazır (Görev 4.3 bunu bir fonksiyonla döndürecek; anon doğrudan okuyamaz).
- Testler: `supabase/tests/rls_core.test.sql` (pgTAP, 48 kontrol; anon, üye, girişimci, admin, askıdaki kullanıcı, service role). Ayrıca yerel REST üzerinden anon anahtarıyla elle denendi: görünümler okunuyor, profiles, pub_news ve applications reddediliyor. `pnpm db:reset`, `db:test`, `db:types`, lint, typecheck, test hatasız.
- seed.sql: yalnızca "örnek" kayıtlar; beş yerel test kullanıcısı (admin, iki girişimci, iki üye; parola `yerel-test-sifresi`, yalnızca yerel).
- Notlar ve kararlar:
  - Plan tablosundaki "profile_public ise profili herkes okur" kuralı, anon'un tablolara hiç dokunmaması kuralıyla çakışıyordu; herkese açık profil için `public_profiles` görünümü Görev 4.7'de eklenecek.
  - Topluluk'ta `applications.type` değerleri startup, map_listing, independent_startup. Yonetim tarafındaki enum'da independent_startup henüz yok; Görev 6.7'de eklenecek.
  - pub_ tablolarının sütunları planda ayrıntılı verilmediği için "herkese açık alanlar" ilkesine göre ben tanımladım (Görev 2.4 şemayla birlikte gözden geçirir). Yatırım tabloları yatırımcı ve şirket bazında tutar alanı içermiyor.
  - `startups` tablosunu Topluluk'ta yalnızca admin ve kendi girişiminin kullanıcısı okur; yazma yalnızca sync-in'dedir.

## Görev 2.4 (topluluk tarafı): Senkron sözleşmesi, sync-in, sync-out — tamamlandı

- Sonuç: `packages/sync-contract`: `CONTRACT_VERSION = '1'`, push şeması (projects, events, news, listings, investment_totals, investments, startups, referrals, application_decisions) ve pull şeması (member_count, applications, startup_progress, referral_updates, request_counts). Bütün nesneler `strict`: listede olmayan alan reddediliyor. Kişi adı, telefon ya da kişisel e-posta yalnızca pull tarafında `applications` kaydında var.
- İmza: `x-sync-timestamp`, `x-sync-signature`, `x-sync-version` başlıkları; imza `HMAC-SHA256(SYNC_SECRET, "<zaman damgası>.<ham gövde>")`, hex. Sürüm farkı, 5 dakikadan eski ya da 5 dakikadan ileri zaman damgası, imza uyuşmazlığı ve 32 karakterden kısa/eksik gizli anahtar reddediliyor (sabit zamanlı karşılaştırma, Web Crypto; Deno ve Node'da aynı kod).
- `sync-in`: imza, sürüm ve push şemasını doğrular; kayıtları Yönetim kimliğine (`yonetim_id`, `yonetim_org_id`) göre upsert eder. Bir koleksiyon pakette varsa tam küme sayılır: pub_projects, pub_events, pub_news, pub_startups (listings), pub_investments için kümede olmayan satırlar silinir. `startups`, `referrals`, `application_decisions` yalnızca upsert/güncelleme (girişim silmek profiles kısıtlarını bozardı; kapatmak `panel_enabled` ve `membership` ile yapılır). Karar, `applications.status` alanını günceller.
- `sync-out`: POST `{ version, since }` (since de imzalı gövdede); `since` sonrasında güncellenen başvuruları, girişim ilerlemesini ve yönlendirme yanıtlarını, üye sayısını döndürür. Yanıt şemadan geçirilir; şemaya uymayan veri gönderilmez. `request_counts` şimdilik boş (destek talepleri Görev 6.5'te).
- İki fonksiyon da `verify_jwt = false` (kimlik doğrulama imzadır) ve service role ile yazar. `SYNC_SECRET` fonksiyon sırrı olarak verilir; yerelde `supabase functions serve --env-file`.
- Yeni migration `20261207010000_sync_tables.sql`: `referrals` (girişime yönlendirilen fırsat kartı; girişim yalnızca `response` ve `responded_at` alanlarını güncelleyebilir) ve `startup_progress` (girişim başına özet; Aşama 5'te girişim paneli doldurur). RLS açık, `supabase/tests/rls_sync.test.sql` 16 kontrol; db:test hepsi geçiyor. Planda bu iki tablo yoktu ama push/pull listesi onları gerektiriyor; alanları ben tanımladım.
- Testler: `contract.test.ts` 10 test (imzasız, yanlış imza, değişmiş gövde, yanlış anahtar, eski/ileri zaman damgası, farklı sürüm, anahtarsız, fazladan alan). İşlevler yerel yığında elle denendi: imzasız, yanlış imzalı, eski zaman damgalı ve fazladan alanlı istekler 401/400, doğru istek 200; silme ve çekme çalışıyor. Uçtan uca test Yönetim deposunda.
- Notlar: sync-in tabloları sırayla yazar, tek işlemde değil; kısmi hata durumunda yanıt hangi adımda kaldığını söyler ve aynı paket tekrar gönderilince tamamlanır (upsert idempotent). Sayfalama yok; pull başına en çok 5,000 kayıt.

## Görev 4.1: Site iskeleti ve sabit sayfalar — tamamlandı

- Sonuç: `apps/site` Astro 7 statik site (`output: 'static'`, React adaları için `@astrojs/react`, Tailwind 4 tema tokenları). Ortak layout: `lang="tr"`, "İçeriğe geç" bağlantısı, Header (72 px; Girişimler, Etkinlikler, Destek talepleri, Yazılar, Hakkında, "Birlikte kuralım" çağrısı `/basvuru`'ya, sağ üstte küçük "Giriş"; 1024 px altında logo + etiketli "Menü" düğmesi, Escape kapatır), alt bilgi `surface-inverse`. "Melek Ağı" köprü bağlantısı menüde ve alt bilgide, `PUBLIC_ANGEL_SITE_URL` doluysa görünür (adres yokken kırık bağlantı koymamak için).
- Sayfalar: Ana sayfa (overline, display-xl başlık, body-l açıklama, tek primary buton; sağda beyaz zeminde büyük vermilyon el izi; altında kenardan kenara Porsuk bandı ve beyaz sayaç kartları, değerler 4.2'de gelir), Hakkımızda, Haberler (liste ve `/haberler/<slug>`, Markdown; ham HTML atılır), Sosyal medya (LinkedIn, Instagram, YouTube gömme yerleri), İnovasyon merkezi, KVKK aydınlatma metni, Kullanım şartları. Metinler yer tutucu ve "Örnek metin" olarak işaretli. Menüden gidilen ama sonraki görevlerin dolduracağı sayfalar (girişimler, etkinlikler, destek talepleri, başvuru, giriş) "hazırlanıyor" sayfası ve 404.
- Veri: `src/lib/data.ts` derleme anında publishable anahtarla yalnızca `public_*` görünümlerini okur; değişkenler yoksa boş veriyle derler (CI ve yerel). Haberler için yeni görünüm `public_news` (migration `20261207100000_public_news.sql`: yalnızca yayın tarihi gelmiş haberler; pgTAP `public_news.test.sql`, 4).
- Cloudflare Web Analytics etiketi `PUBLIC_CF_ANALYTICS_TOKEN` doluysa eklenir.
- Doğrulama: `pnpm --filter @topluluk/site build` 13 statik sayfa üretiyor. `apps/site/tests/built-site.test.ts`: derlenmiş her sayfada axe-core ihlali yok, `lang="tr"`, tek h1, atlama bağlantısı; yatırım çağrısı ya da melek ağı içeriği yok. Lighthouse (12, headless Chrome) erişilebilirlik: /, /hakkimizda, /haberler, /kvkk hepsi 100. CI artık testten önce `pnpm build` çalıştırıyor. ESLint `eslint-plugin-astro`, Prettier `prettier-plugin-astro` ile .astro dosyalarını da denetliyor.
- Çağan'ı bekliyor: sitenin Cloudflare Pages projesi (K12; derleme komutu `pnpm install && pnpm build`, çıktı `apps/site/dist`, kök dizin depo kökü) ve ortam değişkenleri `PUBLIC_SUPABASE_URL`, `PUBLIC_SUPABASE_PUBLISHABLE_KEY` (Topluluk projesi), `PUBLIC_SITE_URL`, `PUBLIC_ANGEL_SITE_URL`, `PUBLIC_CF_ANALYTICS_TOKEN`; gerçek metinler ve KVKK/kullanım şartları (K16).

## Görev 4.2: Canlı sayaçlar ve etkinlikler — tamamlandı

- Sonuç: `src/lib/data.ts` derleme anında `public_counters` ve `public_events` görünümlerini publishable anahtarla okuyor. Ana sayfadaki Porsuk bandında Üye, Etkinlik, Katılımcı, Proje sayaçları ve her birinin altında "Son güncelleme: GG/AA/YYYY". Veri yoksa "—" (uydurma sayı yok).
- `/etkinlikler`: Liste ve Takvim sekmeleri (klavyeyle ok tuşları; takvim pazartesi başlangıçlı ay tabloları, bugünden son etkinliğin ayına, en az 3 ay), etkinlik başına tarih, saat, yer, tür ve katılımcı sayısı, geçmiş etkinlik arşivi. `/events.ics`: tüm etkinlikler için RFC 5545 takvim (UTC saatler, sabit UID, CRLF, 75 oktet satır katlama, metin kaçışları, `REFRESH-INTERVAL` 12 saat); sayfada Google ve Apple için abonelik açıklaması. `/yarismalar`: yarışmalar, aşama (başvuru ve hazırlık / sürüyor / tamamlandı), katılımcı sayısı.
- Tarihler Europe/Istanbul saatine göre DD/MM/YYYY (Cloudflare derleyicisi UTC'de çalıştığı için makine saat dilimine bırakılmadı).
- Doğrulama: Vitest (saat dilimi ve yıl dönümü, ics yapısı, kaçış ve katlama, takvim ızgarası); built-site testi `events.ics` ve yeni sayfalar; yerel Topluluk verisiyle derleme (sayaçlar 5 / 1 / 40 / 1, ics'te seed etkinliği). Lighthouse erişilebilirlik /etkinlikler, /yarismalar, /haberler 100 (metin içindeki bağlantılar artık altı çizili).
- Eksik veri, karar gerekmeyen not: sözleşmede (`pub_events`) yarışma kuralları, aşamaları ve kazananlar alanı yok; sayfa bunlar için açıklama metni gösteriyor. Gerekirse sync-contract'a alan eklenir (iki depo, sözleşme sürümü artar).
- Not: Google Takvim aboneliği için `/events.ics` adresinin herkese açık bir alan adında yayında olması gerekir (Cloudflare Pages projesi, Çağan).

## Görev 4.3: Girişim başvuru formu — tamamlandı

- Sonuç: `/basvuru` React adası (`BasvuruForm.tsx`): ad soyad, e-posta, girişim adı, sektör, aşama, ekip büyüklüğü, açıklama, isteğe bağlı web adresi, açık rıza kutusu. Zod şeması `packages/shared/src/applications.ts` içinde (site ve ileride panel aynı şemayı kullanır). Hatalar alanın altında, `aria-describedby` ile bağlı; gönderimde ilk hatalı alana odak. Başarıda takip kodu gösteriliyor ve `/basvuru-durumu?kod=` bağlantısı veriliyor.
- `/basvuru-durumu`: takip koduyla yalnızca durum (Alındı / İnceleniyor / Kabul / Ret) gösterilir; başka hiçbir başvuru alanı dönmez.
- Veritabanı (migration `20261207110000_application_form.sql`): `submit_application` (security definer; yalnızca `startup` ve `map_listing` türleri, açık rıza zorunlu, e-posta/ad/payload denetimi, bal küpü alanı doluysa kayıt açmadan sahte kod döner), `application_status_by_code`, e-posta başına 24 saatte en çok 3 başvuru (tetikleyici, `rate_limited`), aylık başvuru sayısı için `public_application_counts` görünümü (yalnızca sayı). anon doğrudan `applications` tablosuna yazamıyor. pgTAP `application_form.test.sql` 13 kontrol.
- Başvurular Yönetim'e mevcut sync-out ile çekilir (2.4); karar sync-in ile döner ve durum sayfasına yansır.
- Doğrulama: Vitest (şema, 3); built-site testi iki yeni sayfa (axe temiz); yerel yığında tarayıcıyla uçtan uca: boş gönderimde 8 alan hatası, rıza hatası, başarılı gönderim ve takip kodu, durum sayfası "Alındı", aynı e-postayla 4. başvuruda sınır mesajı.
- Not: Turnstile gibi bir bot doğrulaması eklenmedi (hesap ve anahtar gerektirir); şimdilik bal küpü + e-posta sınırı. İstenirse Çağan'ın Turnstile site anahtarı açması gerekir.

## Görev 4.4: Girişim haritası sayfası — tamamlandı

- Sonuç: `/girisimler` sayfası derleme anında `public_startups` görünümünü okuyor. React adası (`GirisimHaritasi.tsx`): Leaflet haritası (OpenStreetMap karoları, Eskişehir merkezli, fare tekerleğiyle yakınlaşma kapalı), Harita/Liste geçişi, sektör filtresi, sonuç sayısı (`aria-live`). İşaretler `--color-brand` tokenından: Stüdyo üyeleri dolu, diğerleri çerçeveli; vermilyon kullanılmıyor. Liste kartında ad, "Stüdyo üyesi" rozeti, sektör, adres, web sitesi (yalnızca http/https), kurumsal e-posta, "Bilgimi güncelle" ve "Kaydımı kaldır" bağlantıları.
- `/girisimler/kayit`: tek form, üç işlem (Haritaya ekle / Bilgimi güncelle / Kaydımı kaldır; `?islem=` ve `?kayit=` ile önceden seçili). İstek `submit_application` ile `applications` tablosuna `type = map_listing` olarak düşüyor (açık rıza, bal küpü, günlük sınır 4.3'ten). Paylaşılan Zod şeması `packages/shared/src/mapListings.ts`. Onay panelden; onaylanan kayıt Yayınla ile (4.6) yayına girer.
- Genel merkez kayıtları: Topluluk'ta `is_eskisehir_hq` alanı yok; filtre Yönetim'in `yayinla` fonksiyonunda (4.6) yapılır ve kabul kriteri orada test edilir. Site yalnızca senkronla gelen listeyi gösterir.
- Migration `20261207120000_public_startups_id.sql`: görünüme sabit `id` sütunu eklendi (güncelle/kaldır bağlantıları için; `yonetim_org_id` açılmadı). `rls_core` izinli alan listesi güncellendi, yeni `public_startups.test.sql` (4).
- Doğrulama: Vitest (şema 3 yeni test), built-site axe testi iki yeni sayfa; yerel veriyle tarayıcıda: 4 işaret, sektör filtresiyle 1, liste görünümü, "Kaydımı kaldır" bağlantısı formu doğru kayıtla açıyor, istek `map_listing` olarak kaydedildi.
- Not: harita karoları OpenStreetMap'in genel sunucusundan geliyor (hesap gerekmiyor, kullanım politikası düşük trafik için uygun). Trafik artarsa bir karo sağlayıcısı seçmek Çağan'ın kararı.

## Görev 4.5: Açık veri, açık kaynak, günlük derleme — tamamlandı

- Sonuç: `scripts/export-open-data` (`pnpm --filter @topluluk/export-open-data export`) yalnızca publishable anahtarla (`sb_publishable_` değilse çalışmaz) `public_*` görünümlerini okur ve `apps/site/public/data` altına JSON ve CSV yazar: girisimler, etkinlikler, projeler, sayaclar, aylik-basvurular. Hangi sütunun yayınlanacağı `packages/shared/src/openData.ts` kataloğunda açıkça yazılı; görünüme yeni sütun eklense bile katalogda yoksa dosyaya girmez. Yasaklı sütun listesi (applicant_name, email, phone, full_name, yonetim_org_id, payload…) katalogda varsa betik durur. CSV RFC 4180, CRLF, formül enjeksiyonuna karşı `=`, `+`, `-`, `@` ile başlayan metinler kaçışlı. Dosyalarda zaman damgası yok; veri değişmeyince commit de yok.
- `/acik-veri`: her dosya için açıklama, JSON/CSV indirme bağlantısı, kayıt sayısı, boyut, alan açıklamaları tablosu, lisans ve GitHub değişiklik geçmişi bağlantısı. Dosya henüz yoksa "ilk gece derlemesinde üretilecek".
- `/acik-kaynak`: derleme anında GitHub REST API'den depo açıklaması, dil, lisans, son güncelleme ve son 5 commit'in ilk satırı. Depolar `PUBLIC_GITHUB_REPOS` (virgülle), varsayılan `cgncn/studyo_topluluk`; gizli depo gösterilmez; API'ye ulaşılamazsa sayfa yine derlenir. Derlemede `GITHUB_TOKEN` varsa kullanılır (oran sınırı için), yoksa anahtarsız.
- `.github/workflows/nightly-build.yml`: her gece 00:00 UTC (03:00 İstanbul) ve elle (`workflow_dispatch`); veriyi üretir, değişiklik varsa "chore(data): nightly open data" ile main'e commit eder. Push, Cloudflare Pages derlemesini tetikler. Alt bilgiye Açık veri ve Açık kaynak bağlantıları eklendi.
- Doğrulama: Vitest (CSV kaçışı, sütun süzme, yasaklı sütun, GitHub okuma ve hata durumu; 7 yeni test); yerel veriyle export ve derleme (5 dosya, sayfa kayıt sayılarını gösteriyor); built-site axe testi iki yeni sayfa. Yerelde üretilen dosyalar commit edilmedi (`public/data/.gitkeep`).
- Çağan'ı bekliyor: K15, topluluk deposunda Actions değişkenleri `PUBLIC_SUPABASE_URL` ve `PUBLIC_SUPABASE_PUBLISHABLE_KEY` (Settings > Secrets and variables > Actions; Variables ya da Secrets, ikisini de okur). Sonra Actions > Nightly open data > Run workflow ile elle bir kez çalıştır. Veri lisansı olarak CC BY 4.0 yazıldı; farklı bir lisans istenirse `packages/shared/src/openData.ts` içindeki `DATA_LICENSE`. GitHub'da bir organizasyon açılırsa `PUBLIC_GITHUB_REPOS` Pages ortam değişkenine depoları yaz.

## Görev 4.7: Üyelik ve profil — tamamlandı

- Sonuç: `/giris` React adası (`UyeGiris.tsx`): "Üye ol" ve "Giriş yap", e-posta sihirli bağlantısı (şifre yok). Üye olurken ad soyad, KVKK aydınlatma bağlantısı ve açık rıza kutusu zorunlu; rıza kullanıcı meta verisiyle gelir ve kayıt tetikleyicisi `kvkk_consent_at` zamanını yazar; rol `member`. Giriş yap seçeneği yeni hesap açmaz ("Bu adresle bir üyelik bulunamadı"). Menüdeki küçük "Giriş" bağlantısı bu sayfaya gider; ana sayfada öne çıkarılmadı.
- `/profil` (`Profil.tsx`, yalnızca istemci): ad, başlık, kısa bio (600), şehir, fotoğraf (JPG/PNG/WebP, 2 MB, `avatars` deposunda üyenin kendi klasörü), LinkedIn, X, Instagram, GitHub, web sitesi, "profilim herkese açık olsun", çıkış. Sosyal alanlar yalnızca `https://` ile başlayan ve ilgili alan adına (ya da alt alan adına) ait adresleri kabul eder; kural hem Zod şemasında (`packages/shared/src/profile.ts`) hem veritabanı CHECK kısıtlarında aynı.
- `/uye/<id>`: herkese açık profil kartı, derleme anında `public_profiles` görünümünden (yalnızca `profile_public` ve askıda olmayan; e-posta, rol, rıza alanı yok). Yeni açılan profil bir sonraki derlemede (gece derlemesi ya da Yayınla) yayına girer. `UyeKarti.astro` bileşeninin `compact` hali destek taleplerinde yorum/başvuru yanında kullanılacak (6.5).
- Üye sayacı: `public_counters` `members` zaten kayıtlı kullanıcı sayısı (her kullanıcı için bir profil); pgTAP ile doğrulandı.
- Migration `20261207130000_member_profiles.sql`: kayıt tetikleyicisi (rıza), profil alan uzunlukları ve bağlantı kısıtları, üyenin rıza zamanını değiştirememesi, `public_profiles` görünümü, `avatars` deposu ve klasör politikaları. pgTAP `member_profiles.test.sql` 12 kontrol (rıza yazılıyor, http/başka alan adı/yanlış platform reddi, kapalı profil anon'a görünmüyor, görünümde e-posta sütunu yok, üye sayısı = kullanıcı sayısı). Yerel `config.jsonc` yönlendirme listesine site adresleri eklendi.
- Doğrulama: Vitest (bağlantı kuralları 11 durum, şema); built-site testi `/giris`, `/profil` axe temiz, üye sayfalarında e-posta yok; yerel yığında tarayıcıyla: boş formda 3 hata, bilinmeyen adresle giriş mesajı, üye ol → Mailpit bağlantısı → `/profil`, ad dolu geliyor, gitlab adresi GitHub alanında reddediliyor, kaydet ve açık kart; yeniden derlemede `/uye/<id>` sayfası oluşuyor.
- Çağan'ı bekliyor: KVKK aydınlatma metni ve açık rıza metni (K16, hukukçu onayı; `/kvkk` sayfası yer tutucu). Production Supabase Auth ayarları: Site URL ve yönlendirme adreslerine sitenin alan adı (`https://<alan adı>/profil`), özel SMTP (Supabase'in yerleşik e-postası saatte birkaç gönderimle sınırlı), e-posta şablonunun Türkçesi. Bunlar yapılana kadar production'da sihirli bağlantı yerel olmayan alan adına yönlenmez.
