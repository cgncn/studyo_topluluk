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
- **Ölçü:** 4 px birim, 8 px modül; buton ve input 48 px; kart köşesi 8 px. Kapsül buton, gradient ve glow yok. Cam efekti (liquid glass) yüzen küçük kontrollerde serbest: logo balonu, gezinme anahtarı, yuvarlak profil düğmesi; kurallar tasarım sisteminin 05 "Cam yüzey" bölümünde. Gölge yalnız hover kart, cam yüzey, popover ve modalda.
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
- Kapsül buton, gradient, glow ve emoji yok. Cam efekti (liquid glass) yalnız docs/design-system/05 "Cam yüzey" kurallarıyla: yüzen küçük kontroller, metin her zaman ink, desteklenmezse opak dolgu. İkonlar lucide-react.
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

**Roller.** Yönetim projesinde: admin Stüdyo yöneticisi, team Stüdyo ekip üyesi (şimdilik kimseye verilmez), contributor gönüllü analist, proje yöneticisi ve EIR (yalnızca kendi ekibinin işi, Aşama 5B). Topluluk projesinde: admin site yöneticisi, startup Stüdyo üyesi ya da onaylı bağımsız girişimin kullanıcısı, member kayıtlı üye, anon ziyaretçi. Rol her projede kendi profiles.role alanında tutulur, yalnızca admin değiştirir.

**Tabloların dağılımı.** Aşağıdaki tablo tüm tabloları tek listede verir; hangisinin hangi projede durduğu şöyledir:

- Yönetim: organizations (tüm kurumlar), people, interactions, relationship\_deals, tasks, documents, events, event\_participations, projects, applications (çekilen kopya ve değerlendirme), studio\_roadmap\_steps, opportunities, referrals, completed\_investments, finance\_accounts, finance\_transactions, finance\_recurring, finance\_schedule, contributors, cohorts, teams, team\_members, task\_comments, sprints, holidays, standups, dossier\_templates, dossier\_items, sprint\_interviews, idea\_opportunity\_links, gate\_reviews, scorecards, observations, peer\_reviews, eir\_cycles, eir\_candidates, eir\_matches, eir\_milestones, eir\_reviews, news, reminders, publish\_log, audit\_log; ayrıca sync\_log, site\_stats (çekilen üye ve talep sayıları) ve startup\_progress (çekilen girişim özeti).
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
| opportunities | Fırsat | title, type, organizer, country, sectors, stages, deadline\_at, event\_at, support, fee, official\_url, last\_checked\_at, kind (firsat, destek), beneficiary, application\_mode, calendar\_note ve Görev 5.7'deki destek alanları | admin, team |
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
| finance\_accounts | Finans hesabı | name, type (kasa, banka, ödeme kuruluşu), currency, iban\_last4, opening\_balance, opening\_date, is\_active | Yalnızca admin, aal2; Topluluk'a hiç gitmez |
| finance\_transactions | Para hareketi | account\_id, direction (in, out, transfer), occurred\_on, amount, currency, fx\_rate, amount\_try, source\_type (sermaye, hibe, sponsor, etkinlik geliri, hizmet geliri, bağış, kredi, diğer), category, channel (havale, kart, nakit, ödeme linki), counterparty\_org\_id, counterparty\_person\_id, project\_id, event\_id, transfer\_pair\_id, document\_path, invoice\_no, description, voided\_at, void\_reason | Yalnızca admin, aal2 |
| finance\_recurring | Abonelik ve düzenli ödeme | name, vendor, amount, currency, period (monthly, quarterly, yearly), next\_due\_on, payment\_method, auto\_renew, cancel\_url, account\_id, status | Yalnızca admin, aal2 |
| finance\_schedule | Planlı ödeme ve beklenen tahsilat | direction (in, out), description, amount, currency, due\_on, counterparty\_org\_id, counterparty\_person\_id, source\_type, status (pending, done, cancelled), transaction\_id | Yalnızca admin, aal2 |
| contributors | Gönüllü, EIR, çekirdek ekip | person\_id, profile\_id, kind (volunteer, eir, core), source, founder\_application\_id, agreement\_signed\_at, kvkk\_consent\_at, weekly\_hours, status, work\_tags | admin; kendi satırını contributor okur |
| cohorts, teams, team\_members | Dönem, ekip, ekip üyeliği | cohorts: name, starts\_on, ends\_on, status; teams: name, cohort\_id, status; team\_members: team\_id, contributor\_id, role, starts\_on, ends\_on, planned\_weekly\_hours | admin; üyesi olduğu ekibi contributor okur |
| sprints, holidays, standups | Projelendirme sprinti, tatil, günlük not | library\_idea\_id, team\_id, cohort\_id, start\_on, status, outcome, reopen\_condition, reopen\_check\_on, decided\_on; holidays: date, name; standups: sprint\_id, held\_on, note | admin; kendi ekibinin sprintini contributor okur, standups yazar |
| dossier\_templates, dossier\_items, sprint\_interviews, idea\_opportunity\_links | Proje dosyası, görüşme, destek eşlemesi | template\_key, document\_id, owner\_contributor\_id, due\_on, status, submitted\_at; held\_on, interviewee\_role, note\_document\_id; library\_idea\_id, opportunity\_id | admin; kendi ekibininkini contributor okur ve yazar |
| gate\_reviews, scorecards | Kapı kararı, puan kartı | gate, held\_on, decision, rationale, decider\_ids; 6 kriter 1-5 ve gerekçeleri, toplam | admin; contributor yalnızca kararın sonucunu okur |
| observations, peer\_reviews | Gözlem kaydı, akran değerlendirmesi | context\_type, context\_id, gate, observer\_id, subject\_contributor\_id, 3 kriter ve örnekleri, work\_tags; team\_contribution, would\_cofound, reason | Yalnızca admin; contributor kendi akran formunu gönderene kadar yazar |
| eir\_cycles, eir\_candidates, eir\_matches, eir\_milestones, eir\_reviews | EIR programı | dönem ve rubrik; aday aşaması ve puanları; eşleşme durumu; kilometre taşları; aylık değerlendirme ve bitiş kararı | admin; EIR kendi eşleşmesini, kilometre taşlarını ve görevlerini okur |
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
| Takip | Yönetim | Fırsatlar ve yönlendirmeler, girişim yol haritaları özeti, KPI'lar | 5.4, 5.7, 6.3, 6.4 |
| Senkron | Yönetim | Son yayınlar ve saatlik çekmeler, hata uyarısı, elle yeniden çekme | 2.4 |
| Sistem | İkisi | Hatırlatma kuyruğu ve gönderim durumu, günlük e-posta kotası, şablonlar: kilometre taşı, KPI, e-posta, sektör listesi | 4.6, 5.5, 6.8 |
| Finans | Yönetim | Hesaplar, giren ve çıkan her paranın kaynağı ve kanalı, dekont ve fatura, banka CSV içe aktarma, abonelik ve düzenli ödemeler, planlı ödeme ve beklenen tahsilat hatırlatmaları, finans özeti | 5.6 |
| Projelendirme ve ekipler | Yönetim | Dönem, ekip ve rol atama; görev panosu, zaman çizelgesi, iş yükü; sprint, kapı kararları, puan kartı, proje dosyası; gözlem kaydı ve dönem sonu özetleri; gönüllü hesaplarını davet ve askıya alma | 5B.1-5B.5, 5B.7 |
| EIR | Yönetim | EIR dönemi, aday seçimi ve rubrik, fikir eşleştirme, kilometre taşları, aylık değerlendirme, bitiş kararı | 5B.6 |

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

### Aşama 4B: Sitenin yeniden tasarımı, topluluk deposu

KARAR (Çağan, 12/07/2026): site jenerik topluluk sitesi gibi değil, pahalı ve özenli bir marka sitesi gibi görünmeli. İlham: Apple (kaydırdıkça ilerleyen anlatı, büyük tipografi, sabitlenen bölümler), BCG (editoryal ızgara, cesur görseller, insan odaklı anlatım), Y Combinator (sade üst bar, güçlü tek çağrı). Bu sitelerden tasarım, metin ya da görsel kopyalanmaz; yalnızca yaklaşım alınır. Renk, yazı tipi ve hareket değerleri yalnızca Stüdyo Tasarım Sistemi v2.0 tokenlarından gelir. Türkçe metinlerde "yaratmak, yaratan, var etmek" kullanılmaz.

**Görev 4B.1: Bilgi mimarisi ve üst bar**

```text
Üst barı sadeleştir: solda logo, ortada en fazla üç bağlantı (Girişimler, Etkinlikler, Yazılar), sağda küçük "Giriş". Destek talepleri Girişimler sayfasında sekme olsun; Yarışmalar Etkinlikler altında sekme olsun. Ayrı Hakkında sayfasını kaldır: /hakkimizda adresi ana sayfadaki #biz bölümüne 301 yönlendirsin. Üst bardaki "Birlikte kuralım" düğmesini kaldır; çağrı ana sayfanın karşılama alanına taşınıyor (4B.3). Kaydırınca üst bar incelsin ve arka planı yarı saydam olsun. Mobilde tam ekran menü. Alt bilgi: iki sütun bağlantı (kurumsal ve yasal), sosyal medya, "İlk iz insandan." imzası. Kaldırılan her eski adres için yönlendirme ekle, kırık bağlantı kalmasın.
```

Kabul kriterleri: üst barda en fazla üç bağlantı ve Giriş var; eski adreslerin hepsi 301 ile doğru yere gidiyor; link kontrol testi kırık bağlantı bulmuyor.

**Görev 4B.2: Hareket altyapısı ve görsel yuvaları**

```text
Kaydırmaya bağlı hareket için altyapı kur: Reveal (görünür olunca yumuşak beliriş), Parallax (katmanlar farklı hızda), Pin (bölüm ekranda sabitlenir, içerik kaydırmayla ilerler), CountUp (sayı görünür olunca sayarak artar) ve TextReveal (cümle kaydırmayla kelime kelime belirir) bileşenleri. Önce CSS scroll-driven animations kullan, desteklemeyen tarayıcıda IntersectionObserver'a düş; gerekirse tek bir hafif kütüphane seç, sayfa başı JavaScript 60 KB gzip'i geçmesin. Süreler ve eğriler tasarım sistemi hareket tokenlarından; prefers-reduced-motion açıkken hareket kapanır, içerik olduğu gibi görünür. Ayrıca ArtSlot bileşeni yaz: en-boy oranı, odak noktası, alt metin ve "görsel gelecek" etiketiyle markaya uygun desenli bir yer tutucu gösterir; gerçek görsel gelince astro:assets ile AVIF/WebP ve doğru boyutlarla basılır. Kullanılan tüm yuvaları docs/site-gorseller.md dosyasında listele: sayfa, bölüm, oran, ne tür bir görsel gerektiği.
```

Kabul kriterleri: reduced-motion açıkken hiçbir öğe hareket etmiyor ve gizli içerik kalmıyor; ArtSlot yer tutucuları düzen kaymasına yol açmıyor (CLS 0.1 altında); docs/site-gorseller.md her yuvayı listeliyor.

**Görev 4B.3: Ana sayfa anlatısı**

```text
Ana sayfayı kaydırdıkça ilerleyen bir hikâye olarak yeniden kur. Metinler docs/site-metinleri.md dosyasından gelir, metin uydurma. Ağırlık sırası: önce girişim kurma işi, sonra nasıl yapıldığı, en son topluluk ve yarışmalar. "Ne değiliz" karşıtlık bölümü yok; başka kurumlarla karşılaştırma yapılmaz. Bölümler: 1) Karşılama: tam ekran, büyük başlık, girişim stüdyosu alt cümlesi, birincil düğme "Gel, beraber kuralım" (/basvuru), ikincil bağlantı "Nasıl kuruyoruz" (#nasil'a kaydırır); arkada yavaş hareket eden geniş bir ArtSlot. 2) Stüdyo'nun işi: dört katkı (fikri yapılabilir işe dönüştürmek, kurucu ekibi kurmak, ortaklık yapısını baştan sözleşmeyle kurmak, girişime ortak olmak). 3) #nasil, Birlikte nasıl kuruyoruz?: altı numaralı adım (Fikir, Projelendirme, Kurucu ekip, Ortaklık sözleşmesi, Şirketin kuruluşu, Birlikte büyütme); masaüstünde sabitlenen bölümde yatay ilerler, mobilde dikey akar; altında ayrı "Yatırım geldiğinde" kutusu, kurucu hak edişini yatırımcı ortaklığından ayırır. 4) #biz, manifesto: kaydırdıkça kelime kelime beliren birkaç cümle (TextReveal). 5) Kütüphanemiz önizlemesi: ekip aranan girişimler, "Bu ekibe katıl". 6) Girişimler vitrini: öne çıkan VentureCard'lar ve harita önizlemesi. 7) Topluluk ve yarışmalar: "Kurucuları nerede buluyoruz?", topluluk insan kaynağı, yarışmalar buluşma yolu. 8) Sayılar sahnesi (4B.4), Proje metriği ilk sırada. 9) Yaklaşan etkinlikler. 10) Eskişehir ve inovasyon merkezi vizyonu. 11) Kapanış çağrısı. Metinlerde "ödül/ödüllendirmek" yok; kurucular sözleşmedeki hisselere işi ilerlettikçe hak kazanır. /hakkimizda yönlendirmesi #biz'e gider. Her bölümde ArtSlot konumları olsun.
```

Kabul kriterleri: düğme ilk ekranda, kaydırmadan görünüyor; Hakkında içeriği ana sayfada; mobilde (375 px) tüm bölümler taşmadan okunuyor.

**Görev 4B.4: Sayılar sahnesi**

```text
Üye, etkinlik, katılımcı ve proje sayılarını sayaç satırı olarak değil, kaydırmaya bağlı bir sahne olarak sun: her sayı ekranı kaplayan büyük tipografiyle CountUp ile belirir, yanında tek cümlelik bağlam ve bir ArtSlot bulunur, sayılar bölüm sabitlenmişken sırayla geçer. Sayı henüz küçükse (eşik docs/site-metinleri.md'de) sayı yerine "İlk 100 kurucu üyeden biri ol" gibi o sayıya ait çağrı cümlesi gösterilir. Veri public_counters'tan derleme anında gelir; son güncelleme tarihi küçük yazıyla görünür.
```

Kabul kriterleri: reduced-motion açıkken sayılar düz metin olarak görünüyor; eşik altındaki sayı yerine çağrı cümlesi çıkıyor.

**Görev 4B.5: Alt sayfaların cilası ve boş durumlar**

```text
Girişimler, Etkinlikler, Yazılar, Destek talepleri, Başvuru ve Giriş sayfalarını aynı görsel dile getir: sayfa başında kısa büyük başlık ve ArtSlot, Reveal ile gelen kartlar, editoryal ızgara. Liste boşsa EmptyState yerine tasarlanmış bir boş durum göster: ne zaman dolacağını söyleyen bir cümle ve tek bir eylem (bülten, başvuru, etkinlik takvimini ekle). Boş durum metinleri docs/site-metinleri.md'den.
```

Kabul kriterleri: hiçbir listede çıplak "kayıt yok" metni yok; her boş durumda bir eylem var.

**Görev 4B.6: Performans ve erişilebilirlik kapısı**

```text
CI'a Lighthouse CI ekle: mobil profilde Performance, Accessibility, Best Practices ve SEO en az 90; LCP 2.5 sn, CLS 0.1 altında. axe ile tüm sayfalarda erişilebilirlik testi. Klavyeyle tüm etkileşimler kullanılabilir, odak halkası görünür.
```

Kabul kriterleri: CI bu eşiklerin altında kırmızı oluyor.

KARAR (Çağan, 12/07/2026): "Destek talepleri" kalkar, yerine "Kuruluş" bölümü gelir. Stüdyo'nun en vurucu farkı şu: kurucuyu tek başına bırakmıyoruz, ortak oluyoruz; elimizi taşın altına birlikte koyuyoruz. Bu vurgu ana sayfada ve Kuruluş'ta en öne çıkar. Fikri olan fikrini herkese açık yüklemez, bize gönderir; Stüdyo projelendirir ve fikir sahibini içine alan bir kurucu ekip kurar. Kurucu olmak isteyenler profilini, CV'sini ve portföyünü bize gönderir; profiller ve talepler halka açık gösterilmez, Stüdyo kütüphanesine düşer. Halka açık olan tek liste, üzerinde çalıştığımız ve ekip arkadaşı aradığımız projelerdir. Giriş tek düğmedir: Google, LinkedIn, GitHub ve e-posta. Gizlilik, fikri mülkiyet ve fikir sahibinin payı maddelerini Çağan hukukçuyla hazırlayacak.

KARAR (Çağan, 12/07/2026): Stüdyo Eskişehir'de bir kuruluştur, ortaklıklar ve çalışmalar Eskişehir odaklıdır; ama başvuru, üyelik, fikir gönderimi ve kurucu başvurusu Türkiye'nin her yerinden açıktır. Formlarda şehir kısıtı olmaz; şehir yalnızca bilgi alanıdır. Halka açık girişim haritası Eskişehir merkezli girişimlerle sınırlı kalır.

**Görev 4B.7: Kuruluş bölümü**

```text
Destek talepleri bölümünü kaldır ve yerine /kurulus adresinde "Birlikte kuralım" sayfası yap. Sayfanın açılışı "ortak oluyoruz" vurgusu: kurucuyu tek başına bırakmadığımızı anlatan büyük başlık ve kısa metin (docs/site-metinleri.md). Altında üç sekme: 1) Kütüphanemiz (herkese açık): Stüdyo'nun projelendirdiği ve üzerinde çalıştığı girişimler; her kartta problem, sektör, aşama ve aranan roller; "Bu ekibe katıl" düğmesi giriş yapan üyeyi 3. sekmedeki başvuruya o proje seçili olarak götürür. Veri Yönetim'deki projects tablosundan Yayınla ile gelir (yeni pub_library_projects: başlık, kısa açıklama, sektör, aşama, aranan roller, sıra; yalnızca publish = true projeler). 2) Fikrini getir (gizli): giriş yapmış üyenin fikir formu; alanlar: fikir başlığı, çözülen problem, kime yönelik, sektör, şu anki durum, fikir sahibinin rolü ve ayırabileceği zaman. Topluluk'ta idea_submissions tablosu. 3) Kurucu olmak için başvur (gizli): üye kurucu profilini tamamlar: CV (PDF, en fazla 5 MB, özel kova), portföy öğeleri (başlık, açıklama, bağlantı, görsel; GitHub, Behance, Dribbble, kişisel site gibi bağlantılar), beceriler, ilgi duyduğu sektörler, ayırabileceği zaman, ilgilendiği kütüphane projeleri. Topluluk'ta founder_applications ve portfolio_items tabloları. Gizli iki sekmenin verisi anonim kullanıcıya ve başka üyelere hiçbir uçtan görünmez (RLS: yalnızca sahibi okur ve düzenler); saatlik çekmeyle Yönetim'e gelir. Yönetim'de yeni "Kütüphane" ekranı: Fikirler ve Kurucu adayları sekmeleri; durum (yeni, inceleniyor, projelendirildi, ekip kuruluyor, kapandı), puan, not, projeye ya da kişiye bağlama, CV'yi süreli imzalı bağlantıyla açma, adayı bir projenin ekibine önerme. Gönderen, kendi başvurularının durumunu profilinde görür. Formların hepsinde KVKK rızası ve gizlilik ile fikri mülkiyet maddelerini kabul kutusu zorunlu; maddelerin metni hukukçu onayına kadar yer tutucu ve form gönderimi bir ayarla kapalı tutulabilir. Eski destek talebi adreslerini /kurulus'a yönlendir. Üst barda "Kuruluş" olsun, Yazılar alt bilgiye geçsin; karşılama ve kapanış düğmeleri /kurulus'a gitsin. Metinler docs/site-metinleri.md'den.
```

Kabul kriterleri: gönderilen fikir anonim kullanıcıya ve başka üyeye hiçbir uçtan görünmüyor (RLS testi); fikir Yönetim'de bir saat içinde görünüyor; eski destek talebi adresleri yeni panoya yönleniyor.

**Görev 4B.8: Tek giriş ve sosyal giriş**

```text
Sitede tek bir "Giriş" düğmesi olsun; ayrı "kayıt ol" ve girişimci/üye ayrımı olmasın, kayıtlı değilse kayıt akışı kendiliğinden başlar. Pencerede: Google ile devam et, LinkedIn ile devam et (Supabase linkedin_oidc), GitHub ile devam et, e-posta ile sihirli bağlantı. GitHub düğmesinin yanında tasarım sistemindeki el çizimi ok ve "yazılımcılara öneriyoruz" notu olsun. İlk girişte kısa karşılama akışı: ad, başlık, ilgi alanları, KVKK açık rıza; altta "CV, portföy ve diğer ayrıntıları sonra profiline ekleyebilirsin" notu; sonra profile düşer. Profil sayfası CV ve portföyü iyi sergilesin: portföy öğeleri görselli kartlar, GitHub ile girenin herkese açık depoları isteğe bağlı listelenebilir, LinkedIn ile girenin adı ve fotoğrafı ön doldurulur. Profil varsayılan olarak gizli; "herkese açık" seçeneği üye isterse açılır, kurucu başvurusu ise her durumda yalnızca Stüdyo'ya görünür. Girişim kullanıcıları da aynı düğmeden girer; girişim paneli yetkisi davetle gelir. Sağlayıcı anahtarları eksikse o düğme gizlenir. Yönetim paneli bu görevin dışında: davetle giriş ve TOTP aynen kalır.
```

Kabul kriterleri: yeni kullanıcı tek düğmeden kayıt olup profiline ulaşıyor; kayıtlı kullanıcı aynı düğmeden doğrudan giriyor; KVKK rızası olmadan hesap tamamlanmıyor.

**Görev 4B.9: Yol haritasında iki şerit ve gerçek adımlar, yonetim deposu**

```text
studio_roadmap_steps tablosuna track sütunu ekle (studio | platform, varsayılan studio). Yol haritası ve Zaman çizelgesi ekranlarında üstte iki sekme olsun: "Stüdyo" (fazlar 0-4) ve "Site ve altyapı" (platform şeridinde faz numarası grup demek: 0 Çağan'dan beklenenler, 1 İnşa, 2 Sonraki aşamalar). Bugün ekranında iki şeridin sıradaki adımı ayrı kartlarda görünsün. docs/yol-haritasi-adimlar.csv dosyasını tekrar çalıştırılabilir bir içe aktarma script'iyle production'a yükle: aynı başlık ve şerit ikinci kez eklenmesin; tarih boşsa due_at boş kalsın. seed.sql'deki örnek adımlar production'a gitmesin.
```

Kabul kriterleri: CSV'deki her satır doğru şeritte ve fazda görünüyor; script ikinci kez çalışınca 0 satır ekliyor.

**Görev 4B.10: Girişim vitrini ve girişim sayfaları**

```text
Ana sayfadaki girişimler bölümünü şöyle kur: üstte girişim kapak görsellerinin yatay, kendiliğinden ve yavaşça dönen vitrini (üzerine gelince ya da odaklanınca durur, klavyeyle gezilebilir, reduced-motion açıkken durağan ızgara olur); altında küçük interaktif harita (Görev 4.4 bileşeni). Vitrin kartına ya da harita işaretine tıklayınca /girisimler/<slug> sayfası açılır. Her girişim için statik derlenen bilgi sayfası: kapak, logo, ad, tek cümlelik tanım, sektör ve aşama rozetleri, Stüdyo üyesi rozeti; ne yaptığı; ekip (fotoğraf, ad, rol, isteğe bağlı LinkedIn); faaliyetler zaman çizgisi (kilometre taşları, etkinlik ve yarışmalar, başarılar); ekip arkadaşı arıyorsa aranan roller ve "Bu ekibe katıl" (Kuruluş başvurusuna götürür); haritada konum; web ve sosyal bağlantılar. Bilgisi olmayan bölüm hiç gösterilmez. Veri Yayınla ile gelir: pub_startups'a slug, kapak, logo, açıklama, ekip ve faaliyet alanlarını ekle; ekip üyesinin adı ve fotoğrafı yalnızca o kişinin Yönetim'de işaretli rızası varsa yayınlanır. Görseller docs/site-gorseller.md'deki girisim-<ad>-* adlarıyla. Her sayfa için Open Graph görseli ve yapılandırılmış veri (Organization).
```

Kabul kriterleri: rızası işaretlenmemiş ekip üyesi sitede görünmüyor; boş bölüm başlığı hiçbir sayfada yok; vitrin reduced-motion açıkken hareket etmiyor.

**Görev 4B.11: Girişim kütüphanesi, yonetim deposu**

```text
Yönetim panelinde sol menüye "Girişim kütüphanesi" ekle. Bu, 4B.7'deki Kütüphane ekranının ana sekmesidir; Gelen fikirler ve Kurucu adayları sekmeleri yanında durur. Yeni library_ideas tablosu (migration, RLS, pgTAP; yalnızca admin ve team): no, fikir, orijinal başlık, yayıncı, liste adı, liste bağlantısı, yazar, yayın tarihi, özet, Stüdyo sektörü, Eskişehir uygunluğu (yüksek, orta, düşük), Eskişehir bağı, ilk adım, teyit kaynağı ve bağlantısı, kaynak (dış liste, gelen fikir, iç fikir), projelendirme aşaması, sorumlu kişi, bağlı proje. docs/girisim-cagrilari.xlsx dosyasının "Girişim Çağrıları" sayfasını (başlıklar 5. satırda, veri B sütunundan başlar; Liste ve Teyit hücrelerindeki köprü adresleri bağlantı alanlarına) tekrar çalıştırılabilir bir script'le production'a yükle; aynı no ikinci kez eklenmesin. Liste ekranı: arama; sektör, uygunluk, aşama ve yayıncı filtresi; her satırda aşama rozeti ve ilerleme çubuğu; uygunluğa göre sıralama varsayılan. Her fikrin kendi sayfası (/kutuphane/<id>): 1) Bilgiler: özet, kaynak liste bağlantısı, yazar ve tarih, teyit bağlantısı, Eskişehir bağı, ilk adım. 2) Gereksinimler: düzenlenebilir listeler halinde gerekli roller, gerekli ortak kurumlar (CRM'deki kurumlara bağlanabilir), veri ve altyapı, mekân ve ekipman, tahmini bütçe kalemleri. 3) Finalize olması için gerekenler: işaretlenebilir kontrol listesi; her fikre varsayılan şablonla gelir, eklenip çıkarılabilir. Varsayılan şablon: problem Eskişehir'de doğrulandı (en az 3 görüşme notu), hedef kullanıcı ve müşteri tanımlandı, rakip ve benzer girişim taraması yapıldı, Eskişehir'den en az bir ortak kurum belirlendi, gerekli roller tanımlandı, ilk prototip veya pilot kapsamı yazıldı, tahmini bütçe çıkarıldı, en az bir kurucu adayı eşleşti. 4) Notlar ve belgeler (5.3 bileşeni), bağlı görevler. Üstte projelendirme ilerleme çubuğu: aşamalar Toplandı, Araştırılıyor, Eskişehir uyarlaması, Gereksinimler netleşti, Ekip aranıyor, Projelendirildi; çubuk aşamayı ve kontrol listesinin tamamlanma oranını birlikte gösterir. Kontrol listesi tamamlanmadan "Projelendirildi"ye geçilemez; geçince tek tıkla projects kaydı oluşturulur ve fikir ona bağlanır. "Ekip aranıyor" aşamasındaki ve publish işaretli fikirler sitedeki Kütüphanemiz sekmesine Yayınla ile gider; dış listeden gelen fikirlerin kaynak bağlantısı sitede de gösterilir. Gelen fikirler sekmesindeki bir fikir "Kütüphaneye al" ile library_ideas'a kopyalanır, kaynak = gelen fikir. Tüm değişiklikler denetim kaydına düşer.
```

Kabul kriterleri: Excel'deki 144 satırın hepsi bağlantılarıyla geliyor ve script ikinci kez 0 ekliyor; kontrol listesi eksikken Projelendirildi'ye geçiş reddediliyor; ilerleme çubuğu kontrol listesiyle tutarlı; yayınlanmamış fikir sitede görünmüyor.

**Görev 4B.12: Bir iz bırak: sade ana sayfa, sketch sahneleri, iz duvarı**

```text
KARAR (Çağan, 12/07/2026): motto "Bir iz bırak.", imza "İlk iz insandan.". Ana sayfa yalnızca ne (girişim kuruyoruz), neden (insanın yaratıcı potansiyelini açığa çıkarmak), nasıl (fikirleri ve girişimcileri buluşturmak) sorularını cevaplar; ayrıntı sitenin içindeki yazılara gider. İnsan merkezli ton: yapay zekâya karşı değil, el işçiliği ve organik büyümeden yana. Bu görev 4B.3'teki bölüm sırasının yerine geçer. Metinler docs/site-metinleri.md 4. sürüm, görseller docs/site-gorseller.md 2. sürüm; metin uydurma.

Ana sayfa sırası: 1) Karşılama "Bir iz bırak." 2) Ne, neden, nasıl üç satır. 3) Kısa manifesto (üç cümle, TextReveal). 4) #nasil: "Nasıl girişim kuruyoruz" sahneleri. 5) Katılım çağrısı; son satır "İlk iz insandan." kaydırmayla beyazdan el izi rengine (tasarım tokenlarındaki mark/vermilyon) geçer, ardından el izi logosu çizilerek belirir; altında "Gel, beraber kuralım". 6) İz duvarı. 7) Girişimler vitrini (kısa). 8) Açık projeler (Kuruluş Kütüphanemiz verisi; sekme adı "Açık projeler" olur). 9) Yaklaşan etkinlikler.

Kaldır: dört katkı, "Birlikte nasıl kuruyoruz" altı adım bölümü, "Kurucuları nerede buluyoruz", Eskişehir bölümü, uzun manifesto. Sayılar sahnesini Girişimler sayfasının üstüne taşı. Dört katkı + altı adım + "Yatırım geldiğinde" kutusu ile "Neden Eskişehir?" metinlerini Yazılar sistemine iki yazı taslağı olarak ekle (yayın Çağan'ın onayıyla, mevcut içerik akışından); sahnelerin altındaki "Bu süreci ayrıntılı oku" bağlantısı ilk yazıya gider.

Sahneler: tam ekran sticky sahne; kaydırma ilerlemesi sahne karesini sürer (scroll-scrub, ileri geri). Koyu marka zemini, beyaz kurşun kalem çizgi. Asıl çizim dotLottie dosyasıdır (sketch/nasil-kuruyoruz.lottie + sahneler.json kare aralıkları); oynatıcı yalnız bölüm görünüme yaklaşınca dinamik import ile yüklenir. Dosya gelene kadar her sahne için basit SVG çizgi yer tutucusu: stroke-dashoffset ile çizilerek belirme, sahne geçişinde çizgilerin silinip yenisinin çizilmesi, feTurbulence + feDisplacementMap ile hafif kalem dokusu. Dosya gelince yalnız kaynak değişir. Her sahnede başlık + tek satır büyük yazı. prefers-reduced-motion: animasyon yok, altı çizim ve metin alt alta durağan. Metinler DOM'da sırayla okunur.

İz duvarı (iki depo): Yönetim'de "İz duvarı" ekranı ve iz_wall tablosu (girişimci adı, girişim bağlantısı, yıl, fotoğraf, yazılı izin onay kutusu, sort_order). İzin kutusu işaretli değilse Yayınla kapalı. Yayınla mevcut sync-out ile pub_iz_wall'a iter; sync-contract şemasını ve testlerini güncelle. Sitede 4:5 çerçeve fotoğraflarından duvar ızgarası; üzerine gelince ad, girişim, yıl; boşsa "Duvardaki ilk iz senin olabilir." Fotoğraflar Supabase Storage'da, yalnız yayınlanmış olanlar herkese açık.
```

Kabul kriteri: ana sayfada yalnızca listelenen dokuz bölüm var; "İlk iz insandan." kaydırmayla renk değiştirip logoya geçiyor; sahneler yer tutucu SVG'lerle kaydırmaya bağlı ileri geri oynuyor, reduced-motion'da durağan; iz duvarı Yönetim'den yayınlanınca sitede görünüyor, izinsiz kayıt yayınlanamıyor; ana sayfada Lighthouse mobil performans 90'ın altına düşmüyor.

**Görev 4B.13: Liquid glass üst bar, Girişimler / Etkinlikler anahtarı, Kuruluş Girişimler'de**

```text
KARAR (Çağan, 12/10/2026): cam efekti yasağı kalktı; kapsül buton, gradient ve glow yasakları sürüyor. Cam kuralları tasarım sistemi 05 "Cam yüzey" bölümündedir.

Üst bar: arkasında şerit yok, üç yüzen cam parça. Sol üstte yalnız logo, cam bir balonun içinde. Ortada cam anahtar: solda Girişimler, sağda Etkinlikler; siteye girildiğinde (ana sayfa) Girişimler seçili. Sağ üstte tek, yuvarlak cam profil düğmesi: ziyaretçide Giriş, oturum varsa Profilim. Mobil menü kalkar; diğer bağlantılar footer'da.

Akışkanlık: istemci router'ı yok. Sayfa geçişi tarayıcının cross-document view transition'ı (@view-transition); sayfa kısa solar, anahtarın seçili parçası kayar, cam parçalar yerinde kalır. Bağlantılar speculation rules ile üzerine gelince önceden çekilir. prefers-reduced-motion'da geçiş animasyonu yok; backdrop-filter yoksa ya da prefers-reduced-transparency'de dolgu opak.

Kuruluş sayfası Girişimler'e katılır: sayılar sahnesinden hemen sonra Kuruluş bölümü (#kurulus: Açık projeler, Fikrini getir, Kurucu olmak için başvur), ardından girişim haritası. /kurulus 301 ile /girisimler#kurulus'a gider. Formlar ancak sekmeleri açılınca yüklenir.
```

Kabul kriteri: üst barda yalnız logo balonu, iki seçenekli anahtar ve profil düğmesi var; ana sayfada ve Girişimler'de Girişimler, Etkinlikler ve Yarışmalar'da Etkinlikler seçili; camdaki metin en kötü zeminde AA'yı geçiyor; /kurulus yönlendiriliyor; Lighthouse performans 90'ın altına düşmüyor.

Geri bildirim turu (Çağan, 12/10/2026): üst bar şeritsiz, sayfanın üstünde yüzer; içerik camın altından geçer. Anahtar telefon anahtarı gibi önce kayar, sayfa parça yerine oturunca açılır; sayfa parmak basılınca önceden çekilir. Girişimler sayfasının tamamı Porsuk yeşili (theme-porsuk). Fotoğraflar çerçevesiz ve kenardan kenara. Harita OSM karolarını gri + Porsuk tonuna çeviren filtreyle sitenin renginde; Girişimler'de koyu, diğer yerlerde açık; kontroller, lejant ve kaynak yazısı camda; ana sayfanın "Birlikte kurduklarımız" bölümüne küçük harita eklenir. Fotoğraf ve harita üstündeki açıklama, lejant ve görsel sahibi yazıları cam kutuda (ArtSlot credit). Ana sayfa karşılaması tam ekran fotoğraf, başlık ve çağrı tek cam panelde. /_astro/* dosyaları bir yıl önbellekte (public/_headers).

**Görev 4B.14: Girişimler açılışı, üç ortaklık yolu, Açık çağrılar, Etkinlikler yan yana**

```text
KARAR (Çağan, 12/10/2026): Girişimler'deki dört panelli sayılar sahnesi kalkar. Açılış: üç tam ekran fotoğraf (mekân: atölyenin geniş planı; insan: prototip üzerinde çalışan eller; ürün: ekip ve yaptıkları iş), sol ortada içeriği kadar bir cam balonda "İlk izi sen bırak. Birlikte kuralım." Fotoğraflar yaklaşık iki saniyede yumuşak geçer, üçüncüde durur, döngü yok. Sonra sayfa yalnız biraz kayar; hareketin çoğu fotoğraf alanının kısalması ve aynı balonun genişleyip üst ortaya taşınmasıdır (ekran yüksekliğinin yaklaşık dörtte biri). Fotoğraf balonun yanlarında ve altında görünür kalır; altında ortaklık başlığı ve üç kartın başı aynı ekrana girer. Ziyaretçi kaydırır, dokunur ya da tuşa basarsa hareket o anda yerine oturur; geri tuşuyla dönünce ve aynı sekmede ikinci girişte açılış oynamaz; azaltılmış harekette doğrudan son hâl. Yalnız transform ve clip-path ile, CLS 0.

Ortaklık: başlık, açıklama ve "Nasıl kuruyoruz?" kalır; sekmeler yerine masaüstünde eşit üç kart, mobilde alt alta. Açık çağrılar / Çağrıları incele → /acik-cagrilar; Fikrini getir / Fikrimi paylaş → /fikrini-getir; Kurucu olmak için başvur / Kurucu olarak başvur → /profil?devam=kurucu, profilde "Kurucu başvurusuna devam et" → /kurucu-basvurusu. Oturum yoksa kart /giris?kayit=1&next=<hedef>'e gider: başlık "Hesap oluştur", üyeler için "Giriş yap"; hedef localStorage'da bir saat tutulur, hesap ve karşılama adımı bitince profil onu açar. Supabase yönlendirme adresi değişmez (/profil).

"Açık projeler" ziyaretçiye görünen her yerde "Açık çağrılar". Eski bağlantılar çalışır: /kurulus, #kutuphane, #fikir, #kurucu kartlara iner; ?proje=<id>#kurucu kurucu formuna gider. Çağrı yoksa kısa boş durum ve kurucu başvurusu bağlantısı.

Harita bölümü kendi fotoğrafıyla (girisimler-harita); fotoğrafın alt kenarında, yatayda ortalı cam kutuda "Girişimini haritaya ekle" → /girisimler/kayit?islem=add (mevcut erişim kuralı). Fikir gönderme ayrı işlem kalır.

Etkinlikler: sekme yok; masaüstünde Yaklaşan etkinlikler ve Yarışmalar yan yana, mobilde art arda; her biri boşsa kendi başlığı ve kısa boş durum mesajıyla görünür. Görsel kartlar (etkinlik-<ad> görsel yuvası): etkinlikte ad, tarih, saat, yer; yarışmada tarih öne çıkar. "Takvime abone ol" sağ üstte küçük yardımcı kutu, normal akışta, /events.ics; mobilde tek satır. Takvim görünümü katlanır bölümde, geçmiş arşiv altta.
```

Kabul kriteri: açılış bitince masaüstünde üst ortada cam slogan, altında fotoğraf ve hemen aşağıda üç kart tek bakışta görünüyor; oturumu kapalı ziyaretçi "Fikrimi paylaş"tan hesap açınca fikir formuna varıyor; sitede "Açık projeler" geçmiyor; Lighthouse performans 90'ın altına düşmüyor, CLS 0.

Açık konu: public_events'te katılım bağlantısı ve yarışma son başvuru tarihi alanı yok; kartlar mevcut alanlarla çıkar. Eklenirse Yönetim etkinlik formu, sync-contract pushEvent ve iki veritabanında yeni sütun gerekir.

Füme buzlu cam (Çağan, 12/10/2026): tüm cam yüzeyler footer referansındaki gibi düz, mat, koyu panel olur; liquid glass mercek, parlak kontur, kabarık kenar ve yansıma yok. Dolgu smoke-900 (#121413, yeni token), footer %45, fotoğraf üstündeki yazılı paneller %60, beyaz sayfaya gelebilen küçük parçalar %64; backdrop-filter blur(18px); yazı beyaz. Footer'ın düzeni ve içeriği aynı kalır: arkasında footer-manzara görseli uzanır, üst bandı net, altında 8 px kenar boşluklu, kareye yakın köşeli panel. Kurallar tasarım sistemi 05 "Cam yüzey".

Açık buzlu cam (Çağan, 12/10/2026 gece): füme cam siteyi fazla kararttı; tüm cam yüzeyler açık renkli, mat buzlu cam olur. Dolgu neutral-0 (beyaz), footer %60, yazılı paneller %64, küçük parçalar %72; blur(18px); 1 px ink %10 çizgi; yazı ink. Footer paneli yuvarlak köşeli (radius-lg), 12 px kenar boşluğu. smoke-900 tokenı kaldırıldı. Kurallar tasarım sistemi 05 "Cam yüzey".

**Aşama 4B önkoşulları:** docs/site-metinleri.md (Claude taslağı, Çağan onayı); referans ekran görüntüleri; varsa gerçek fotoğraflar, yoksa yer tutucularla çıkılır ve görseller docs/site-gorseller.md listesine göre sonradan eklenir.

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

**Görev 5.6: Finans**

```text
finance_accounts, finance_transactions, finance_recurring ve finance_schedule tablolarını migration ve RLS testleriyle ekle (şema docs/building-plan.md'de). Finans tablolarını yalnızca admin, aal2 oturumla okur ve yazar; team dahil başka hiçbir rol erişemez. Hiçbir finans verisi Yayınla'ya, pub_ tablolarına veya Topluluk'a gitmez. Her tabloya audit_log trigger'ı bağla. Tutarlar numeric(14,2); para birimi TRY, USD veya EUR; yabancı para hareketinde fx_rate ve amount_try zorunlu, kur elle girilir. Hareket silinmez, yalnızca iptal edilir (voided_at, void_reason); iptal edilenler toplamlara girmez.
Panelde Finans bölümü yap:
1) Özet: hesap bakiyeleri (başlangıç bakiyesi + gerçekleşen hareketler), son 12 ayın aylık giriş ve çıkış grafiği, girişlerin kaynak türüne göre dağılımı, önümüzdeki 30 günün ödemeleri ve beklenen tahsilatları, son 3 ayın ortalama aylık net harcaması ve mevcut bakiyenin kaç ay yettiği.
2) Hareketler: tarih, hesap, yön, kaynak türü, kategori, karşı taraf, proje ve etkinlik filtreli liste; yeni hareket formu; karşı taraf CRM'deki kurum veya kişi olarak seçilir. Dekont ve fatura finance-documents adlı özel kovaya yüklenir, yalnızca süreli imzalı bağlantıyla açılır. Hesaplar arası transfer tek işlemde transfer_pair_id ile bağlı iki hareket üretir ve özetlerde gelir ya da gider sayılmaz. Banka ekstresi CSV içe aktarma: sütun eşleştirme, eklenecek ve atlanacak satırların önizlemesi, aynı hesap, tarih, tutar ve açıklamalı satırı ikinci kez eklememe. Liste CSV olarak dışa aktarılır.
3) Abonelikler ve düzenli ödemeler: ad, sağlayıcı, tutar, para birimi, dönem (aylık, 3 aylık, yıllık), sonraki ödeme tarihi, ödeme yöntemi, otomatik yenileme, iptal bağlantısı, durum (aktif, durduruldu, iptal). "Ödendi" işaretlenince hareket oluşur ve sonraki ödeme tarihi bir dönem ileri alınır. Aylık ve yıllık toplam abonelik maliyeti görünsün.
4) Planlı ödemeler ve beklenen tahsilatlar: yön, açıklama, tutar, vade, karşı taraf, kaynak türü (hibe dilimi, sponsor taahhüdü, fatura vb.), durum (bekliyor, gerçekleşti, iptal). Gerçekleşince ilgili harekete bağlanır; vadesi geçenler kırmızı rozetle gösterilir.
Hatırlatmalar Görev 5.5'teki reminders altyapısını kullanır: abonelik ve planlı ödemede vadeden 7 gün ve 1 gün önce, beklenen tahsilatta vade geçince e-posta. Bugün ekranına "Yaklaşan ödemeler" kartı ekle. Arayüzde tarihler DD/MM/YYYY, tutarlar tr-TR biçiminde ve para birimiyle.
```

Kabul kriterleri: admin olmayan ya da aal2 olmayan oturum finans tablolarından satır okuyamıyor (RLS testi); aynı CSV iki kez yüklenince hareket sayısı artmıyor; transfer özetteki gelir ve gideri değiştirmiyor; abonelik "ödendi" işaretlenince tek hareket oluşuyor ve sonraki tarih bir dönem ilerliyor; finans tablolarından hiçbir alan sync-out yüküne girmiyor.

**Görev 5.7: Destek programlarını fırsat takibine aktarma**

```text
docs/destek-programlari.xlsx dosyasındaki 33 kamu destek programını opportunities tablosuna aktar. Önce migration: opportunities'e şu alanları ekle: kind (firsat, destek; varsayılan firsat), beneficiary (studio, startup, both), application_mode (cagri, surekli, kapali_bekleniyor), calendar_note, amount_text, equity_or_repayment, support_rate, eligibility, studio_use, duration_text, source_sheet. type alanına "kamu destegi" ve "AB programi" değerlerini ekle. Mevcut RLS ve audit_log trigger'ları yeni alanlara da uygulanır.

Script (scripts/import-destek.ts, tekrar çalıştırılabilir): üç sayfayı okur: Türkiye Destekleri, Eskişehir Yerel, AB Programları. Başlıklar 5. satırda, veri B sütunundan başlar. Eşleme: Kurum → organizer, Program → title, Destek Türü → support, Tutar / Üst Limit → amount_text, Hisse veya Geri Ödeme → equity_or_repayment, Destek Oranı → support_rate, Kim Başvurabilir → eligibility, Stüdyo A.Ş. Nasıl Kullanır → studio_use, Başvuru Takvimi → calendar_note, Süre → duration_text, Kaynak hücresinin köprü adresi → official_url (hücre metni değil). country: ilk iki sayfa TR, AB sayfası EU. last_checked_at = sayfadaki "Son güncelleme" tarihi. Aynı official_url + title ikinci kez eklenmez; değişen alanlar güncellenir.

Tarihler: Excel'deki tarihler ay/gün/yıl biçimindedir (12/08/2026 = 8 Aralık 2026). Script deadline_at'i kendisi yazmaz; her satır için calendar_note'tan "önerilen son tarih" (bugünden sonraki son başvuru tarihi) ve application_mode önerisi üretir: "Sürekli" geçen satır surekli, "kapandı" ya da "açıklanmadı" geçen satır kapali_bekleniyor. Panelde "İçe aktarma önizlemesi" ekranında admin her öneriyi onaylar ya da düzeltir; onaylanmayan satırda deadline_at boş kalır.

Fırsatlar ekranına "Destekler" sekmesi ekle: kurum, program, kimin için, başvuru biçimi, son tarih, tutar sütunları; kimin için ve başvuru biçimi filtreleri. kapali_bekleniyor satırında "yeni çağrı bekleniyor" rozeti olsun ve 90 günde bir "çağrı açıldı mı?" görevi (tasks) üretilsin. beneficiary studio ya da both ise kartta studio_use alanı "Stüdyo için" kutusunda görünsün.

Hatırlatmalar Görev 5.5 altyapısıyla: deadline_at olan destekte 30, 14, 7 ve 1 gün önce e-posta. Bugün ekranına "Yaklaşan son tarihler" kartı: önümüzdeki 30 gün, fırsat ve destek birlikte. surekli ve kapali_bekleniyor satırları son tarih hatırlatması üretmez. Projelendirmede Analist 4 "Destek ve finansman eşlemesi" belgesinde bu listeden seçer (Görev 5B.4). Destek kayıtları Topluluk'a gitmez; girişime yalnızca 5.4 yönlendirmesiyle ulaşır.
```

Kabul kriterleri: 33 satırın hepsi köprü adresleriyle geliyor ve script ikinci kez 0 ekliyor; deadline\_at yalnızca admin onayıyla doluyor; "12/08/2026" 8 Aralık 2026 olarak okunuyor; sürekli destek için son tarih e-postası üretilmiyor.

### Aşama 5B: Proje yönetimi, projelendirme ve EIR, yonetim deposu

KARAR (Çağan, 12/09/2026): Yönetim'e proje yönetimi yazılımı benzeri bir çalışma alanı (ekipler, görevler, pano, zaman çizelgesi, iş yükü), Projelendirme Playbook'unun ekranları ve EIR (Entrepreneur in Residence) programı yönetimi eklenir. Süreç kuralları Stüdyo Ana Döküman'ın [Projelendirme Playbook](https://claude.ai/artifact/Hd8t5S1ccG95x6xfJyNjKT#4fa11b1d-9b90) sekmesindedir; Sonnet aynı metni docs/projelendirme-playbook.md dosyasından okur. Aşamalar 4B.11'deki library\_stage ile aynıdır; yeni aşama eklenmez.

**Sitede ne görünür.** Bu aşamanın hiçbir tablosu Topluluk'a gitmez ve sitede yeni sayfa yoktur. Siteye dokunan yalnızca mevcut akışlardır: Ekip aranıyor aşamasındaki fikir 4B.11 ile Açık projeler'e gider; gönüllü ve EIR adayları 4B.7'deki "Kurucu olmak için başvur" formundan saatlik çekmeyle gelir. EIR için halka açık çağrı sayfası bu aşamada yoktur.

**Kim girer.** Yönetim'e yeni `contributor` rolü eklenir: gönüllü analist, proje yöneticisi ve EIR. contributor yalnızca üyesi olduğu ekibin sprintini, fikir sayfasını, belgelerini ve görevlerini görür. CRM, finans, fırsatlar, başka ekipler, gözlem kayıtları ve akran değerlendirmeleri ona hiçbir uçtan görünmez. Her contributor TOTP ile iki adımlı giriş yapar ve tüm politikalar aal2 ister. Hesap admin davetiyle açılır, dönem bitince askıya alınır. Gönüllü sözleşmesi ve KVKK metni gelene kadar davet bir ayarla kapalı durur.

**Kurmak mı, entegre etmek mi.** Linear ve Asana emsal alınır, entegre edilmez. 1) Gözlem kaydının otomatik ölçüleri (zamanında teslim, görüşme sayısı) görev ve belgelerin Yönetim veritabanında durmasını gerektirir; dış araç ikinci bir doğruluk kaynağı olur. 2) Gözlem kayıtları kişisel veridir; Frankfurt'taki Supabase, audit\_log ve aal2 dışına çıkmamalıdır. 3) [Linear](https://linear.app/pricing) ücretsiz planı 250 iş ve 2 takımla sınırlı, ücretli planı kullanıcı başı aylık 10$; [Asana Personal](https://help.asana.com/s/article/asana-personal-plan-details?language=en_US) projede en fazla 2 kişiye izin verir ve zaman çizelgesi içermez. Gönüllü sayısı arttıkça kullanıcı başı maliyet büyür. Alınan desenler: Linear'dan sade pano ve döngü mantığı, Asana'dan zaman çizelgesi ve iş yükü görünümü. Yazılım pilotlarında ekip kendi GitHub deposunu kullanır; Yönetim'de yalnızca repo bağlantısı durur.

**Görev 5B.1: Kişiler, roller, dönemler ve ekipler**

```text
Migration, RLS ve pgTAP ile ekle. profiles.role'a contributor değerini ekle; Görev 3.7'deki MFA akışı bu rol için de zorunlu, tüm contributor politikaları aal2 ister. contributors: person_id (CRM people), profile_id (Yönetim hesabı, boş olabilir), kind (volunteer, eir, core), source (ogrenci_toplulugu, kurucu_basvurusu, davet, diger), founder_application_id (4B.7'den çekilen başvuru), agreement_signed_at, kvkk_consent_at, weekly_hours, status (aday, aktif, ara_verdi, ayrildi), work_tags (kesif, bilim_teknik, operasyon, satis, urun_yapimi, strateji). cohorts (Dönem): name, starts_on, ends_on (varsayılan 12 hafta), status (planned, active, closed). teams: name, cohort_id, status. team_members: team_id, contributor_id, role (pm, analyst_customer, analyst_market, analyst_technical, analyst_eskisehir_finance, eir, mentor), starts_on, ends_on, planned_weekly_hours.

Yönetim'de "Ekipler" ekranı: dönem seçici; her ekip kartında üyeler, roller, haftalık saatler ve şu anki sprint; sürükle bırakla üyeyi ekibe ya da role ata. Rotasyon uyarıları (engellemez): kişi aynı dönemde aynı rolü ikinci kez alıyorsa, aynı proje yöneticisiyle ikinci kez çalışıyorsa. Üç analistli ekipte Pazar ve Eskişehir-finansman rolü aynı kişiye verilebilir. pm rolü yalnızca en az bir sprintte analistlik yapmış ya da kind = core olan kişiye verilir; bunu veritabanında da engelle.

Kütüphane > Kurucu adayları sekmesine (4B.7) "Gönüllü olarak ekle" ve "EIR adayı olarak ekle" düğmeleri: contributors kaydı açar, kişiyi CRM'de bulur ya da oluşturur. Davet e-postası admin'in tek tıkıyla gider; gönüllü davet ayarı kapalıysa düğme pasif ve nedeni yazılı. Dönem kapanınca o dönemde aktif ekibi olmayan contributor hesapları askıya alınır. Kişi kartında kişinin dönemleri, ekipleri ve rolleri görünür.

RLS: contributor yalnızca kendi contributors satırını, üyesi olduğu teams ve team_members satırlarını okur; hiçbir yönetim alanına yazamaz. Her tabloya audit_log trigger'ı bağla.
```

Kabul kriterleri: contributor oturumu people, organizations, finance\_\*, opportunities ve observations tablolarından satır okuyamıyor (pgTAP); aal1 contributor oturumu hiçbir satır okuyamıyor; pm kuralına uymayan atama veritabanında reddediliyor.

**Görev 5B.2: Görev panosu, zaman çizelgesi ve iş yükü**

```text
Görev 5.3'teki tasks tablosunu genişlet: status (backlog, todo, in_progress, review, done, cancelled), priority (0-3), estimate_hours, start_on, completed_at, parent_task_id, sort_order, labels, team_id, sprint_id (5B.3). Mevcut görevler kaybolmadan yeni durumlara taşınsın. task_comments: task_id, author_id, body.

Yönetim'de "Çalışma" bölümü, beş görünüm:
1) Pano: packages/ui KanbanBoard; sütunlar durum, şeritler kişi ya da ekip; ekip, sprint, kişi, etiket ve "gecikenler" filtresi. Kart sürüklenince durum kaydedilir.
2) Liste: sıralama ve toplu düzenleme (durum, kişi, tarih).
3) Zaman çizelgesi: Görev 3.9'daki bileşen; görevler start_on ile due_at arası çubuk, sprint kapıları dikey işaret, bugün çizgisi. Bağımlılık okları yok.
4) İş yükü: kişi × hafta ızgarası; hücre = o haftaya düşen açık görevlerin estimate_hours toplamı / planned_weekly_hours. %80-100 turuncu, %100 üstü kırmızı; tıklayınca görevler açılır. Tahmini olmayan görev sayısı ayrıca gösterilir.
5) Benim işlerim: contributor girişte yalnızca bunu ve kendi ekibinin panosunu görür.

Görev done olunca completed_at yazılır; due_at'ten sonra biten görev geç teslim sayılır (5B.5 kullanır). contributor yalnızca kendi ekibinin görevlerini okur; yalnızca kendine atanmış görevin durumunu değiştirir ve yorum yazar. Görev oluşturma ve atama pm ve admin'dedir. Kişiye görev atanınca ve due_at'ten 1 gün önce Görev 5.5 ile e-posta; günlük kota kuralı geçerli. Tarihler DD/MM/YYYY.
```

Kabul kriterleri: contributor başka ekibin görevini göremiyor ve kendine atanmamış görevin durumunu değiştiremiyor; iş yükü hücresi elle hesaplanan toplamla aynı; 5.3'ten gelen görev sayısı migration sonrası değişmiyor.

**Görev 5B.3: Projelendirme sprinti ve 15 iş günlük takvim**

```text
Migration, RLS ve pgTAP ile ekle. sprints: library_idea_id, team_id, cohort_id, start_on, status (planned, active, completed, stopped), outcome (projelendirildi, bekletildi, durduruldu), reopen_condition, reopen_check_on, decided_on. holidays: date, name; admin resmi tatilleri girer. İş günü Pazartesi-Cuma, holidays atlanır; iş günü hesabı tek bir SQL fonksiyonunda olsun. library_ideas'a hold_status (none, bekletildi, durduruldu) ekle; library_stage'e yeni değer ekleme.

Sprint başlatılınca docs/projelendirme-playbook.md'deki 15 iş günlük takvim görevlere dönüşür: her satır bir görev, sahibi o işin rolündeki ekip üyesi, due_at iş günüyle hesaplanır. Kapı 1 (gün 5), Kapı 2 (gün 10) ve Kapı 3 (gün 15) tarihleri hesaplanır, zaman çizelgesinde işaretlenir. Fikir Araştırılıyor aşamasına geçer. Aşama geçişleri: Kapı 1 durdur kararı sprinti bitirir ve hold_status = durduruldu; Kapı 2 geçince Gereksinimler netleşti; gün 11'de Ekip aranıyor önerilir, sitede yayın (publish) yine admin onayıyla; Kapı 3 kararı outcome ve hold_status'u yazar, Projelendirildi aşaması yalnızca 5B.4'teki karar ve 4B.11 kontrol listesi tamamsa açılır.

Kurallar: bir fikirde aynı anda tek aktif sprint; sprint uzatılamaz, gün 15 geçince sprint "Kapı 3 gecikti" rozeti alır ve Kapı 3 kaydı girilene kadar Bugün ekranında kırmızı görünür. Bekletildi kararında reopen_condition zorunlu, reopen_check_on = karar tarihi + 6 ay; o gün Görev 5.5 ile admin'e "yeniden açma koşulu oluştu mu?" e-postası ve görev.

Fikir sayfasına (4B.11) "Sprint" sekmesi: gün sayacı (Gün 7/15), sıradaki kapı ve tarihi, ekip ve rolleri, takvim, günlük 15 dakikalık toplantı notları (standups: sprint_id, held_on, note; ekip üyeleri yazar). Ekipler ekranında ekip kartı aktif sprintin gün sayacını gösterir.
```

Kabul kriterleri: iş günü hesabı hafta sonunu ve holidays kayıtlarını atlıyor; aynı fikre ikinci aktif sprint reddediliyor; Kapı 2 kaydı olmadan Gereksinimler netleşti ve sonraki aşamalara geçiş reddediliyor; Bekletildi kararı reopen\_condition olmadan kaydedilemiyor.

**Görev 5B.4: Proje dosyası, karar kapıları ve puan kartı**

```text
Migration, RLS ve pgTAP ile ekle. dossier_templates: key, title, description, owner_role, due_day, body_markdown; seed olarak Playbook'taki 9 belge: Fikir kartı (pm, gün 0), Problem ve müşteri notu (analyst_customer, 9), Pazar ve rakip tablosu (analyst_market, 9), Teknik fizibilite notu (analyst_technical, 9), Eskişehir uyarlaması (analyst_eskisehir_finance, 10), İş modeli ve bütçe (analyst_eskisehir_finance, 10), Destek ve finansman eşlemesi (analyst_eskisehir_finance, 13), Pilot kapsamı ve 90 günlük plan (analyst_technical + pm, 13), Kurucu ekip profili (pm, 13). Şablon gövdeleri Playbook'taki "İçerik" sütunundan başlık iskeleti olarak yazılır; metin uydurma. dossier_items: sprint_id, template_key, document_id (5.3 documents), owner_contributor_id, due_on, status (bos, taslak, tamam), submitted_at. Sprint başlayınca 9 kayıt açılır; belge Markdown editörde şablondan yazılır ya da documents kovasına yüklenir.

sprint_interviews: sprint_id, contributor_id, held_on, interviewee_role, person_id ve organization_id (isteğe bağlı), note_document_id. idea_opportunity_links: library_idea_id, opportunity_id, note; Destek ve finansman eşlemesi belgesinde fırsat ve destek listesinden (5.4, 5.7) seçim buraya yazılır.

Kapılar: gate_reviews: sprint_id, gate (1, 2, 3), held_on, decision, rationale, decider_ids. Karar verenler en az iki kişidir ve en az biri ekip dışındandır; o sprintin pm'i karar veren olamaz (veritabanı kısıtı). Kapı 1: devam ya da durdur. Kapı 2 "geçti" yalnızca en az 3 sprint_interviews, fikrin gereksinimlerinde en az bir Eskişehir ortak kurumu ve İş modeli ve bütçe belgesi taslak ya da tamam ise kaydedilir. Kapı 3: sprint başına tek ortak puan kartı, scorecards: problem_severity, market_willingness, eskisehir_advantage, technical_feasibility, founder_availability, capital_to_revenue; her biri 1-5 ve her kriterde gerekçe zorunlu. Toplam otomatik. Karar önerisi: toplam 22 ve üstü ve hiçbir kriter 1 değil → Projelendirildi; 15-21 → Bekletildi; 15'in altı ya da problem_severity = 1 → Durduruldu. Karar verenler öneriden farklı karar verirse gerekçe zorunlu. Ekranda her kriterin 1 puan ve 5 puan tanımı ipucu olarak docs/projelendirme-playbook.md'den gelir. Projelendirildi kararında 4B.11 kontrol listesi tamamsa tek tıkla projects kaydı açılır; değilse eksikler listelenir. Durduruldu fikrin dosyası silinmez, kütüphanede gerekçesiyle kalır.

Fikir sayfasının Sprint sekmesine "Proje dosyası" listesi (9 belge, sahibi, son gün, durum, gecikme rozeti) ve "Kapılar" bölümü ekle. Karar sunumu ayrı belge olarak yüklenebilir.
```

Kabul kriterleri: pm kendi sprintine karar veren olarak eklenemiyor; puan kartı önerisi 22, 21, 15 ve 14 sınırlarında doğru; Kapı 2 şartları eksikken "geçti" kaydı reddediliyor; Durduruldu fikrin belgeleri yerinde kalıyor.

**Görev 5B.5: Kurucu gözlem kaydı ve akran değerlendirmesi**

```text
Migration, RLS ve pgTAP ile ekle. observations: context_type (sprint, eir), context_id, gate (1, 2, 3 ya da boş), observer_id, subject_contributor_id, learning_speed, decision_under_uncertainty, commercial_sense (her biri 1-5) ve her puan için zorunlu somut örnek metni, work_tags. peer_reviews: sprint_id, reviewer_contributor_id, subject_contributor_id, team_contribution (1-5) ve örnek metni, would_cofound (evet, hayır), reason (bir cümle, zorunlu).

Kapı kaydı girilince sprintin pm'ine ekipteki her analist için gözlem formu görevi açılır, son günü kapıdan 2 iş günü sonra. Sprint bitince her analiste ekip arkadaşları için akran formu görevi açılır. Otomatik ölçüler formda sorulmaz, hesaplanır: on_time_rate (kişinin dossier_items ve görevlerinde son günden önce tamamlanma oranı), interview_count (sprint_interviews sayısı).

Gizlilik: observations ve peer_reviews'u yalnızca admin (ileride team) okur. contributor yalnızca kendi yazdığı peer_review'u gönderene kadar düzenler; gönderdikten sonra onu da okuyamaz. Kişi sayfasında yalnızca admin'in gördüğü "Gözlem özeti": sprint sayısı, farklı pm sayısı, kriter ortalamaları ve sprintlere göre seyri, on_time_rate, interview_count, etiket dağılımı, "şirket kurar mısın" evet oranı, örnek metinler. Dönem sonunda admin "Özetleri aç" deyince her contributor kendi özetini görür: yalnızca ortalamalar ve pm örnek metinleri; akran gerekçeleri ve kimlikler görünmez.

Kurucu adaylığı kuralı: en az 3 sprintte ve 2 farklı pm'den gözlem kaydı olmayan kişi için "Kurucu adayı olarak işaretle" ve "EIR'e öner" reddedilir; düğme pasif, nedeni yazılı; bunu veritabanında da engelle. kind = eir ve source = davet olan dış adaylar bu kurala tabi değildir (5B.6). contributors.kvkk_consent_at boşsa kişi için gözlem kaydı açılmaz. Saklama süresi ayarı settings tablosunda boş durur ve otomatik silme kapalıdır; süre hukukçuyla belirlenecek. Algoritma, eşleştirme motoru ve psikometrik test yok.
```

Kabul kriterleri: contributor observations satırlarını ve başkasının peer\_reviews satırlarını hiçbir uçtan okuyamıyor (pgTAP); örnek metni boş gözlem kaydedilemiyor; 3 sprint ve 2 pm şartı sağlanmadan kurucu adayı işareti veritabanında reddediliyor; açılan özet akran kimliği içermiyor.

**Görev 5B.6: EIR programı**

```text
Migration, RLS ve pgTAP ile ekle. EIR, Stüdyo'nun bir fikre kurucu olarak yerleştirdiği girişimcidir; programda kütüphanedeki bir fikirle eşleşir, kilometre taşlarıyla ilerler ve başarılı olursa şirketin kurucusu olur.

eir_cycles (EIR dönemi): name, starts_on, ends_on, seats, status (planning, selecting, active, closed), rubric (jsonb). Varsayılan rubrik, admin düzenler: gözlem özeti (gönüllü rotasyonundan gelen aday için zorunlu), daha önce ürün ya da şirket kurma veya yürütme deneyimi, kütüphanedeki bir fikirle alan uyumu, ayırabileceği zaman, referans görüşmesi; her kriter 1-5 ve not.

eir_candidates: contributor_id (kind = eir), cycle_id, source (gonullu_rotasyonu, kurucu_basvurusu, davet), stage (aday, on_gorusme, degerlendirme, secildi, reddedildi, cekildi), scores, decision_note. Seçim ekranı: aşamalara göre pano; aday sayfasında başvuru, CV (süreli imzalı bağlantı), portföy, gözlem özeti (5B.5), rubrik puanları ve karar. Gönüllü rotasyonundan gelen aday 5B.5'teki 3 sprint ve 2 pm şartını sağlamadan secildi olamaz.

eir_matches: candidate_id, library_idea_id ya da project_id, status (onerildi, tanisma, deneme, eslesti, sonlandi), rationale. Yalnızca secildi aşamasındaki aday eşleştirilir; bir EIR'in aynı anda tek eslesti, en fazla 2 deneme kaydı olur. Eşleştirme ekranı: solda seçilmiş EIR'ler (etiketler, beceriler, ilgi duyduğu sektörler), sağda Ekip aranıyor ve Projelendirildi aşamasındaki fikirler (Kurucu ekip profili belgesi); otomatik puan ya da öneri yok, karar admin'de.

eir_milestones: match_id, template_key, title, due_on, done_criteria, done_at, evidence_url. Varsayılan şablon, admin düzenler: hedeflerin yazılması, müşteri doğrulaması, pilot ya da MVP, kurucu ekibin tamamlanması, şirket kuruluşu ve hissedarlık sözleşmesi, ilk gelir ya da destek başvurusu. eir_reviews: match_id, period (aylık), reviewer_id, kilometre taşı ilerlemesi, riskler, sonraki ayın hedefi; her değerlendirme 5B.5 formuyla context_type = eir olan bir observations kaydı da açar. Bitiş kararı: kurucu_oldu, uzatildi, ayrildi; gerekçe zorunlu. kurucu_oldu kararı projects ve organizations kaydı açar, bitmemiş kilometre taşlarını Görev 6.3'teki girişim kilometre taşlarına aktarır.

EIR'in görevleri 5B.2 panosunda durur. EIR kendi eşleşmesini, kilometre taşlarını ve görevlerini görür; eir_candidates puanlarını, eir_reviews ve observations satırlarını göremez. Hisse, hak ediş ve ücret alanı yok; sözleşme documents'a belge olarak bağlanır, metni hukukçudadır. Hiçbir EIR verisi Topluluk'a gitmez; EIR şirket kurunca girişim Görev 6.2 ve 6.8 akışıyla girişim paneline girer.
```

Kabul kriterleri: secildi olmayan adayla eşleşme açılamıyor; aynı EIR'e ikinci eslesti kaydı reddediliyor; kurucu\_oldu kararı projects kaydını ve kilometre taşlarını oluşturuyor; EIR oturumu eir\_reviews ve observations okuyamıyor.

**Görev 5B.7: Program özeti ve yedek**

```text
Yönetim'de "Projelendirme" özet ekranı: aktif dönem; ekipler ve doluluk; aktif sprintler (gün sayacı, sıradaki kapı, gecikmiş belge sayısı); son 12 ayın kapı sonuçları dağılımı (Projelendirildi, Bekletildi, Durduruldu); iş yükü %100'ü aşan kişiler; EIR'ler ve kilometre taşı ilerlemesi; yeniden açma kontrolü yaklaşan bekletilmiş fikirler. Veriler tek RPC ile gelsin; grafiklerde tablo alternatifi olsun. Bugün ekranına (3.8) "Projelendirme" kartı ekle: bu hafta olan kapılar ve geciken belgeler. Görev 3.6 CSV yedeğine bu aşamanın tüm tablolarını ekle; observations ve peer_reviews yedeği yalnızca admin ve aal2 ile indirilir.
```

Kabul kriterleri: özet ekranı tek istekle açılıyor; özet sayıları tablolardan elle sayılanla aynı; contributor özet ekranını göremiyor.

**Aşama 5B önkoşulları ve kapısı:** yonetim deposunda docs/projelendirme-playbook.md (Ana Döküman Playbook sekmesinin dışa aktarımı) ve docs/destek-programlari.xlsx bulunur. Gönüllü sözleşmesi ve KVKK metni gelmeden contributor daveti kapalı kalır; ekranlar admin hesabıyla kurulup denenir. Önerilen sıra: 5.7, 5B.1, 5B.2, 5B.3, 5B.4, 5B.5, 5B.6, 5B.7. Kapı: bilet platformu pilot sprinti (kütüphane no 145) çekirdek ekiple sistemde baştan sona yürütülür; Playbook'taki takvim ve eşikler bu sprintin sonucuna göre düzeltilir.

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

KARAR (Çağan, 12/07/2026): bağımsız girişim başvurusu ayrı bir tür olur; application\_type enum'una independent\_startup eklenir. Formun alanları, başvuru koşulları ve değerlendirme süreci Çağan'ın yapılacaklar listesinde.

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

### Yayın öncesi son kontroller (geliştirme son aşamaya gelince, iki depo)

Karar (10/12/2026): aşağıdakiler 10/12/2026 incelemesinde denenmedi; son aşamada tekrar test edilecek.

- [ ] Siteyi tarayıcıda görsel olarak, telefonda, koyu modda ve büyük yazıyla dene.
- [ ] Canlıda formları gönderip dene (başvuru, harita kaydı, üyelik; açıldıysa fikir ve kurucu formları).
- [ ] Production'da yönetim paneline giriş yapıp ekranları dene.
- [ ] İki depoda testleri ve Lighthouse'u yeniden çalıştır.
- [ ] Google Search Console'a siteyi ve site haritasını (`/sitemap.xml`) ekle (Çağan; alan adı alındıktan sonra).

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
- **Aşama 5B:** gönüllü sözleşmesi, gizlilik, fikri mülkiyet ve KVKK metinleri ile gözlem kaydı saklama süresi hukukçudan; EIR sözleşmesi ve hak ediş esasları; EIR için halka açık çağrı sayfası açılıp açılmayacağı.
- **Bilet sistemi, sonra kurulacak (Çağan 12/12/2026):** etkinlik detay kartındaki "Bilet al" (yarışmada "Başvur") düğmesi şimdilik yer tutucudur, tıklanınca "yakında" notu gösterir. Kontenjan ve dolu yer sayısını admin Yönetim'deki etkinlik formuna girer; dolu yer boşsa katılımcı listesindeki kişi sayısı kullanılır. Bilet sistemi kurulunca düğme ona bağlanır ve dolu yer sayısı oradan gelir. Seçenekler: ücretsiz etkinliklerde kendi kayıt sistemimiz (kontenjan sayacı için en uygunu), ücretli etkinliklerde iyzico.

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
