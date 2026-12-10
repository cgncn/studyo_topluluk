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

El izi organik; arayüz geometrisi sade ve işlevsel. Kapsül buton, gradient ve glow yok. Cam efekti (liquid glass) aşağıdaki "Cam yüzey" kurallarıyla kullanılabilir.

## Gölge

| Token | Açık tema | Kullanım |
|---|---|---|
| `shadow-none` | none | Varsayılan |
| `shadow-sm` | 0 1px 3px rgba(15,38,41,.08) | Hover kart, cam yüzey |
| `shadow-md` | 0 4px 12px rgba(15,38,41,.10) | Popover, menü, toast |
| `shadow-lg` | 0 12px 32px rgba(15,38,41,.14) | Modal |

Gölge yerine önce ince kenarlık ve negatif alan. Fiziksel fotoğrafta doğal gölge serbest.

Fotoğraflar çerçevesiz ve köşesizdir; sayfa başı görselleri ekran kenarından kenarına uzanır.

## Cam yüzey

Liquid glass, sayfanın üstünde yüzen öğeler içindir: logo balonu, gezinme anahtarı, yuvarlak profil düğmesi, harita kontrolleri; fotoğraf ve harita üstündeki açıklama, lejant ve görsel sahibi yazıları; tam ekran fotoğrafın üstündeki tek karşılama paneli. Kartlar ve uzun metin blokları cam olmaz. Üst bar şeritsizdir ve sayfanın üstünde yüzer; içerik camın altından geçer.

| Özellik | Değer |
|---|---|
| Dolgu | Beyaz (`neutral-0`) %72 opak; sayfa teması ne olursa olsun cam açık renktir |
| Bulanıklık | `backdrop-filter: blur(16px) saturate(180%)` |
| Kenar | 1 px, beyaz %55 |
| Gölge | `shadow-sm` |
| Köşe | Balon ve anahtar `radius-lg`, anahtarın seçili parçası `radius-md`, tek ikonlu düğme `radius-full` |
| Seçili parça | `porsuk-50` dolgu ve yarı kalın yazı; anahtar telefon anahtarı gibi kayar (320 ms, yumuşak iniş, hafif esneme), sayfa parça yerine oturunca açılır |
| Metin | Her zaman derin su (`neutral-900`); %72 dolguda saf siyah zemin üstünde bile 7.9:1 |
| Açıklama yazısı | 12/16 px, 4×10 px iç boşluk, `radius-sm` |

- Cam düz dolgu ve bulanıklıktır: gradient, glow ve parıltı yansıması yok.
- Kapsül yok: anahtar ve balonlar 12 px köşeli; tam daire yalnız tek ikonlu düğmede.
- `backdrop-filter` desteklenmiyorsa ya da ziyaretçi `prefers-reduced-transparency: reduce` istiyorsa dolgu opak beyaz olur.
- `prefers-reduced-motion` altında anahtar kaymaz, sayfa hemen açılır. Sayfa geçişi tarayıcının kendi view transition'ı: anahtar kaydıktan sonra sayfa kısa bir solmayla (`motion-fast`) değişir, cam parçalar yerinde kalır.
- Porsuk temalı sayfada (Girişimler, sayfanın tamamı marka yeşili) ve koyu temada cam yine açık renktir; metin derin su kalır.

## Katman sırası

`z-header` 100 · `z-popover` 200 · `z-modal` 300 · `z-toast` 400.
