# Building Plan: Web Siteleri ve Paneller

Dec 6, 2026 · @Murat

## Bu plan nasıl kullanılır

Bu doküman, [Web Sitesi ve İç Panel Planı](https://claude.ai/artifact/CAHtDpTVCnL6BVByTDnDDd)'nı inşa edecek Sonnet için uygulama kılavuzudur. Henüz kod yazılmadı. Tasarım dili Stüdyo Tasarım Sistemi v2.0 ile belirlendi; inşa Görev 0.1'den başlayabilir.

1. Claude Code'u Sonnet modeliyle, monorepo klasöründe aç.
2. Her görev için yeni bir oturum aç, görevin komut metnini olduğu gibi yapıştır.
3. Sonnet bitirdiğinde kabul kriterlerini tek tek kontrol et, test adımlarını çalıştır.
4. Kriterlerin hepsi geçtiğinde görevi işaretle ve commit'i onayla; geçmeyen varsa aynı oturumda "şu kriter geçmedi" diye düzelt.
5. Bir aşamanın kapı şartı sağlanmadan sonraki aşamaya geçme.

**Kurallar:** görevler sırayla yapılır; bir oturumda tek görev; Sonnet hesap açmaz, ödeme yapmaz, gizli anahtar yazmaz ve production'a deploy etmez. Bu adımlar "Kurulum ve deploy" bölümünde Çağan'ındır.

## Mimari kararlar

Sistem iki ayrı altyapıdır. **Yönetim sistemi** Stüdyo A.Ş.'nin CRM'i, kuruluş yol haritası, fırsat takibi, harita, içerik ve yatırım kayıtlarıdır; yalnızca Çağan kullanır. **Topluluk sitesi** halkın gördüğü tanıtım ve topluluk sitesidir; üyelik, girişim paneli ve destek talepleri buradadır. Her biri kendi Supabase projesi, kendi deposu, kendi alan adı ve kendi giriş sistemiyle çalışır; aralarında yalnızca "İki sistem ve veri akışı" bölümündeki tanımlı akış vardır. Melek ağı sitesi üçüncü ayrı sitedir, veritabanı yoktur.

&#91;embedded content: sistem mimarisi · 2 ayrı sistem, 2 Supabase projesi\]

| No | Karar | Neden |
| --- | --- | --- |
| K1 | Yönetim paneli de Supabase üzerinde, web uygulaması olarak kurulur | Girişim paneli ve destek talepleri çok kullanıcılı giriş istiyor. Çağan 12/06/2026'da onayladı: her şey baştan Supabase üzerinde kurulur, sonradan taşıma yok |
| K2 | Ana site statik üretilir; derleme anında Topluluk projesindeki yalnızca public görünümleri okur | Kişisel veri siteye sızamaz; site hızlı ve ücretsiz kalır |
| K3 | Ana site günde bir kez ve Yönetim panelindeki "Yayınla" düğmesiyle yeniden derlenir | Günlük derleme GitHub Actions'ta, anında derleme Cloudflare Pages deploy hook ile |
| K4 | Dinamik parçalar React adalarıdır: giriş, talepler, başvurular, ilanlar | Statik sayfanın içinde, doğrudan Supabase'e RLS ile bağlanır |
| K5 | Yönetim paneli ve girişim paneli ayrı uygulamalardır; girişim paneli Topluluk tarafındadır | Çağan'ın kararı: Stüdyo yönetimi ile halka açık site iç içe geçmez |
| K6 | Günlük derleme açık veri JSON ve CSV dosyalarını repoya commit eder | Şeffaflık kanıtı: her rakamın geçmişi GitHub'da |
| K7 | Hatırlatma e-postaları Supabase Cron, Edge Function ve Resend ile | KPI, son tarih ve fırsat hatırlatmaları tek yerden |
| K8 | Topluluk ve melek ağı depoları herkese açık, Yönetim deposu özel; anahtarlar ve kişisel veri asla repoda olmaz | Açık kaynak hedefi; CRM ekranlarının kodu dışarıda görünmez |
| K9 | Yönetim ve Topluluk iki ayrı Supabase projesidir; yalnızca imzalı senkron fonksiyonlarıyla konuşur | CRM'deki kişi verisi topluluk veritabanında hiç bulunmaz; Supabase ücretsiz planı iki aktif projeye izin verir |

## İki sistem ve veri akışı

**Öneri: iki ayrı Supabase projesi.** Rollerle tek proje daha az iş çıkarır, ama CRM'deki telefonlar, ilişki notları ve melek adayları sitenin üyeleriyle aynı veritabanında durur; bir RLS hatası ya da sızan anahtar bu veriyi açabilir. Ayrı projede site tarafında ne olursa olsun bu veri orada yoktur. Anahtarlar, girişler ve alan adları da ayrılır, Yönetim deposu özel kalabilir. Supabase ücretsiz planı iki aktif projeye izin verdiği için ek maliyet yoktur. Bedeli iki şema, iki migration seti ve aradaki senkron kodudur; bu plan onu Aşama 2'de bir kez kurar.

**Hangi veri nerede durur**

| Veri | Asıl kaydı tutan | Diğer tarafa ne gider |
| --- | --- | --- |
| Kişiler, kurumlar, temaslar, ilişki hattı, melek adayları | Yönetim | Hiçbir şey |
| Stüdyo yol haritası, görevler, belgeler, hatırlatmalar | Yönetim | Hiçbir şey |
| İnovasyon bölgesi araştırma haritası, genel merkezi Eskişehir'de olan şirketler | Yönetim | Hiçbir şey |
| Projeler, etkinlikler, haberler | Yönetim | Yalnızca yayına işaretli kayıtların herkese açık alanları |
| Tamamlanan yatırımlar ve onay belgeleri | Yönetim | Yalnızca kümülatif toplam, yatırım sayısı, onaylı şirket adı ve kapanış yılı |
| Eskişehir merkezli girişimler | Yönetim | Harita için ad, sektör, konum, web sitesi, kurumsal e-posta |
| Fırsatlar ve yönlendirmeler | Yönetim | Girişime yönlendirilen fırsatın kartı |
| Girişim paneli açma kararı ve Stüdyo üyesi rozeti | Yönetim | Girişim kaydı, rozet, panel açık ya da kapalı |
| Üyeler ve profilleri | Topluluk | Yalnızca üye sayısı |
| Başvuru formları: girişim, harita kaydı, bağımsız girişim | Topluluk | Başvurunun tamamı; değerlendirme Yönetim'de |
| Girişim yol haritası, KPI, başarılar | Topluluk | Girişim başına özet |
| Destek talepleri, başvurular, yorumlar, bildirimler, iş ilanları | Topluluk | Yalnızca sayılar |

**Akışlar**

| Ne | Yön | Nasıl | Ne zaman |
| --- | --- | --- | --- |
| Üye sayısı | Topluluk içinde | Sitedeki sayaç doğrudan Topluluk'taki kayıtlı kullanıcı sayısından gelir; Yönetim aynı sayıyı çekip kendi panosunda gösterir | Site her derlemede, Yönetim saatlik |
| Projeler | Yönetim'den Topluluk'a | Yayınla, pub\_projects tablosuna | Yayınla düğmesi |
| Yatırımlar | Yönetim'den Topluluk'a | Yayınla, pub\_investment\_totals ve pub\_investments tablolarına | Yayınla düğmesi |
| Etkinlik, haber, girişim haritası | Yönetim'den Topluluk'a | Yayınla, ilgili pub\_ tablolarına | Yayınla düğmesi |
| Girişim kaydı, rozet, panel kararı, yönlendirmeler | Yönetim'den Topluluk'a | Yayınla; panel açılınca davet e-postasını Topluluk gönderir | Yayınla düğmesi |
| Başvurular | Topluluk'tan Yönetim'e | Saatlik çekme; karar Yayınla ile geri gider | Saatlik |
| Girişim ilerlemesi, yönlendirme yanıtları, talep sayıları | Topluluk'tan Yönetim'e | Saatlik çekme | Saatlik |

**Nasıl çalışır**

- Topluluk projesinde iki Edge Function vardır: sync-in, Yönetim'den gelen kayıtları pub\_ tablolarına yazar; sync-out, tanımlı özet alanları döndürür.
- İki fonksiyon da yalnızca SYNC\_SECRET ile HMAC-SHA256 imzalanmış ve zaman damgası 5 dakikadan eski olmayan isteği kabul eder.
- Yönetim, Topluluk'un service role anahtarını hiç tutmaz. Topluluk da Yönetim'e hiç bağlanamaz; yalnızca çağrıldığında yanıt verir.
- Gönderilebilecek alanlar packages/sync-contract içindeki Zod şemalarıdır. Listede olmayan alan iki yönde de reddedilir, böylece kişi verisi yanlışlıkla gönderilemez.
- Yayınla sırası: admin Yönetim'de Yayınla'ya basar, yayinla fonksiyonu yayına işaretli kayıtları sözleşmeye göre süzer, sync-in'e gönderir, ardından Topluluk sitesinin deploy hook'unu tetikler.
- Çekme: Yönetim projesinde Supabase Cron saatte bir cek fonksiyonunu çalıştırır; sonuç sync\_log tablosuna yazılır, hata olursa Bugün ekranında uyarı çıkar.
- Girişim iki tarafta aynı kimlikle eşleşir: Topluluk'taki kayıt Yönetim'deki kurumun id'sini yonetim\_org\_id alanında tutar.

**Topluluk sitesinde admin:** sitenin kendi kullanıcı işleri Topluluk tarafında, girişim paneli uygulamasındaki ayrı bir yönetim alanında yapılır: üye listesi, askıya alma, KVKK silme, bildirilen içeriği kaldırma. Bu alan da iki adımlı giriş ister. Stüdyo'ya ait her şey Yönetim'dedir.

## Teknoloji yığını

Sürüm numaraları kurulum anında en güncel kararlı sürüm olarak seçilir ve package.json'da sabitlenir.

| Katman | Seçim | Not |
| --- | --- | --- |
| Dil ve paketler | TypeScript, pnpm workspaces | Her depo bir monorepo; ortak paketler topluluk deposunda |
| Ana site | Astro, statik çıktı, React adaları | Sayfalar Markdown ve veritabanı görünümlerinden üretilir |
| Panel uygulaması | React + Vite, React Router, TanStack Query | Yönetim paneli ve girişim paneli, iki ayrı tek sayfa uygulama |
| Stil | Tailwind CSS + tasarım tokenları paketi | Tokenlar Stüdyo Tasarım Sistemi v2.0'dan gelir; Tailwind 4 teması @theme ile CSS'te |
| Form doğrulama | Zod | Şemalar `packages/shared` içinde, site ve panel ortak kullanır |
| Harita | Leaflet + OpenStreetMap | Mevcut harita da Leaflet kullanıyor |
| Veritabanı ve giriş | Supabase: Postgres, Auth, RLS, Storage | E-posta ile sihirli bağlantı girişi |
| Zamanlanmış işler | [Supabase Cron](https://supabase.com/docs/guides/cron) + Edge Function | Cron, Edge Function çağırabilir |
| E-posta | Resend | [Ücretsiz planda ayda 3,000, günde 100 e-posta](https://resend.com/pricing) |
| Formlar, melek ağı | Tally | Yalnızca melek ağı sitesinde |
| Barındırma | Cloudflare Pages | Ana site, girişim paneli, yönetim paneli ve melek ağı sitesi dört ayrı Pages projesi |
| CI | GitHub Actions | [Herkese açık repoda standart runner ücretsiz](https://docs.github.com/en/billing/concepts/product-billing/github-actions) |
| Test | Vitest, Playwright, Supabase yerel ortamı | [Yerel Supabase için Docker uyumlu konteyner yöneticisi gerekir](https://supabase.com/docs/guides/local-development) |
| İstatistik | Cloudflare Web Analytics | Ana site ve melek ağı sitesi |
| Yazı tipleri | Montserrat, Figtree, IBM Plex Mono; @fontsource paketleri | Üçü de OFL 1.1; siteyle birlikte sunulur, harici font sunucusu yok |
| İkonlar | lucide-react | Tasarım sisteminin önerdiği outline set, ISC lisansı |

## Tasarım sistemi

Kaynak: [Stüdyo Tasarım Sistemi v2.0](https://claude.ai/artifact/ULX2wuxgNrhM47x8FMqKFo). Kodda tek doğruluk kaynağı tasarım sistemindeki tokens.json dosyasıdır; Görev 1.1 onu olduğu gibi alır, hiçbir değer uydurulmaz ya da değiştirilmez.

- **Renk:** zemin beyaz, ana renk Porsuk #0E6466, metin derin su #0F2629, el izi vermilyon #E4472B. Vermilyon yalnız el izi, odak halkası ve sayfada tek grafik vurguda kullanılır; metin, buton, grafik serisi ya da durum rengi olmaz.
- **Yazı:** başlık Montserrat, gövde Figtree, teknik notasyon IBM Plex Mono. Üçü de OFL 1.1 lisanslı ve siteyle birlikte sunulur.
- **Ölçü:** 4 px birim, 8 px modül; buton ve input 48 px; kart köşesi 8 px. Kapsül buton, gradient, glow ve cam efekti yok; gölge yalnız hover kart, popover ve modalda.
- **Erişilebilirlik:** WCAG 2.2 AA; 2 px vermilyon odak halkası; dokunma hedefi en az 44 px; durumlar renk, ikon ve kelimeyle anlatılır.
- **Tema:** yönetim paneli ve girişim paneli açık ve koyu tema destekler; ana site ilk sürümde yalnız açık temadır, çünkü koyu tema tasarım sisteminde öneri durumunda.
- **Dil:** "sen" hitabı, emoji yok, başlıklar cümle düzeninde. Türkçe metinlerde "yaratmak", "yaratan", "var etmek" kullanılmaz. Ana slogan "To create is human.", Türkçe karşılığı "İnsan üretir.", kampanya imzası "İlk iz insandan.".
- **Dürüstlük:** örnek içerik her zaman "örnek" diye işaretlenir; gerçekleşmemiş başarı gerçekmiş gibi gösterilmez.
- **Bileşenler:** tasarım sistemindeki 14 bileşen packages/ui içinde aynı adlar ve prop'larla TypeScript olarak yeniden yazılır; planın ek ihtiyaçları aynı kurallarla eklenir.
- **Bekleyenler:** nihai SVG el izi ve wordmark. Wordmark Türkçe "stüdyo." yazılır. O zamana kadar Logo bileşeni tasarım sistemindeki geçici el izi PNG'lerini kullanır.

## Repo ve klasör yapısı

Üç GitHub deposu olur. Adlar, kurum adı belirlenince değişir. Ortak paketler topluluk deposunda yaşar; yonetim deposu onları vendor klasörüne belirli bir sürümden kopyalar. sync-contract iki tarafta aynı sürümde olmalı; her senkron isteği sözleşme sürümünü taşır, farklıysa reddedilir.

1. topluluk, herkese açık monorepo: ana site, girişim paneli, Topluluk veritabanı ve ortak paketler.

```
topluluk/
  CLAUDE.md                 Sonnet için kalıcı kurallar
  README.md                 kurulum ve katkı rehberi
  LICENSE                   MIT
  package.json              pnpm workspaces
  pnpm-workspace.yaml
  .env.example              tüm değişkenler, değersiz
  apps/
    site/                   Astro ana site
      src/pages/            sayfalar
      src/islands/          React adaları: giriş, formlar, talepler, ilanlar
      src/lib/              derleme anında veri okuma
      public/data/          açık veri JSON ve CSV, derlemede üretilir
    girisim-paneli/         React + Vite: girişim paneli ve site yönetim alanı
      src/routes/           ekranlar
      src/features/         yol-haritasi, kpi, basarilar, firsatlar,
                            talepler, ilanlar, site-yonetimi
  packages/
    design-tokens/          renk, tipografi, boşluk; tasarım dili gelince
    ui/                     ortak React bileşenleri
    shared/                 Zod şemaları, tipler, sabitler
    sync-contract/          iki sistem arasında gidebilecek alanlar, Zod
    db-types/               Supabase'den üretilen TypeScript tipleri
  supabase/
    config.toml
    migrations/             sıralı SQL migration dosyaları
    seed.sql                yerel test verisi, gerçek kişi yok
    functions/              sync-in, sync-out, davet, hatirlatma
    tests/                  RLS testleri
  scripts/
    export-open-data/       açık veri üretimi
  .github/workflows/
    ci.yml                  lint, tip kontrolü, test
    nightly-build.yml       günlük derleme ve açık veri commit'i
```

2. yonetim, özel monorepo: Stüdyo yönetim paneli ve Yönetim veritabanı.

```
yonetim/
  CLAUDE.md                 Sonnet için kalıcı kurallar
  README.md
  package.json              pnpm workspaces
  pnpm-workspace.yaml
  .env.example
  apps/
    yonetim/                React + Vite yönetim paneli
      src/routes/           ekranlar
      src/features/         crm, projeler, etkinlikler, icerik, yatirimlar,
                            yol-haritasi, harita, firsatlar, basvurular,
                            senkron, yonetim
  vendor/                   topluluk deposundan kopya, elle düzenlenmez
    design-tokens/
    ui/
    sync-contract/
  packages/
    db-types/
  supabase/
    config.toml             yerel portlar Topluluk'tan farklı
    migrations/
    seed.sql
    functions/              yayinla, cek, hatirlatma
    tests/
  scripts/
    import-excel/           mevcut Excel listelerini içe aktarma
    sync-vendor/            vendor klasörünü topluluk deposunun etiketli sürümünden günceller
  .github/workflows/
    ci.yml
```

3. melek-agi-site: ayrı Astro statik site; veritabanı yok, ana siteyle yalnızca köprü bağlantılar.

**CLAUDE.md içeriği:** Görev 0.1 bu metni dosyaya yazar. Sonnet her oturumda bunu okur.

```markdown
# Proje kuralları
- Dil: arayüz metinleri Türkçe. Kod, değişken ve commit mesajları İngilizce.
- Tarih gösterimi her yerde gün/ay/yıl (DD/MM/YYYY). Sayılar: binlik ayıracı virgül, ondalık nokta.
- Renk, yazı tipi ve boşluk değerleri yalnızca packages/design-tokens'tan gelir; sabit renk kodu yazma.
- Tasarım kuralları docs/design-system/ altındadır. Vermilyon (mark) yalnız el izi, odak halkası ve sayfada tek grafik vurgu; metin, buton, grafik serisi ya da durum rengi olmaz.
- Kapsül buton, gradient, glow, cam efekti ve emoji yok. İkonlar lucide-react.
- Türkçe arayüz metninde "sen" hitabı; "yaratmak", "yaratan", "var etmek" kullanılmaz. Örnek içerik "örnek" diye işaretlenir.
- Para birimi sayıdan sonra yazılır: 18,810,000 TL.
- Veritabanı değişikliği yalnızca supabase/migrations altında yeni bir migration ile yapılır; eski migration düzenlenmez.
- Her yeni tabloda RLS açık olur ve supabase/tests altında RLS testi yazılır.
- Ana site yalnızca public_* görünümlerinden okur; kişi tablolarına doğrudan erişmez.
- Bu depo iki sistemden biridir: Topluluk ya da Yönetim. Diğer sistemin veritabanına doğrudan bağlanma; veri yalnızca sync-contract'ta tanımlı senkron fonksiyonlarından geçer.
- Yatırımcı bilgisi, yatırım çağrısı veya açık tur bilgisi hiçbir sayfada gösterilmez.
- Gizli anahtar, .env dosyası veya gerçek kişisel veri asla commit edilmez.
- Hesap açma, ödeme, production deploy ve DNS işlemleri yapılmaz; gerekiyorsa kullanıcıya söyle.
- Bir görev bitince: pnpm lint, pnpm typecheck, pnpm test çalıştır ve sonuçları raporla.
- Görev kapsamı dışına çıkma; eksik bir karar varsa dur ve sor.
```

## Veri modeli ve Supabase şeması

Şema, plan dokümanındaki veri modelinin genişletilmiş halidir. Tablo adları İngilizce, arayüzdeki karşılıkları Türkçedir. Her tabloda `id uuid`, `created_at`, `updated_at` ve `created_by` vardır; aşağıda yazılmaz.

**Roller.** Yönetim projesinde: admin Stüdyo yöneticisi, team Stüdyo ekip üyesi (şimdilik kimseye verilmez). Topluluk projesinde: admin site yöneticisi, startup Stüdyo üyesi ya da onaylı bağımsız girişimin kullanıcısı, member kayıtlı üye, anon ziyaretçi. Rol her projede kendi profiles.role alanında tutulur, yalnızca admin değiştirir.

**Tabloların dağılımı.** Aşağıdaki tablo tüm tabloları tek listede verir; hangisinin hangi projede durduğu şöyledir:

- Yönetim: organizations (tüm kurumlar), people, interactions, relationship\_deals, tasks, documents, events, event\_participations, projects, applications (çekilen kopya ve değerlendirme), studio\_roadmap\_steps, opportunities, referrals, completed\_investments, news, reminders, publish\_log, audit\_log; ayrıca sync\_log, site\_stats (çekilen üye ve talep sayıları) ve startup\_progress (çekilen girişim özeti).
- Topluluk: profiles, startups, applications (form girişleri), startup\_milestones, kpi\_definitions, kpi\_measurements, achievements, referrals (girişime giden kopya ve girişimin yanıtı), support\_requests, request\_applications, request\_comments, request\_saves, content\_reports, job\_posts, job\_applications, reminders, audit\_log; ayrıca Yönetim'den gelen pub\_projects, pub\_events, pub\_news, pub\_startups, pub\_investment\_totals, pub\_investments.
- Topluluk'ta organizations yoktur; yerine startups tablosu vardır: name, sector, website, contact\_email, studio\_member, membership, panel\_enabled, yonetim\_org\_id. Topluluk tablolarında organization\_id ve project\_id yerine startup\_id kullanılır.
- pub\_ tablolarına yalnızca sync-in yazar; hiçbir kullanıcı rolü yazamaz.

| Tablo | Arayüzde | Ana alanlar | Okur / yazar |
| --- | --- | --- | --- |
| profiles | Kullanıcı | full\_name, role, organization\_id, headline, bio, city, avatar\_path, linkedin\_url, x\_url, instagram\_url, github\_url, website\_url, profile\_public, kvkk\_consent\_at, suspended\_at | Kendi kaydını kullanıcı yazar; profile\_public ise profil alanlarını herkes okur, e-posta hiç görünmez; tümünü admin |
| organizations | Kurum ve girişim | name, type, sector, address, lat, lng, website, contact\_email, is\_eskisehir\_startup, is\_eskisehir\_hq, studio\_member, membership (studio, independent, none), panel\_enabled, source\_url, publish, last\_verified\_at | admin, team; yayınlanan girişimler public view ile |
| people | Kişi | full\_name, organization\_id, title, email, phone, sector, relationship\_strength, last\_contact\_at, next\_follow\_up\_at, kvkk\_consent\_at, is\_angel\_candidate, tags | Yalnızca admin, team |
| interactions | Temas | person\_id, date, channel, summary, next\_follow\_up\_at | admin, team |
| relationship\_deals | İlişki hattı | person\_id, organization\_id, pipeline, stage, expected\_contribution | admin, team |
| tasks | Görev | title, due\_at, status, assignee\_id, entity\_type, entity\_id | admin, team |
| documents | Belge | title, url, entity\_type, entity\_id | admin, team |
| events | Etkinlik ve yarışma | type, title, starts\_at, ends\_at, venue, budget, stage, publish | admin, team; yayınlananlar public |
| event\_participations | Katılım | event\_id, person\_id, role | admin, team; yalnızca sayılar public |
| projects | Proje ve girişim | name, organization\_id, sector, stage, team\_size, repo\_url, score, publish | admin, team; kendi projesini startup okur |
| applications | Girişim başvurusu | type (startup, map\_listing), applicant\_name, email, payload, status, score, project\_id | Yazma anon, okuma admin, team |
| studio\_roadmap\_steps | Stüdyo yol haritası | phase, milestone, title, sort\_order, done\_criteria, evidence\_url, due\_at, done\_at | admin, team |
| startup\_milestones | Girişim kilometre taşı | project\_id, template\_key, title, owner, due\_at, done\_criteria, done\_at | admin, team; kendi girişimi startup |
| kpi\_definitions | KPI tanımı | project\_id veya boş, key, name, unit, frequency | admin, team; okur startup |
| kpi\_measurements | KPI ölçümü | kpi\_definition\_id, project\_id, period, target, actual | admin, team; kendi girişimi startup yazar |
| achievements | Başarı | project\_id, date, type, title, url, startup\_approved | admin, team, startup; onaylılar public |
| opportunities | Fırsat | title, type, organizer, country, sectors, stages, deadline\_at, event\_at, support, fee, official\_url, last\_checked\_at | admin, team |
| referrals | Yönlendirme | opportunity\_id, project\_id, status, result\_note | admin, team; kendi kayıtlarını startup okur ve durumunu günceller |
| support\_requests | Destek talebi | project\_id, title, body, area, urgency, status | Okuma herkes; yazma kendi girişimi startup |
| request\_applications | Talebe başvuru | request\_id, applicant\_id, message, contact\_email, status | Yazma member; okuma başvuran ve talebin girişimi |
| request\_comments | Yorum | request\_id, author\_id, body | Okuma herkes; yazma member |
| request\_saves | Kaydetme | request\_id, user\_id | Yalnızca kullanıcının kendisi |
| content\_reports | Bildir | entity\_type, entity\_id, reason, status | Yazma member; okuma admin |
| job\_posts | İş ilanı, sonraki aşama | project\_id, title, type, description, closes\_at, status | Okuma herkes; yazma kendi girişimi startup |
| job\_applications | İlan başvurusu | job\_post\_id, applicant\_id, message, cv\_path, status | Başvuran ve ilanın girişimi |
| completed\_investments | Tamamlanan yatırım | organization\_id, closed\_on, round\_type, total\_amount, consent\_document\_path | admin; sitede yalnızca kümülatif toplam tutar ve yatırım sayısı, onaylı şirketler tutarsız listelenir; yatırımcı alanı yok |
| reminders | Hatırlatma kuyruğu | kind, entity\_type, entity\_id, recipient\_id, send\_at, sent\_at | Yalnızca sistem |
| publish\_log | Yayın kaydı | triggered\_by, triggered\_at, status | admin |
| news | Haber ve duyuru | title, slug, body\_markdown, cover\_path, published\_at, publish | admin yazar; yayınlananlar public |
| audit\_log | Denetim kaydı | actor\_id, action, entity\_type, entity\_id, before, after, at | Trigger'lar yazar; yalnızca admin okur; kimse değiştiremez veya silemez |

**Public görünümler** Topluluk projesindedir; ana site yalnızca bunları okur. Yönetim'den gelen kısımlar pub\_ tablolarından beslenir. `public_startups` (yalnızca `is_eskisehir_startup` ve `publish`; `is_eskisehir_hq` kayıtları hiç görünmez), `public_events`, `public_projects`, `public_achievements`, `public_investments`, `public_counters` (üye, etkinlik, katılımcı, başvuru, proje, açık ve çözülen talep sayıları).

**Üye sayısı:** siteye kayıtlı kullanıcı sayısıdır; aktif ya da pasif ayrımı yapılmaz.

Storage: Yönetim'de documents ve consent-documents, Topluluk'ta cv ve avatars adlı özel kovalar. Hiçbiri herkese açık değil; dosyalar süreli imzalı bağlantıyla açılır. Yatırım onay belgeleri Topluluk'a hiç gitmez.

## Ortam değişkenleri

Değerler yalnızca yerel `.env` dosyasında ve servislerin gizli değişken alanlarında durur; repoda yalnızca boş `.env.example` vardır. "Gizli" işaretlileri tarayıcıya giden koda asla girmez.

| Değişken | Sistem | Nerede kullanılır | Gizli mi | Nereye girilir |
| --- | --- | --- | --- | --- |
| PUBLIC\_SUPABASE\_URL | Topluluk | site, girişim paneli | Hayır | Cloudflare Pages, .env |
| PUBLIC\_SUPABASE\_PUBLISHABLE\_KEY | Topluluk | site, girişim paneli; yetki RLS ile sınırlı | Hayır | Cloudflare Pages, .env |
| VITE\_SUPABASE\_URL | Yönetim | yönetim paneli | Hayır | Cloudflare Pages, .env |
| VITE\_SUPABASE\_PUBLISHABLE\_KEY | Yönetim | yönetim paneli; yetki RLS ile sınırlı | Hayır | Cloudflare Pages, .env |
| Gizli Supabase anahtarı | İkisi, her projede kendi değeri | yalnızca o projenin Edge Function'ları | Evet | Supabase bunu Edge Function'lara kendisi verir; başka hiçbir yere girilmez |
| SUPABASE\_PROJECT\_REF | İkisi, ayrı değer | migration ve tip üretimi | Hayır | .env, GitHub Actions |
| SUPABASE\_ACCESS\_TOKEN | İkisi | CLI ile migration uygulama | Evet | GitHub Actions secrets, yerel CLI girişi |
| SYNC\_SECRET | İkisi, aynı değer | yayinla, cek, sync-in, sync-out imzası | Evet | iki projenin Supabase secrets'ı |
| TOPLULUK\_FUNCTIONS\_URL | Yönetim | sync-in ve sync-out adresi | Hayır | Yönetim Supabase secrets |
| RESEND\_API\_KEY | İkisi, ayrı anahtar | hatırlatma ve davet e-postaları | Evet | Supabase secrets |
| REMINDER\_FROM\_EMAIL | İkisi | gönderen adresi | Hayır | Supabase secrets |
| CF\_PAGES\_DEPLOY\_HOOK\_SITE | Yönetim | yayinla fonksiyonu | Evet | Yönetim Supabase secrets |
| PUBLIC\_SITE\_URL | İkisi | bağlantılar, e-postalar | Hayır | Cloudflare Pages, Supabase secrets |
| PUBLIC\_PANEL\_URL | Topluluk | girişim paneli adresi, davet e-postaları | Hayır | Cloudflare Pages, Supabase secrets |
| PUBLIC\_ANGEL\_SITE\_URL | Topluluk | iki sitedeki köprü bağlantıları | Hayır | Cloudflare Pages |
| PUBLIC\_CF\_ANALYTICS\_TOKEN | Topluluk | site istatistik etiketi | Hayır | Cloudflare Pages |
| GITHUB\_TOKEN | Topluluk | günlük derlemede açık veri commit'i | Evet, Actions otomatik verir | GitHub Actions |

Deploy hook adresi bilen herkes derleme başlatabildiği için [Cloudflare'in uyarısına](https://developers.cloudflare.com/pages/configuration/deploy-hooks/) göre gizli tutulur; adres yalnızca Yönetim projesinin secrets'ında durur ve yalnızca admin'in çağırabildiği `yayinla` Edge Function'ı üzerinden tetiklenir. Supabase'in [yeni anahtar sisteminde](https://supabase.com/docs/guides/functions/secrets) publishable ve secret anahtarlar kullanılır; anon ve service\_role eski adlardır.

## Aşamalar ve kapılar

Tasarım dili Stüdyo Tasarım Sistemi v2.0 ile belirlendi; aşamalar sırayla başlayabilir. Melek ağı sitesi ana sıradan bağımsızdır, tasarım tokenları hazır olunca istenen zamanda yapılabilir. Plan dokümanındaki panel Sürüm 1-3 karşılığı: Aşama 3, 5 ve 6.

&#91;embedded content: inşa sırası · 9 aşama, 3 kapı\]

## Admin özellikleri

Şimdilik `team` rolü alacak kimse olmadığı için sistemin tüm yönetimi tek admin hesabından yapılır. Bu yüzden admin konsolu ilk sürümden itibaren eksiksiz planlanır ve iki adımlı girişle korunur.

| Alan | Sistem | Admin ne yapabilir | Görev |
| --- | --- | --- | --- |
| Güvenlik | İkisi | İki adımlı giriş (TOTP uygulaması) zorunlu; admin işlemleri yalnızca ikinci adım tamamlanmış oturumda çalışır; her projenin kendi denetim kaydı | 3.7, 6.8 |
| Yönetim hesapları | Yönetim | Admin ve ileride team hesapları: davet, rol, askıya alma | 3.7 |
| Üyeler | Topluluk | Liste ve arama, rol değiştirme, askıya alma ve geri açma, KVKK silme talebiyle hesap ve kişisel veriyi silme, son giriş tarihi | 6.8 |
| Denetim kaydı | İkisi | Kim, ne zaman, hangi kaydı nasıl değiştirdi; filtre ve CSV dışa aktarım | 3.7, 6.8 |
| CRM ve veri | Yönetim | Kişi, kurum, temas, ilişki hattı, görev, belge; Excel ve CSV içe aktarma; tam CSV yedeği | 2.3, 3.2, 3.6, 5.1, 5.3 |
| Girişimler | Karar Yönetim'de, uygulama Topluluk'ta | Stüdyo üyeliği ve rozet, bağımsız girişim başvurusunu onaylama, şirket panelini açma ve kapatma, girişim kullanıcılarını davet etme; Topluluk'ta girişim panelini salt okunur görüntüleme | 6.2, 6.7, 6.8 |
| Başvurular | Yönetim | Girişim başvuruları, harita kayıt talepleri, bağımsız girişim başvuruları: puanlama, durum, yanıt | 6.1, 6.7 |
| İçerik | Yönetim | Haber yazma, etkinlik ve yarışma yönetimi, rapor yükleme, tamamlanan yatırımlar, sayaçların önizlemesi, "Yayınla" | 4.6, 5.2, 6.6, 6.8 |
| Moderasyon | Topluluk | Bildirilen talep, yorum, ilan ve profilleri görme, kaldırma, kullanıcıyı askıya alma | 6.5, 6.8 |
| Takip | Yönetim | Fırsatlar ve yönlendirmeler, girişim yol haritaları özeti, KPI'lar | 5.4, 6.3, 6.4 |
| Senkron | Yönetim | Son yayınlar ve saatlik çekmeler, hata uyarısı, elle yeniden çekme | 2.4 |
| Sistem | İkisi | Hatırlatma kuyruğu ve gönderim durumu, günlük e-posta kotası, şablonlar: kilometre taşı, KPI, e-posta, sektör listesi | 4.6, 5.5, 6.8 |

RLS'te admin politikaları oturumun ikinci adımı tamamladığını (`aal2`) da kontrol eder; [Supabase MFA](https://supabase.com/docs/guides/auth/auth-mfa) bunu JWT'deki `aal` alanıyla destekler.

## Görevler

Her görevin komut metni Sonnet'e olduğu gibi verilir. Komutlar `docs/building-plan.md` dosyasına atıf yapar; bu dosya, bu dokümanın Markdown dışa aktarımıdır ve Kurulum adımı K3'te iki depoya da konur. Her görev başlığında hangi depoda yapılacağı yazılıdır.

### Aşama 0: Kurulum

**Görev 0.1: Topluluk monorepo iskeleti, topluluk deposu**

```text
Bu boş klasörde pnpm workspaces ile bir TypeScript monorepo kur. docs/building-plan.md dosyasındaki "Repo ve klasör yapısı" bölümündeki topluluk/ klasör ağacını oluştur; apps ve packages için yalnızca boş paket iskeletleri ve package.json dosyaları yeterli. Aynı bölümdeki CLAUDE.md metnini kök dizine aynen yaz. ESLint, Prettier ve kökte şu script'leri ekle: lint, typecheck, test, build. MIT LICENSE, README.md ve .env.example ekle; .env.example için "Ortam değişkenleri" tablosunda Sistem sütunu Topluluk ya da İkisi olan değişkenleri boş değerle yaz. .gitignore'a .env ve supabase/.temp ekle. .github/workflows/ci.yml oluştur: her push ve pull request'te install, lint, typecheck, test. Kod dışında hiçbir hesap veya servis ayarı yapma.
```

Kabul kriterleri:

- `pnpm install` ve `pnpm lint`, `pnpm typecheck`, `pnpm test` hatasız bitiyor.
- CLAUDE.md, plandaki metinle birebir aynı.
- Repoda .env yok, .env.example'da değer yok.

Test: GitHub'a push et, Actions sekmesinde CI yeşil.

**Görev 0.2: Supabase yerel ortamı, iki depoda**

```text
supabase/ klasörünü Supabase CLI ile başlat (supabase init). Henüz tablo oluşturma. packages/db-types için yerel veritabanından TypeScript tipi üreten bir script ekle (pnpm db:types). Kök package.json'a db:start, db:stop, db:reset, db:types script'lerini ekle. supabase/tests klasörünü pgTAP testleri için hazırla ve pnpm db:test script'i ekle. README'ye yerel kurulum adımlarını yaz: Docker uyumlu konteyner yöneticisi gerektiğini belirt. Görev 0.4'ten sonra aynı işi yonetim deposunda da yap; yonetim/supabase/config.toml içindeki tüm yerel portları Topluluk'unkilerle çakışmayacak şekilde değiştir, iki yerel Supabase aynı anda çalışabilsin.
```

Kabul kriterleri:

- `pnpm db:start` yerel Supabase'i açıyor, `pnpm db:reset` hatasız.
- `pnpm db:types` packages/db-types içine dosya üretiyor.

Test: yerel Supabase Studio tarayıcıda açılıyor.

**Görev 0.3: Tasarım tokenları paketi iskeleti**

```
packages/design-tokens paketinin iskeletini kur: src/build.ts, boş bir tokens.json ve dist klasörü. Build script'i tokens.json'dan css/tokens.css, Tailwind 4 için @theme içeren css/theme.css ve ts/tokens.ts üretecek şekilde hazırlansın; gerçek değerler Görev 1.1'de gelir. apps/site ve apps/girisim-paneli bu çıktıları kullanacak şekilde ayarla.
```

Kabul kriterleri:

- tokens.json değişince `pnpm build` CSS değişkenlerini ve preset'i yeniden üretiyor.
- Uygulamalarda sabit renk kodu yok.

Görev 0.4: Yönetim deposu iskeleti, yonetim deposu

```
Bu boş klasörde, yonetim deposunda pnpm workspaces ile bir TypeScript monorepo kur. docs/building-plan.md "Repo ve klasör yapısı" bölümündeki yonetim/ klasör ağacını oluştur; apps ve packages için yalnızca boş iskeletler yeterli. Aynı bölümdeki CLAUDE.md metnini kök dizine aynen yaz. scripts/sync-vendor script'ini yaz: topluluk deposunun verilen etiketinden packages/design-tokens, packages/ui ve packages/sync-contract klasörlerini vendor/ altına kopyalar ve vendor/VERSION dosyasına etiketi yazar; kök package.json'a pnpm sync-vendor <etiket> olarak ekle. vendor klasörünü pnpm workspace'e ekle. ESLint, Prettier ve lint, typecheck, test, build script'lerini ekle. .env.example'a "Ortam değişkenleri" tablosunda Sistem sütunu Yönetim ya da İkisi olan değişkenleri boş değerle yaz. .gitignore'a .env ve supabase/.temp ekle. .github/workflows/ci.yml: her push ve pull request'te install, lint, typecheck, test. Kod dışında hiçbir hesap veya servis ayarı yapma.
```

Kabul kriterleri: pnpm install, lint, typecheck ve test hatasız; pnpm sync-vendor vendor klasörünü güncelliyor ve VERSION dosyasını yazıyor; repoda .env yok.

### Aşama 1: Tasarım sistemi, topluluk deposu

**Görev 1.1: Tasarım tokenları ve yazı tipleri, topluluk deposu**

```
Girdi docs/design-system/ altındadır (Kurulum K18): tokens.json, README.md ve 01-14 bölümleri, components/index.d.ts, components/bundle.css, components/*/README.md, el izi PNG'leri. packages/design-tokens/tokens.json dosyasını docs/design-system/tokens.json ile birebir değiştir; değer uydurma, değer değiştirme. Build şu çıktıları üretsin:
1) css/tokens.css: her renk tokenı için --st-<ad> değişkeni; açık tema :root içinde, koyu tema [data-theme="dark"] altında. Spacing, radius, shadow, z-index ve breakpoint değişkenleri de burada. Hareket değişkenleri 08-hareket-ve-ses.md tablosundan: instant 100, fast 150, standard 250, slow 400, reveal 600, signature 1200 ms; easing cubic-bezier(0.2, 0, 0, 1). prefers-reduced-motion: reduce altında tüm süreler 0.
2) css/theme.css: Tailwind 4 @theme. Renkler yalnız semantik adlarla (surface, surface-raised, surface-subtle, surface-tint, surface-inverse, ink, ink-muted, ink-inverse, brand, brand-hover, brand-active, on-brand, mark, mark-on-brand, line, line-strong, focus-ring, disabled, success, warning, error, info ve -bg karşılıkları, chart-base) ve tokens.css değişkenlerine bağlı. porsuk-* ve neutral-* ham ölçekleri temaya konmaz. Font aileleri display, text, mono. Metin stilleri 04-tipografi.md ölçeğindeki her stil: boyut, satır, ağırlık, tracking; mobilde display-xl 40 px, display-l 32 px. Spacing yalnız 4, 8, 12, 16, 20, 24, 32, 40, 48, 64, 80, 96, 128. Radius none, xs, sm, md, lg, full. Gölge sm, md, lg. Kırılımlar tablet 768, desktop 1024; içerik en fazla 1440 px.
3) ts/tokens.ts: tipli sabitler.
Yazı tipleri: @fontsource/montserrat 400, 500, 700, 900; @fontsource/figtree 400, 500, 600, 700; @fontsource/ibm-plex-mono 400, 500; latin-ext alt kümesi dahil. Google Fonts CDN kullanma. html elemanına lang="tr" ver ki büyük harfe çevirmede i ve ı doğru dönüşsün.
Testler: docs/design-system/03-renk.md kontrast tablosundaki her çift için WCAG oranını hesaplayan Vitest testi yaz; eşik altına düşen çift testi kırsın. ESLint kuralı: uygulama kodunda ham HEX ya da rgb renk ve mark renginin metin veya buton sınıflarında kullanımı hata versin.
```

Kabul kriterleri: tokens.css'teki her değer tokens.json ile aynı; kontrast testi geçiyor; uygulamalarda ham renk kodu yok; ç ğ ı İ ö ş ü Ç Ğ Ö Ş Ü üç yazı tipinde de doğru görünüyor.

**Görev 1.2: Temel bileşenler**

```
packages/ui içinde docs/design-system/components/index.d.ts'teki 14 bileşeni aynı adlar ve aynı prop'larla TypeScript React bileşeni olarak yaz: Logo, Button, Header, TextField, Select, VentureCard, StageBadge, DataTable, BarChart, Tabs, Toast, Modal, EmptyState, Skeleton. Görünüş ve kurallar her bileşenin README'sinde ve bundle.css'te; bundle.css'i kopyalama, aynı görünüşü Görev 1.1 temasıyla kur. Logo bileşeni şimdilik docs/design-system'deki el izi PNG'lerini kullansın; nihai SVG gelince değişecek.
Planın ek ihtiyacı olan bileşenleri aynı kurallarla ekle: Checkbox, Card, Badge (StageBadge görünüşünde serbest etiket), Sidebar (panel sol menüsü, aktif öğede brand çizgi), ThemeToggle (açık ve koyu tema), KanbanBoard (sürükle bırak klavyeyle de çalışsın), LineChart (KPI trendi), DateText, NumberText.
Kurallar docs/design-system/06-arayuz-ve-web.md anatomisinden: buton ve input 48 px, textarea en az 120 px, kart radius-md + 24 px padding + 1 px line, tablo satırı 48 px ve başlık surface-inverse zemin, sayılar sağa dayalı ve tabular. Grafiklerde vurgulanan tek seri brand, diğerleri chart-base; vermilyon seri yok; birim, dönem ve kaynak yazılı. Her etkileşimli öğede 2 px focus-ring, 2 px offset. Dokunma hedefi en az 44 px. Durumlar renk + ikon + kelime. İkonlar lucide-react, 1.5-2 px çizgi. DateText DD/MM/YYYY; NumberText binlik ayıracı virgül, ondalık nokta, para birimi sayıdan sonra: 18,810,000 TL.
apps/girisim-paneli içinde /styleguide sayfası: tüm bileşenler açık ve koyu temada. Her bileşen için Vitest render testi ve axe ile erişilebilirlik testi yaz.
```

Kabul kriterleri:

- /styleguide tüm bileşenleri açık ve koyu temada gösteriyor.
- 14 bileşenin prop'ları index.d.ts ile birebir aynı; typecheck geçiyor.
- DateText ve NumberText testleri biçimi doğruluyor; axe testlerinde ihlal yok.

### Aşama 2: Veri katmanı

**Görev 2.1: Yönetim çekirdek tabloları ve RLS, yonetim deposu**

```text
docs/building-plan.md "Veri modeli ve Supabase şeması" bölümüne göre şu tabloları bir migration ile oluştur: profiles, organizations, people, interactions, relationship_deals, tasks, documents, events, event_participations, projects, applications, studio_roadmap_steps, sync_log, site_stats, startup_progress. Enum alanları Postgres enum olarak tanımla. Her tabloda RLS'i aç ve tablodaki "Okur / yazar" sütununa göre politikaları yaz; rol profiles.role alanından okunur. Bu projede kendiliğinden kayıt kapalı olsun; kullanıcı yalnızca davetle eklenir, davet edilenin profiles satırı role = team ile oluşur, ilk admin elle atanır. supabase/tests altında her rol için okuma ve yazma izinlerini doğrulayan pgTAP testleri yaz. seed.sql'e gerçek kişi içermeyen örnek veri koy. Sonra pnpm db:types çalıştır.
```

Kabul kriterleri:

- `pnpm db:reset` ve `pnpm db:test` hatasız.
- anon hiçbir tablodan satır okuyamıyor; davetsiz e-postayla hesap açılamıyor.

**Görev 2.2: Topluluk çekirdek tabloları ve public görünümler, topluluk deposu**

```
Topluluk deposunda bir migration ile profiles, startups ve applications tablolarını ve pub_projects, pub_events, pub_news, pub_startups, pub_investment_totals, pub_investments tablolarını oluştur; alanlar docs/building-plan.md "Veri modeli ve Supabase şeması" ve "İki sistem ve veri akışı" bölümlerinde. Her tabloda RLS açık olsun; pub_ tablolarına hiçbir kullanıcı rolü yazamasın. Yeni kullanıcı kaydolunca role = member olan bir profiles satırı oluşturan trigger ekle. Sonra şu görünümleri oluştur: public_startups, public_events, public_projects, public_counters (talep sayıları Görev 6.5'te eklenecek). Kurallar "Public görünümler" ve "Üye sayısı" paragraflarında. public_startups pub_startups'tan yalnızca şu alanları verir: name, sector, address, lat, lng, website, contact_email, studio_member, updated_at. public_counters üye sayısını profiles satır sayısından hesaplar. Görünümlere anon okuma izni ver, temel tablolara verme. supabase/tests altında her rol için pgTAP testleri yaz, seed.sql'e gerçek kişi içermeyen örnek veri koy, sonra pnpm db:types çalıştır.
```

Kabul kriterleri:

- anon anahtarıyla yalnızca public\_\* görünümleri okunabiliyor.
- Hiçbir kullanıcı rolü pub\_ tablolarına yazamıyor; member yalnızca kendi profilini düzenleyebiliyor.

**Görev 2.3: Excel içe aktarma, yonetim deposu**

```text
scripts/import-excel içinde, verilen .xlsx dosyalarını okuyup organizations ve people tablolarına yazan bir Node script'i yaz. Sütun eşleştirmesi her dosya için ayrı bir mapping dosyasında dursun. Aynı ad ve web sitesine sahip kurumu iki kez ekleme. Script önce --dry-run ile kaç kayıt ekleneceğini ve hangi satırların atlanacağını raporlasın. Excel dosyaları repoya konmaz; yol komut satırı argümanı ile verilir. İlk mapping dosyaları: öğrenci toplulukları, girişimcilik ekosistemi, finansman kaynakları, teknoloji şirketleri muhatapları. Mapping için dosyaların başlık satırlarını bana sor.
```

Kabul kriterleri:

- --dry-run veritabanına hiçbir şey yazmıyor.
- İkinci çalıştırmada yeni kayıt eklenmiyor.

Test: yerel veritabanında dört dosyayı içe aktar, panelde sayıları Excel satır sayılarıyla karşılaştır.

Görev 2.4: Senkron sözleşmesi ve fonksiyonları, önce topluluk sonra yonetim deposu

```
Önce topluluk deposunda packages/sync-contract paketini yaz: CONTRACT_VERSION sabiti ve iki yön için Zod şemaları. push: pub_projects, pub_events, pub_news, pub_startups, pub_investment_totals, pub_investments, startups, referrals, application_decisions. pull: member_count, applications, startup_progress, referral_updates, request_counts. Alanlar docs/building-plan.md "İki sistem ve veri akışı" bölümündeki tablolara göre; kişi adı, telefon veya kişisel e-posta taşıyan hiçbir alan olmasın, başvuru kayıtları hariç. İmza yardımcıları yaz: gövde ve zaman damgası üzerinde SYNC_SECRET ile HMAC-SHA256; 5 dakikadan eski, imzası tutmayan ya da sözleşme sürümü farklı istek reddedilir. supabase/functions/sync-in: imzayı, sürümü ve push şemasını doğrular, kayıtları yonetim kimliğine göre upsert eder, yayından kaldırılan kayıtları siler. supabase/functions/sync-out: imzayı doğrular, since parametresinden sonraki pull verisini döndürür. Sonra yonetim deposunda: pnpm sync-vendor ile sözleşmeyi al; supabase/functions/cek: sync-out'u imzalı istekle çağırır, sonucu applications, site_stats, startup_progress ve referrals tablolarına yazar, sync_log'a sonuç ve hata yazar. Supabase Cron ile cek saatte bir çalışsın; Yönetim panelinde Senkron ekranı son kayıtları ve "şimdi çek" düğmesini göstersin. İki yerel Supabase açıkken uçtan uca test yaz.
```

Kabul kriterleri: imzasız, yanlış imzalı, eski zaman damgalı ya da farklı sürümlü istek reddediliyor; push şemasında olmayan bir alan gönderilince istek reddediliyor; yerel testte Topluluk'a kaydolan test kullanıcısı bir sonraki çekmede Yönetim'deki üye sayısına yansıyor.

### Aşama 3: Yönetim paneli, Sürüm 1, yonetim deposu

**Görev 3.1: Panel kabuğu ve giriş**

```text
Yonetim deposunda apps/yonetim içinde React + Vite + React Router + TanStack Query ile uygulama kabuğunu kur. Giriş Supabase Auth e-posta sihirli bağlantısı ile olsun. Girişten sonra profiles.role okunur: admin ve team için iki bölümlü sol menü göster (Bugün, Kişiler, Kurumlar, Stüdyo yol haritası, Harita; sonradan eklenecekler için boş yer), davetli olmayan ya da askıya alınmış kullanıcı için "bu panele erişiminiz yok" sayfası. Sayfalar vendor/ui bileşenlerini kullansın. Sol menü Sidebar bileşeniyle, üst çubukta ThemeToggle; renk oranı docs/design-system/README.md'deki dijital arayüz satırına uysun. Playwright ile giriş ve rol yönlendirmesi için uçtan uca test yaz; test kullanıcıları seed.sql'den gelsin.
```

Kabul kriterleri: davetsiz kullanıcı hiçbir veri ekranına giremiyor; oturum yenilenince kullanıcı içeride kalıyor.

**Görev 3.2: Kişiler, kişi kartı, kurumlar**

```text
Panelde şu ekranları yap: Kişiler listesi (arama, etiket, sektör, ilişki gücü ve son temas filtresi; sütunlar: ad, kurum, rol, son temas, sonraki takip), Kişi kartı (bilgiler, zaman çizelgesinde temaslar, bağlı projeler ve etkinlikler, "temas ekle" ve "sonraki takip tarihi" formları), Kurumlar listesi ve kurum kartı (bağlı kişiler; is_eskisehir_startup, is_eskisehir_hq ve studio_member işaretleri). Formlar packages/shared içindeki Zod şemalarıyla doğrulansın. Tüm tarihler DateText ile gösterilsin. KVKK rıza tarihi boş olan kişide uyarı rozeti göster.
```

Kabul kriterleri: kişi ekleme, düzenleme, temas ekleme çalışıyor; temas eklenince last\_contact\_at otomatik güncelleniyor.

**Görev 3.3: Bugün ekranı**

```text
Panelin açılış ekranı olarak Bugün sayfasını yap: bu haftaki görevler, sonraki takip tarihi geçmiş kişiler, yaklaşan 3 etkinlik, Stüdyo yol haritasında sıradaki tamamlanmamış adım, üst kısımda site_stats'tan üye ve talep sayıları ile son senkronun zamanı ve durumu. Her kartta ilgili ekrana bağlantı ve tek tıkla "tamamlandı" işlemi olsun.
```

Kabul kriterleri: geciken takip testi seed verisiyle doğru kişileri listeliyor.

**Görev 3.4: Stüdyo yol haritası**

```text
studio_roadmap_steps tablosu için Faz > kilometre taşı > adım hiyerarşisinde bir ekran yap. Her fazın ilerleme çubuğu, her adımın bitti şartı, kanıt bağlantısı ve son tarihi görünsün. Adım tamamlanırken kanıt bağlantısı zorunlu olsun. Fazlar: 0 Topluluk ve ilk etkinlikler, 1 Yarışmalar ve ilk ekipler, 2 Stüdyo A.Ş. kuruluşu, 3 Melek ağı akreditasyonu, 4 İnovasyon merkezi. Adımların içeriğini sen yazma; seed.sql'e yalnızca örnek adım koy, gerçek adımları ben panelden gireceğim.
```

Kabul kriterleri: kanıtsız adım tamamlanamıyor; ilerleme yüzdesi tamamlanan adım sayısıyla tutarlı.

**Görev 3.5: Harita ekranı**

```text
Panelde Leaflet ve OpenStreetMap ile Harita ekranı yap. Katmanlar: Eskişehir merkezli girişimler, genel merkezi Eskişehir'de olan şirketler (yalnızca panelde), diğer kurumlar, etkinlik yerleri. Katmanlar açılıp kapanabilsin; işaretlere tıklayınca kurum kartı açılsın. Konumu olmayan kurumlar için "konumu eksik" listesi göster. OpenStreetMap karo kullanım kurallarına uy ve atfı göster.
```

Kabul kriterleri: dört katman ayrı ayrı açılıp kapanıyor; harita atfı görünüyor.

**Görev 3.6: CSV yedeği**

```text
Panelde yalnızca admin'in gördüğü Ayarlar > Yedek sayfası yap: her tabloyu ayrı CSV olarak indiren ve hepsini tek zip yapan düğmeler. Tarih sütunları ISO biçiminde olsun ki yeniden içe aktarılabilsin.
```

Kabul kriterleri: zip içinde her tablo için bir CSV var, satır sayıları veritabanıyla aynı.

**Görev 3.7: Admin konsolu çekirdeği**

```text
Panelde yalnızca admin'in gördüğü Yönetim bölümünü yap. 1) İki adımlı giriş: Supabase Auth MFA ile TOTP kaydı ve doğrulama ekranı; admin rolündeki kullanıcı MFA kurmadan Yönetim bölümüne giremesin. Tüm admin RLS politikaları JWT'deki aal = aal2 koşulunu da kontrol etsin. 2) Yönetim hesapları ekranı, site üyeleri burada değil Görev 6.8'de: liste, arama, rol değiştirme, e-postayla davet, askıya alma ve geri açma (profiles.suspended_at), son giriş tarihi, KVKK silme işlemi (hesabı ve kişisel alanları siler, denetim kaydında yalnızca "silindi" kalır). Admin kendi rolünü düşüremesin ve sistemde son admin silinemesin. 3) audit_log tablosu ve tüm tablolara insert, update, delete trigger'ı; denetim kaydı ekranı filtre ve CSV dışa aktarımıyla. audit_log'a hiçbir rol update veya delete yapamasın. Askıya alınan kullanıcı hiçbir tabloya yazamasın. pgTAP ve Playwright testleri yaz.
```

Kabul kriterleri: MFA'sız admin oturumu admin verisini okuyamıyor; son admin silinemiyor; her değişiklik denetim kaydında görünüyor; askıya alınan kullanıcı yazım yapamıyor.

**Görev 3.8: Bugün ekranında grafikli özet**

```text
Bugün ekranının en üstüne grafikli bir özet bölümü ekle; mevcut kartlar altında kalsın. İçerik: 1) Sayı kutuları: kişi, kurum, Eskişehir merkezli girişim, bu ayki temas sayısı, geciken takip sayısı; her kutu ilgili listeye filtreli bağlantı versin. 2) Son 12 haftanın haftalık temas sayısı, vendor/ui BarChart ile. 3) Stüdyo yol haritasında her fazın ilerleme çubuğu (tamamlanan adım / toplam adım). 4) İlişki hattı aşama dağılımı; Görev 5.1 gelene kadar EmptyState göster. 5) Son senkronun zamanı ve durumu, hata varsa kırmızı uyarı. Renkler yalnızca tasarım tokenlarından; her grafiğin yanında aynı veriyi veren erişilebilir tablo alternatifi olsun. Veriler tek bir SQL görünümü ya da RPC ile gelsin, sayfa açılışında tek istek atılsın. Tarihler DD/MM/YYYY.
```

Kabul kriterleri: sayılar veritabanıyla birebir aynı; boş veritabanında ekran hata vermeden boş durumları gösteriyor.

**Görev 3.9: Zaman çizelgesi**

```text
Panele Zaman çizelgesi ekranı ekle ve sol menüde Stüdyo yol haritasının altına koy. Görünüm: yatay tek düz çizgi; ortada belirgin bir "bugün" işareti, solunda geçmiş, sağında gelecek. Her öğe çizgiye tarihinde bağlanan kısa bir dal ve daldan çıkan bir kartla gösterilsin; kartlar çakışmasın diye çizginin üstüne ve altına dönüşümlü yerleşsin. Kartta başlık, tarih, tür rozeti, kısa açıklama ve ilgili kayda bağlantı olsun; tıklayınca ayrıntı Modal'ı açılsın. Geçmiş öğeler yapıldı, gelecek öğeler planlandı görünümünde olsun. Kaynaklar: studio_roadmap_steps (son tarih ya da tamamlanma tarihi), etkinlikler, ve elle eklenen planlar için yeni timeline_items tablosu (başlık, tarih, tür, açıklama, bağlantı, durum; migration, RLS ve pgTAP testleriyle; yalnızca admin ve team yazabilir). "Plan ekle" ile çizgide istenen tarihe yeni öğe eklenebilsin. Sürükle bırak: öğe çizgi boyunca geleceğe ya da geçmişe sürüklenince tarihi güncellensin, kaynak tablosuna yazılsın, denetim kaydına düşsün ve Toast'ta "geri al" çıksın. Yakınlaştırma: hafta, ay, çeyrek, yıl; yatay kaydırma ve "bugüne dön" düğmesi. Tür ve faz filtresi. Klavye erişimi: öğe seçiliyken ok tuşlarıyla tarih kaydırma. Dar ekranda çizgi dikey olsun. Kütüphane seçimini sen yap, hafif olsun; renkler tasarım tokenlarından, tarihler DD/MM/YYYY.
```

Kabul kriterleri: sürüklenen öğenin yeni tarihi sayfa yenilenince korunuyor; geri al eski tarihi geri yazıyor; her tarih değişikliği denetim kaydında görünüyor; yetkisiz kullanıcı sürükleyemiyor.

**Aşama 3 kapısı:** Çağan dört Excel listesini production panelde görüyor, bir hafta boyunca CRM'i günlük kullanıyor ve engelleyici hata kalmıyor.

### Aşama 4: Ana site, topluluk deposu

**Görev 4.1: Site iskeleti ve sabit sayfalar**

```text
apps/site içinde Astro ile statik site kur. Ortak layout: üst menü, alt bilgi, menüde ve alt bilgide PUBLIC_ANGEL_SITE_URL'e giden "Melek Ağı" köprü bağlantısı. Sayfalar: Ana sayfa, Hakkımızda, Haberler (news tablosundan; haberleri admin panelden yazar), Sosyal medya (LinkedIn, Instagram, YouTube resmi gömme kodları için yer), İnovasyon merkezi, KVKK aydınlatma metni ve Kullanım şartları (içerik yer tutucu). Metin içerikleri yer tutucu olsun; gerçek metinleri ben vereceğim. Cloudflare Web Analytics etiketini PUBLIC_CF_ANALYTICS_TOKEN ile ekle. Lighthouse erişilebilirlik puanı 90 altına düşmesin. Tasarım docs/design-system/06-arayuz-ve-web.md ve 05-grid-ve-geometri.md'ye uysun: Header bileşeni 64-80 px; menü Girişimler, Etkinlikler, Destek talepleri, Yazılar, Hakkında ve "Birlikte kuralım" çağrısı başvuru formuna; sağ üstte küçük "Giriş" bağlantısı; mobilde logo + etiketli "Menü". Hero: overline, display-xl başlık, body-l açıklama, tek primary buton; sağda büyük el izi beyaz zemin üstünde vermilyon; altında kenardan kenara Porsuk bandı ve bandın içinde beyaz sayaç kartları. Alt bilgi surface-inverse. 12 sütunlu asimetrik grid, sol hizalı, içerik en fazla 1440 px. Hero metinleri yer tutucu; tasarım sistemindeki örnek: BAĞIMSIZ VENTURE STUDIO, To create is human., İnsan üretir.
```

Kabul kriterleri: `pnpm --filter site build` statik çıktı üretiyor; sitede yatırım çağrısı veya melek ağı içeriği yok, yalnızca bağlantı.

**Görev 4.2: Canlı sayaçlar ve etkinlikler**

```text
Derleme anında public_counters ve public_events görünümlerini anon anahtarla okuyan src/lib/data.ts yaz. Ana sayfada sayaçları, her sayacın yanında "son güncelleme" tarihini göster. Etkinlikler sayfası: takvim ve liste görünümü, geçmiş etkinlik arşivi, katılımcı sayıları, tüm etkinlikler için abone olunabilir /events.ics dosyası. Yarışmalar sayfası: aşamalar, kurallar, kazananlar.
```

Kabul kriterleri: .ics dosyası Google ve Apple takvimine abone olunabiliyor; tarihler DD/MM/YYYY.

**Görev 4.3: Girişim başvuru formu**

```text
Yıl boyu açık girişim başvuru formunu React adası olarak yap. Form Topluluk'taki applications tablosuna anon olarak yazar; Yönetim başvuruyu saatlik çekmeyle alır, kararı Yayınla ile geri gönderir; KVKK aydınlatma bağlantısı ve ayrı açık rıza kutusu zorunlu. Spam için gizli bal küpü alanı ve aynı e-postadan günde en fazla 3 başvuru sınırı koy. Başvurudan sonra başvurana durum takip kodu göster; /basvuru-durumu sayfası bu kodla yalnızca durum adını göstersin, başka veri göstermesin. Sayfada başvuru sayılarının aylık toplamını göster.
```

Kabul kriterleri: rıza kutusu işaretlenmeden form gönderilemiyor; anon başkasının başvurusunu okuyamıyor.

**Görev 4.4: Girişim haritası sayfası**

```text
Sitede /girisimler sayfasını yap: public_startups görünümünden Leaflet harita ve liste görünümü, sektör filtresi, kurumsal e-posta ve web sitesi, Stüdyo üyelerinde "Stüdyo üyesi" rozeti. Harita işaretleri brand renginde: Stüdyo üyeleri dolu, diğerleri çerçeveli; vermilyon işaret kullanılmaz. "Haritaya ekle" ve "Bilgimi güncelle" formları applications tablosuna type = map_listing olarak düşsün; ben panelden onaylayınca yayınlansın. Her kayıtta "kaydımı kaldır" bağlantısı olsun. Genel merkez kayıtları bu sayfada hiçbir şekilde yer almasın.
```

Kabul kriterleri: Yönetim'de is\_eskisehir\_hq = true olan seed kaydı Yayınla'dan sonra sayfada ve üretilen JSON'da yok.

**Görev 4.5: Açık veri, açık kaynak, günlük derleme**

```text
scripts/export-open-data ile public_* görünümlerinden apps/site/public/data altına JSON ve CSV üret. Sitede Açık veri sayfası (dosya listesi, alan açıklamaları, lisans) ve Açık kaynak sayfası (GitHub organizasyonundaki depoları ve son commit'leri derleme anında GitHub API'den okuyarak) yap. .github/workflows/nightly-build.yml yaz: her gece veri üret, değişiklik varsa "chore(data): nightly open data" mesajıyla commit et; push Cloudflare Pages derlemesini tetikler. Bu iş service role anahtarı kullanmasın; public görünümler anon anahtarla okunur.
```

Kabul kriterleri: workflow elle çalıştırılabiliyor; üretilen dosyalarda kişi adı veya kişisel e-posta yok.

**Görev 4.6: Yayınla düğmesi, yonetim deposu**

```text
Yonetim deposunda supabase/functions/yayinla adlı Edge Function yaz: çağıran kullanıcının admin olduğunu ve oturumun aal2 olduğunu doğrular; publish = true kayıtları sync-contract push şemasına göre süzer, is_eskisehir_hq kayıtlarını hiç göndermez ve imzalı istekle Topluluk'un sync-in fonksiyonuna gönderir; başarılıysa CF_PAGES_DEPLOY_HOOK_SITE adresine POST atar; publish_log'a kayıt yazar. Panelde Yayın ekranı yap: publish = true olan kayıtların önizlemesi, kişi adı içeren alan uyarısı, "Yayınla" düğmesi ve son yayınların listesi.
```

Kabul kriterleri: admin olmayan kullanıcı fonksiyonu çağırınca 403 alıyor; deploy hook adresi tarayıcıya hiç gitmiyor; yayından kaldırılan kayıt bir sonraki Yayınla'dan sonra sitede yok.

**Görev 4.7: Üyelik ve profil**

```text
Ana sitede e-posta sihirli bağlantısıyla "Üye ol / Giriş yap" akışını React adası olarak yap; kayıtta KVKK aydınlatma bağlantısı ve açık rıza kutusu zorunlu, rol member. Profil düzenleme sayfası: ad, başlık, kısa bio, şehir, fotoğraf, LinkedIn, X, Instagram, GitHub, web sitesi, "profilim herkese açık olsun" seçeneği. Sosyal medya alanları yalnızca https ile başlayan ve ilgili alan adına ait adresleri kabul etsin. Herkese açık profil kartı /uye/<id> adresinde; e-posta asla görünmez. Destek taleplerinde yorum ve başvuru yanında bu kartın kısa hali görünsün (Görev 6.5 kullanır). Üyelik ve profil sitenin ikinci işlevidir: menüde sağ üst köşede küçük bir giriş düğmesi yeterli, ana sayfada öne çıkarma. public_counters üye sayısı kayıtlı kullanıcı sayısı olsun.
```

Kabul kriterleri: profile\_public kapalı profil anon'a görünmüyor; e-posta hiçbir public sorguda dönmüyor; geçersiz sosyal medya adresi kaydedilemiyor.

**Aşama 4 kapısı:** KVKK ve kullanım şartları metinleri hukukçudan geçti; gerçek metinler yerleşti; production site alan adında açık.

### Aşama 5: Yönetim paneli, Sürüm 2, yonetim deposu

**Görev 5.1: İlişki hattı**

```text
relationship_deals için packages/ui KanbanBoard ile ekran yap. Hatlar: sponsor, mentor ve jüri, melek adayı, karar verici; her hattın aşamaları: muhatap, ilk temas, görüşme, taahhüt, aktif ortak. Kart sürüklenince aşama kaydedilsin ve kişinin zaman çizelgesine "aşama değişti" teması düşsün. Melek adayı hattındaki kişilerin hiçbir alanı publish edilemesin; bunu veritabanında bir trigger ile de engelle.
```

Kabul kriterleri: melek adayı işaretli kişi veya bağlı kurum için publish = true yazılmaya çalışılınca veritabanı hata veriyor.

**Görev 5.2: Etkinlikler ve yarışmalar**

```text
Panelde etkinlik oluşturma, düzenleme, katılımcı listesi (CSV içe aktarma dahil), jüri ve sponsor atama, bütçe alanı ve yarışma aşamaları ekranı yap. Katılımcı CSV'sinde e-postası olmayan kişiyi yeni kişi olarak ekle, olanı eşleştir. Etkinlik takvim görünümü ekle.
```

Kabul kriterleri: aynı CSV iki kez yüklenince katılım sayısı iki katına çıkmıyor; public\_counters katılımcı sayısı doğru.

**Görev 5.3: Görevler ve belgeler**

```text
Görevler ekranı (liste ve bu hafta görünümü, kişiye, projeye veya yol haritası adımına bağlama) ve Belgeler ekranı (bağlantı ya da documents kovasına dosya yükleme, herhangi bir kayda bağlama) yap. Kişi, proje ve adım kartlarında bağlı görev ve belgeler görünsün.
```

Kabul kriterleri: yüklenen dosya yalnızca süreli imzalı bağlantıyla açılıyor.

**Görev 5.4: Fırsat takibi**

```text
opportunities ve referrals tablolarını migration ve RLS testleriyle ekle (şema docs/building-plan.md'de). Panelde Fırsatlar ekranı yap: liste, son başvuru tarihine göre takvim, tür ve sektör filtresi. official_url zorunlu; last_checked_at 30 günden eskiyse "yeniden kontrol et" rozeti göster. Fırsat kartında, sektörü ve aşaması uyan projeleri "önerilen girişimler" olarak listele ve tek tıkla referrals kaydı oluştur. Yönlendirme durumları: önerildi, başvuracak, geçti, başvurdu, kabul, ret. Yönlendirme Yayınla ile girişimin paneline gider; girişimin yanıtı saatlik çekmeyle referrals kaydına döner.
```

Kabul kriterleri: official\_url olmadan fırsat kaydedilemiyor; eşleştirme yalnızca sektör ve aşama uyan projeleri öneriyor.

**Görev 5.5: Hatırlatma altyapısı**

```text
reminders tablosunu ekle. supabase/functions/hatirlatma adlı Edge Function yaz: send_at zamanı gelmiş ve sent_at boş kayıtları alır, Resend ile e-posta gönderir, sent_at'i doldurur. Supabase Cron ile bu fonksiyonu her saat çalıştıracak migration'ı yaz. Hatırlatma üreten trigger'lar: kişide next_follow_up_at, görevde due_at, fırsatta deadline_at için 30, 14 ve 7 gün önce. E-posta şablonları Türkçe, tarihler DD/MM/YYYY, panelde ilgili kayda bağlantı içersin. Resend ücretsiz planının günlük 100 e-posta sınırını aşmamak için günlük gönderim sayısını say ve aşılacaksa ertesi güne bırak.
```

Kabul kriterleri: aynı hatırlatma iki kez gitmiyor; yerel testte e-posta yerine log yazılıyor.

### Aşama 6: Girişim paneli ve etkileşim, topluluk deposu; 6.1 ve 6.6 iki depoda

**Görev 6.1: Projeler ve başvurular**

```text
Yönetim panelinde Projeler ekranı (kanban: fikir, başvuru, değerlendirme, yarışma, blueprint, portföy; tablo görünümü; puanlama) ve Başvurular ekranı (applications listesi, puanlama, durum değiştirme, kabul edilince projects kaydı oluşturma, map_listing başvurularını onaylayınca organizations kaydını güncelleme) yap. Başvurular Topluluk'tan Görev 2.4'teki saatlik çekmeyle gelir; kabul ve ret kararı Yayınla ile başvuranın durum sayfasına gider.
```

Kabul kriterleri: kabul edilen başvuru tek tıkla projeye dönüşüyor, başvuru verisi kaybolmuyor.

**Görev 6.2: Girişim paneli kabuğu**

```text
startup rolü için girişim panelini aç: menü Ana sayfa, Yol haritası, KPI'lar, Başarılar, Fırsatlar, Destek talepleri, Başvurular. Uygulama topluluk deposunda apps/girisim-paneli içindedir. Panel açma kararı Yönetim'de verilir ve Yayınla ile startups kaydına panel_enabled = true ve davet e-postası olarak gelir; Topluluk'taki davet fonksiyonu bu adrese davet gönderir, davet edilen kişinin rolü startup, startup_id o girişim olur. Startup kullanıcısı başka girişimin hiçbir verisini göremesin; bunu pgTAP ile test et. Kabuk yönetim paneliyle aynı kuralları izlesin: Sidebar, ThemeToggle, üstte girişim adı ve Stüdyo üyesi Badge'i.
```

Kabul kriterleri: iki farklı girişimin kullanıcıları birbirinin verisini göremiyor; panel\_enabled = false olan girişime davet gönderilemiyor; "Stüdyo üyesi" rozeti yalnızca membership = studio kayıtlarda.

**Görev 6.3: Girişim yol haritası, KPI ve başarılar**

```text
Topluluk deposunda startup_milestones, kpi_definitions, kpi_measurements ve achievements tablolarını migration ve RLS testleriyle ekle. Kilometre taşı şablonu: fikir doğrulama, MVP, ilk müşteri, düzenli gelir, yatırıma hazırlık; yeni Stüdyo üyesine otomatik eklensin. Ortak KPI'lar: aktif kullanıcı, müşteri sayısı, gelir, ekip büyüklüğü. Girişim panelinde yol haritası, aylık KPI giriş formu, LineChart ile KPI trend grafiği, başarı ekleme ve "sitede göster" onayı. Girişim özetini sync-out'a ekle; Yönetim panelinde startup_progress'ten tüm girişimleri tek tabloda gösteren Girişimler özeti: aşama, son KPI girişi, geciken adım sayısı, yaklaşan son tarih. Hatırlatmalar: her ayın 1'inde KPI girişi, adım son tarihinden 7 ve 1 gün önce. public_achievements görünümü yalnızca startup_approved kayıtları versin.
```

Kabul kriterleri: girişimin onaylamadığı başarı sitede görünmüyor; geciken adım iç panelde kırmızı.

**Görev 6.4: Fırsat yönlendirmeleri girişim panelinde**

```text
Girişim panelindeki Fırsatlar sayfası yalnızca o girişime ait referrals kayıtlarını göstersin. Girişim durumu "başvuracağız", "geçiyoruz", "başvurduk", "kabul", "ret" olarak güncelleyebilsin. "Başvuracağız" seçilince fırsatın son tarihli bir kilometre taşı olarak yol haritasına eklensin; "kabul" seçilince başarı taslak olarak oluşsun.
```

Kabul kriterleri: girişim, kendisine yönlendirilmemiş fırsatı göremiyor.

**Görev 6.5: Destek talepleri**

```text
support_requests, request_applications, request_comments, request_saves ve content_reports tablolarını migration ve RLS testleriyle ekle. Ana sitede /destek-talepleri sayfasını React adası olarak yap: herkes okur; e-posta ile giriş yapan member kaydeder, yorum yapar, başvurur, bildirir. Talep açmak yalnızca startup rolüne açık ve girişim panelinden yapılır; talep ön onay olmadan yayına girer. Başvurudaki iletişim bilgisi yalnızca talebin girişimine görünsün. Girişim panelinde başvuruları görüntüleme, kısa listeye alma, yanıtlama ve "çözüldü" işaretleme. Talep formunda "bu sayfa yatırım talebi için değildir" uyarısı olsun. Bildirilen içerik listesi ve kaldırma işlemi yalnızca Görev 6.8'deki site yönetim alanında olsun. Aynı kullanıcı için saatte en fazla 10 yorum sınırı koy.
```

Kabul kriterleri: anon başvuru iletişim bilgisini hiçbir yoldan okuyamıyor; kaldırılan içerik sitede görünmüyor; public\_counters açık ve çözülen talep sayıları doğru.

**Görev 6.6: Raporlar ve tamamlanan yatırımlar**

```text
Yonetim deposunda completed_investments tablosunu ekle ve Yayınla'ya kümülatif toplamı, yatırım sayısını ve onaylı şirket listesini ekle; topluluk deposunda public_investments görünümünü pub_investment_totals ve pub_investments tablolarından kur; kayıt yalnızca consent_document_path doluysa yayınlanabilsin, tabloda yatırımcı alanı hiç olmasın. public_investments yalnızca kümülatif toplam tutarı, yatırım sayısını ve onaylı şirketlerin adı ile kapanış yılını versin; şirket bazında tutar vermesin. Sitede Yatırımlar sayfası bunları göstersin. Raporlar sayfası: src/content/reports altındaki PDF ve CSV dosyalarını listeler. Yönetim panelinde 6 aylık faaliyet raporu için sayıları tek ekranda toplayan Rapor taslağı ekranı yap.
```

Kabul kriterleri: onay belgesi olmayan yatırım public\_investments'ta yok.

**Görev 6.7: Bağımsız girişim başvurusu, YER TUTUCU**

Bağımsız girişimler sitedeki bir form üzerinden başvurur; admin onaylayınca kurumu membership = independent ve panel\_enabled = true olarak açılır ve girişim kullanıcısına davet gider (Görev 6.2 akışı). Formun alanları, başvuru koşulları ve değerlendirme süreci henüz belirlenmedi; komut metni bunlar netleşince yazılır. Bilinenler: form Topluluk'tadır; başvurular oradaki applications tablosuna type = independent\_startup olarak düşer, değerlendirme ve onay Görev 6.1'deki Başvurular ekranından yapılır, onay Yayınla ile Topluluk'a gider.

**Görev 6.8: Admin, girişim ve içerik yönetimi**

```
İki depoda yapılır. Yonetim deposunda, Yönetim bölümüne: 1) Girişimler: tüm girişim kurumları, membership değiştirme (Stüdyo üyesi rozeti verme ya da alma), panel_enabled açma ve kapatma, girişim kullanıcısı davet e-postası ekleme ve çıkarma; değişiklikler Yayınla ile Topluluk'a gider. 2) Haberler: news tablosu için Markdown editörü, kapak görseli, önizleme, yayın tarihi. 3) Sistem: hatırlatma kuyruğu, gönderilemeyenler, bugünkü e-posta sayısı; kilometre taşı, KPI, e-posta şablonları ve sektör listesi düzenleme. Topluluk deposunda, apps/girisim-paneli içinde yalnızca Topluluk admin'inin gördüğü Site yönetimi alanı: 4) Üyeler: liste, arama, rol değiştirme, askıya alma ve geri açma, KVKK silme, son giriş tarihi. 5) Moderasyon: content_reports listesi, içeriği kaldırma, kullanıcıyı askıya alma kısayolu. 6) Girişim panelini "salt okunur görüntüle" modu: yazma işlemleri kapalı, ekranda uyarı bantı. 7) Görev 3.7'deki MFA, aal2 ve audit_log kuralları Topluluk projesinde de aynen uygulanır. Her işlem kendi projesinin audit_log'una düşsün.
```

Kabul kriterleri: salt okunur modda hiçbir yazma isteği gitmiyor; panel\_enabled kapatılınca girişim kullanıcısı bir sonraki istekte panele erişemiyor; kaldırılan içerik sitede görünmüyor.

**Aşama 6 kapısı:** en az bir Stüdyo üyesi girişim paneli gerçek veriyle bir ay kullandı.

### Aşama 7: Melek ağı sitesi

**Görev 7.1: Ayrı statik site**

```text
melek-agi-site adlı ayrı depoda, kendi kimliği olan ama Stüdyo temasından çok uzaklaşmayan, başlangıç noktası olarak topluluk deposundaki design-tokens paketinin kopyasını kullanan Astro statik site kur. Sayfalar: Ağ nedir, Kimler katılabilir ve lisans şartları, Girişimciler için, Toplam istatistikler, Onaylı portföy, Raporlar, İletişim, KVKK. Yatırımcı ilgi formu ve girişimci formu Tally gömme koduyla. Menü ve alt bilgide ana siteye köprü bağlantısı. Hiçbir sayfada yatırımcı adı, açık tur, değerleme veya "yatırım yap" çağrısı olmasın. Bu site hiçbir veritabanına bağlanmasın; istatistik ve portföy bir JSON dosyasından elle güncellensin.
```

Kabul kriterleri: build çıktısında Supabase anahtarı yok; tüm metinler hukukçu onayından sonra yayına giriyor.

### Aşama 8: İş ilanları

**Görev 8.1: İş ilanları**

```text
job_posts ve job_applications tablolarını migration ve RLS testleriyle ekle. Girişim panelinde ilan açma, kapama ve başvuruları yönetme; ana sitede /ilanlar sayfası: sektör ve rol filtresi, başvuru formu, CV yükleme cv kovasına. closes_at geçen ilan Cron ile otomatik kapansın. CV dosyasını yalnızca ilanın girişimi açabilsin.
```

Kabul kriterleri: süresi dolan ilan sitede görünmüyor; CV başka girişime açılmıyor.

## Kurulum ve deploy

Bu adımları Çağan yapar; Sonnet hesap açmaz, anahtar girmez, production'a dokunmaz. Her adımın yanında hangi görevden önce gerektiği yazılı.

| No | Adım | Ne zaman |
| --- | --- | --- |
| K1 | GitHub'da kurum organizasyonu ve üç depo: topluluk ve melek-agi-site herkese açık, yonetim özel. Özel depoda GitHub Actions aylık ücretsiz kotadan düşer, herkese açık depolarda ücretsizdir | Görev 0.1 öncesi |
| K2 | Bilgisayara Claude Code kur, modeli Sonnet seç, topluluk ve yonetim depolarını klonla | Görev 0.1 öncesi |
| K3 | Bu dokümanı Markdown olarak dışa aktar, iki depoya da docs/building-plan.md adıyla koy; plan değişince ikisini de güncelle | Görev 0.1 öncesi |
| K4 | Docker uyumlu konteyner yöneticisi kur | Görev 0.2 öncesi |
| K5 | Supabase hesabı ve iki proje: yonetim ve topluluk; ikisi de Türkiye'ye en yakın Avrupa bölgesinde | Aşama 3 production öncesi |
| K6 | Resend hesabı, gönderen alan adının DNS doğrulaması, her proje için ayrı API anahtarı | Aşama 3 production öncesi |
| K7 | İki projenin Supabase Auth ayarında özel SMTP olarak Resend; her projenin kendi adreslerini yönlendirme listesine ekle | Aşama 3 production öncesi |
| K8 | Supabase secrets: Ortam değişkenleri tablosunda "Supabase secrets" yazanlar, her projeye kendi değeriyle | İlgili görev öncesi |
| K9 | SYNC\_SECRET üret: en az 32 baytlık rastgele değer; iki projeye aynı değeri gir | Görev 2.4 production öncesi |
| K10 | Migration'ları production'a uygula: her depoda supabase link, sonra supabase db push | Her veritabanı görevi merge edildikten sonra |
| K11 | İlk admin: Yönetim projesinde Supabase Studio'dan kendini davet et, Topluluk'ta sitede kayıt ol; iki projede de profiles.role değerini Studio'dan admin yap. Yönetim projesinde Auth ayarlarındaki "Allow new users to sign up" seçeneğini kapat | Yönetim için Aşama 3, Topluluk için Aşama 4 |
| K12 | Cloudflare hesabı ve dört Pages projesi: yönetim paneli, ana site, girişim paneli, melek ağı sitesi; her biri kendi deposuna bağlı | Yönetim Aşama 3, site Aşama 4, girişim paneli Aşama 6 |
| K13 | Ana site Pages projesi için deploy hook oluştur, adresini Yönetim projesinin secrets'ına yaz | Görev 4.6 öncesi |
| K14 | Alan adları: ana site, girişim paneli için alt alan, yönetim paneli için ayrı alt alan, melek ağı sitesi için ayrı alan; Cloudflare'de DNS. Yönetim paneli adresi sitede hiçbir yerde geçmez | Aşama 4 öncesi |
| K15 | topluluk deposunda GitHub Actions secrets: PUBLIC\_SUPABASE\_URL, PUBLIC\_SUPABASE\_PUBLISHABLE\_KEY | Görev 4.5 öncesi |
| K16 | KVKK aydınlatma, açık rıza ve kullanım şartları metinleri hukukçudan | Aşama 4 kapısı |
| K17 | Tally formları ve melek ağı metinleri için hukukçu görüşü | Aşama 7 öncesi |
| K18 | Stüdyo Tasarım Sistemi dosyalarını dışa aktar, topluluk deposunda docs/design-system/ altına koy: tokens.json, README ve 14 bölüm, components klasörü, el izi PNG'leri. Dosyalar Çağan'ın masaüstündeki STÜDYO klasöründe. Tasarım sistemi değişince yeniden koy ve yonetim deposunda pnpm sync-vendor çalıştır | Görev 1.1 öncesi |

Supabase'in kendi e-posta servisi [yalnızca test içindir, saatte 2 e-posta ile sınırlıdır](https://supabase.com/docs/guides/auth/auth-smtp); bu yüzden K7 production'dan önce zorunlu.

**Deploy akışı**

1. Sonnet her görevi ayrı bir dalda yapar ve pull request açar.
2. CI lint, tip kontrolü ve testleri çalıştırır; Cloudflare Pages dal için önizleme adresi üretir.
3. Çağan önizlemede kabul kriterlerini kontrol eder ve main'e merge eder.
4. Merge sonrası Cloudflare Pages production'a kendisi deploy eder; migration varsa Çağan K9'u çalıştırır.
5. Sorun çıkarsa Cloudflare Pages'te önceki deploy'a geri dönülür; migration geri alma için yeni bir düzeltme migration'ı yazılır.

## Açık kararlar

- **Kesin yapılacak:** bağımsız girişim başvuru formunun alanları, başvuru koşulları, hızlandırıcı kabul şartları ve değerlendirme süreci konuşulacak; sonra Görev 6.7'nin komut metni yazılacak
- Logo: Çağan kendi eliyle yapacak; o zamana kadar geçici logo kullanılır: tasarım sistemindeki geçici el izi PNG'si ve Montserrat Bold ile dizilmiş "stüdyo." yazısı. Logo bileşeni tek dosya değişince yeni logoya geçecek şekilde yazılır. Karar, Çağan, 12/06/2026: wordmark Türkçe "stüdyo." yazılır. Melek ağı sitesi kendi kimliğine sahip olur, Stüdyo temasından çok uzaklaşmaz; şu an öncelik değil
- Kurum adı, depo adları ve dört alan adı
- Açık veri lisansı
- İleride team rolü alacak Stüdyo ekip üyeleri

Kararlaştırılanlar: her şey baştan Supabase üzerinde kurulur; Yönetim ve Topluluk iki ayrı Supabase projesidir; tamamlanan yatırımlar sitede kümülatif toplam olarak yazılır; aktif üye tanımı yok, siteye kayıt olmak yeterli.

## Kaynaklar

- [Web Sitesi ve İç Panel Planı](https://claude.ai/artifact/CAHtDpTVCnL6BVByTDnDDd)
- [Stüdyo A.Ş. Ana Döküman](https://claude.ai/artifact/Hd8t5S1ccG95x6xfJyNjKT)
- [Supabase fiyatlandırma](https://supabase.com/pricing)
- [Supabase Cron](https://supabase.com/docs/guides/cron)
- [Supabase yerel geliştirme](https://supabase.com/docs/guides/local-development)
- [Supabase özel SMTP](https://supabase.com/docs/guides/auth/auth-smtp)
- [Cloudflare Pages limitleri](https://developers.cloudflare.com/pages/platform/limits/)
- [Cloudflare Pages deploy hooks](https://developers.cloudflare.com/pages/configuration/deploy-hooks/)
- [GitHub Actions faturalandırma](https://docs.github.com/en/billing/concepts/product-billing/github-actions)
- [Resend fiyatlandırma](https://resend.com/pricing)
