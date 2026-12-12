# Grid, boşluk ve geometri

4 px temel birim, 8 px ana modül. Organik iz, sistematik kompozisyon içinde kullanılır.

## Boşluk

`space-4` 4 · `space-8` 8 · `space-12` 12 · `space-16` 16 · `space-20` 20 · `space-24` 24 · `space-32` 32 · `space-40` 40 · `space-48` 48 · `space-64` 64 · `space-80` 80 · `space-96` 96 · `space-128` 128 px.

4–12 px yakın ilişkili öğeler; 16–24 px bileşen içi; 32–48 px gruplar; 64–128 px bölüm ayrımları.

## Responsive grid

| Ölçü | Mobil | Tablet | Masaüstü |
|---|---|---|---|
| Kırılım | 0–767 px | 768–1023 px (`bp-tablet`) | 1024 px üstü (`bp-desktop`) |
| Sütun | 4 | 8 | 12 |
| Margin | 24 px | 40 px | 64 px |
| Gutter | 16 px | 24 px | 24 px |
| Bölüm boşluğu | 64 px | 80 px | 96–128 px |
| Maksimum içerik | Akışkan | Akışkan | 1440 px (`content-max`) |

Asimetrik düzen, güçlü sol hizalama ve kontrollü kadraj dışına taşan grafikler tercih edilir. Porsuk bantları margin'i aşarak ekran kenarına kadar uzanır.

## Köşe

| Token | Değer | Kullanım |
|---|---|---|
| `radius-none` | 0 | Editoryal alan, afiş, görsel |
| `radius-xs` | 2 px | Küçük etiket, badge |
| `radius-sm` | 4 px | Buton, input |
| `radius-md` | 8 px | Kart, popover |
| `radius-lg` | 12 px | Modal, panel |
| `radius-full` | 9999 px | Avatar, durum noktası, yuvarlak profil düğmesi |

El izi organik; arayüz geometrisi sade ve işlevsel. Kapsül buton, gradient ve glow yok. Cam efekti yalnız aşağıdaki "Cam yüzey" kurallarıyla: berrak liquid glass, ışık yalnız 1 px kenar çizgisi.

## Gölge

| Token | Açık tema | Kullanım |
|---|---|---|
| `shadow-none` | none | Varsayılan |
| `shadow-sm` | 0 1px 3px rgba(15,38,41,.08) | Hover kart |
| `shadow-md` | 0 4px 12px rgba(15,38,41,.10) | Popover, menü, toast |
| `shadow-lg` | 0 12px 32px rgba(15,38,41,.14) | Modal |

Gölge yerine önce ince kenarlık ve negatif alan. Fiziksel fotoğrafta doğal gölge serbest.

Fotoğraflar çerçevesiz ve köşesizdir; sayfa başı görselleri ekran kenarından kenarına uzanır.

## Cam yüzey

Liquid glass (Çağan 11/12/2026, iOS kontrol merkezi referansı): berrak, ışıklı kenarlı cam. Arkasındaki görüntü renkleriyle camın içinden görünür; ayrıntısı yumuşakça bulanıklaşır. İnce açık kenar ve üst kenarda ışık çizgisi camı belli eder. Önceki füme ve mat buzlu cam denemeleri bu kuralla değişti.

Nerede (Çağan 12/12/2026: "ana sayfadaki sistemi bütün siteye yay"): footer (görselin alt kısmıyla örtüşen, neredeyse tam genişlikte panel); üstte yüzen logo balonu, gezinme anahtarı, yuvarlak profil düğmesi; harita kontrolleri; fotoğraf üstündeki açıklama ve görsel sahibi yazıları; tam ekran fotoğrafın üstündeki karşılama ve slogan panelleri; Topluluk sitesindeki bütün düğmeler, kartlar, kutular, boş durumlar ve bölüm sekmeleri. Uzun metin gövdesi (yazı içeriği) cam olmaz. Üst bar şeritsizdir; içerik camın altından geçer.

Ortak parçalar (apps/site/src/styles.css):

- `glass glass-btn`: düğme ve düğme gibi bağlantı, `radius-md`, en az 48 px; `glass-btn--lg` 56 px. React'te `<Button variant="glass">`.
- `glass glass-card`: kart, kutu, boş durum, `radius-lg`.
- `glass glass-bubble`: kısa etiket ya da başlık balonu (örnek: #nasil sahnesindeki "Nasıl girişim kuruyoruz"). Monospace büyük harf etiket kullanılmaz.
- `ExpandCard` (components/ExpandCard.astro, 12/12/2026): listedeki kart tıklanınca bulunduğu yerden ekranın ortasında büyüyen koyu cam panel (footer teması). Üstte fotoğraf ve sağ üst köşesinde kapat düğmesi, altında gövde, alt solda küçük balon (`glass-bubble--sm`, örnek: kontenjan "72/110"), alt sağda ana düğme. Etkinlik ayrıntısı ve iz duvarı kullanır; adres çubuğu kartın kendi sayfasına geçer, geri tuşu kapatır.
- `glass-switch glass-switch--local`: sayfa içi iki ya da daha çok sekme, üst bardaki anahtarın aynısı.
- Ton zemine göre kendiliğinden seçilir: beyaz sayfada açık; yeşil tema, fotoğraf (`data-glass-dark`) ve koyu bölüm (`bg-surface-inverse`) üstünde koyu. `glass--dark` koyuyu zorlar.
- Cam içinde cam olmaz: kart ya da panelin içindeki düğme ikinci kez bulanıklaşmaz, seçili parça dolgusunu alır (kutu içinde kutu görünmesin).

| Özellik | Açık ton (beyaz sayfalar) | Koyu ton (fotoğraf ve yeşil sayfalar) |
|---|---|---|
| Dolgu | `neutral-0` %30 | `neutral-0` %14 |
| Arka plan filtresi | `blur(14px) saturate(180%) brightness(115%)` | `blur(14px) saturate(180%) brightness(70%)` |
| Kenar | 1 px `neutral-0` %60, dışta `ink` %8 ince çizgi | 1 px `neutral-0` %38 |
| Işık | Üst kenarda 1 px iç ışık çizgisi `neutral-0` %75, altta %20; hafif yumuşak gölge | Üst kenarda 1 px iç ışık çizgisi `neutral-0` %55 |
| Metin | `ink`, ikincil `neutral-800` | Beyaz, ikincil beyaz %85 |
| Seçili parça | `porsuk-100` %85 | Beyaz %30 |

- Koyu ton: footer paneli, karşılama paneli, Girişimler açılış camı (`glass--dark`); üst bar fotoğraf, footer ya da koyu bölüm altındayken ve yeşil (`theme-porsuk`) sayfalarda. Üst bar tonu kaydırmayla kendiliğinden değişir (`data-glass-dark` bölgeleri).
- Okunurluk: koyu tonda beyaz yazı, açık tonda koyu yazı 4.5:1 üstünde kalır. Çok açık bir fotoğrafın üstüne koyu tonlu yazı paneli konmaz; görsel seçilirken panelin altına gelen bölge orta ya da koyu tonlu olmalı.
- Köşe: footer paneli ve balonlar `radius-lg`, seçili parça `radius-md`, tek ikonlu düğme `radius-full`. Footer 12 px kenar boşluklu.
- Gradient, glow ve kapsül buton yok; ışık yalnız 1 px kenar çizgisi.
- `backdrop-filter` desteklenmiyorsa ya da ziyaretçi `prefers-reduced-transparency: reduce` istiyorsa dolgu opaktır (açık tonda beyaz, koyu tonda `porsuk-800`).
- `prefers-reduced-motion` altında anahtar kaymaz, sayfa hemen açılır.

## Katman sırası

`z-header` 100 · `z-popover` 200 · `z-modal` 300 · `z-toast` 400.
