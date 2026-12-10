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

El izi organik; arayüz geometrisi sade ve işlevsel. Kapsül buton, gradient ve glow yok. Cam efekti yalnız aşağıdaki "Cam yüzey" kurallarıyla: açık buzlu cam, liquid glass mercek ve parıltısı yok.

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

Açık buzlu cam (frosted glass, Çağan 10/12/2026): düz, açık renkli, arkasını renkleriyle gösteren bir panel. Önceki füme (koyu) cam siteyi fazla karartınca açık temaya dönüldü; yalnız buzlu dokusu korunur. Arkasındaki görüntü devam eder ve renkleriyle içeri yansır (liquid glass hissi, Çağan 10/12/2026 gece), ayrıntısı erir; renkler canlı, yumuşak alanlara döner, arkadaki büyük yazı seçilir ama okunmaz. Paneldeki yazı ve bağlantılar keskin ve koyudur (`ink`). Liquid glass'a özgü mercek kırılması, parlak kontur, kabarık kenar, hareketli yansıma ve gölge yok.

Nerede: footer (görselin alt kısmıyla örtüşen, neredeyse tam genişlikte panel); üstte yüzen logo balonu, gezinme anahtarı, yuvarlak profil düğmesi; harita kontrolleri; fotoğraf ve harita üstündeki açıklama, lejant ve görsel sahibi yazıları; tam ekran fotoğrafın üstündeki karşılama ve slogan panelleri. Kartlar ve uzun metin blokları cam olmaz. Üst bar şeritsizdir; içerik camın altından geçer.

| Özellik | Değer |
|---|---|
| Dolgu | `neutral-0` (beyaz). Footer paneli %45, fotoğraf üstündeki yazılı paneller %50, küçük parçalar (üst bar, açıklama yazıları, harita kontrolleri) %52 |
| Bulanıklık | `backdrop-filter: blur(12px) saturate(180%) brightness(108%)`; arkadaki renk canlanır ve hafif aydınlanır, yazıya dokunmaz |
| Kenar ve gölge | 1 px ince çizgi (`ink` %10) ki beyaz sayfada da seçilsin; gölge ve parıltı yok |
| Köşe | Footer paneli yuvarlak (`radius-lg`), 12 px kenar boşluğuyla neredeyse tam genişlik. Balon ve anahtar `radius-lg`, seçili parça `radius-md`, tek ikonlu düğme `radius-full` |
| Metin | `ink` (`neutral-900`), ikincil yazı `neutral-800`. En koyu sayfa yeşili (`porsuk-900`) üstünde bile koyu yazı 4.5:1 üstü; logo el izi vermilyon. Birincil düğme marka rengi (`porsuk-500`), yazısı beyaz |
| Seçili parça | Açık marka dolgu (`porsuk-100`), koyu yazı, kalın; anahtar telefon anahtarı gibi kayar (320 ms, yumuşak iniş, hafif esneme), sayfa parça yerine oturunca açılır |
| Açıklama yazısı | 12/16 px, 4×10 px iç boşluk, `radius-sm` |

- Footer'ın arkasında kendi manzara görseli (`footer-manzara`) panelin arkasına kadar uzanır; üst bandı net görünür. Görsel yokken ArtSlot yer tutucusu görünür.
- Son ayar gerçek görsel üzerinde yapılır: renk değişimi fark edilmeli, ayrıntı erimeli, en küçük bağlantı ilk bakışta okunmalı. Koyu ya da çok hareketli bir görselde dolgu artırılır, azaltılmaz.
- Gradient, glow, parıltı ve kapsül yok; tam daire yalnız tek ikonlu düğmede.
- `backdrop-filter` desteklenmiyorsa ya da ziyaretçi `prefers-reduced-transparency: reduce` istiyorsa dolgu opak beyaz olur.
- `prefers-reduced-motion` altında anahtar kaymaz, sayfa hemen açılır. Sayfa geçişi tarayıcının kendi view transition'ı (`motion-fast`), cam parçalar yerinde kalır.
- Sayfa teması ne olursa olsun cam açık, yazısı koyudur.

## Katman sırası

`z-header` 100 · `z-popover` 200 · `z-modal` 300 · `z-toast` 400.
