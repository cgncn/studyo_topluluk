# Renk

v2.0 paleti: **Porsuk + derin su + beyaz + vermilyon iz**. Seçim tarihi 12/06/2026.

| Renk | HEX | RGB | Görev |
|---|---|---|---|
| Porsuk | #0E6466 | 14, 100, 102 | Ana marka, aksiyon, vurgu (`brand`) |
| Derin su | #0F2629 | 15, 38, 41 | Metin ve ters zemin (`ink`, `surface-inverse`) |
| Beyaz | #FFFFFF | 255, 255, 255 | Zemin (`surface`) |
| Porsuk sisi | #E3EBEB | 227, 235, 235 | Yumuşak bant, afiş zemini (`surface-tint`) |
| Vermilyon iz | #E4472B | 228, 71, 43 | Yalnız el izi ve odak (`mark`, `focus-ring`) |

## Neden bu palet

- v1 paleti krem kâğıt + turuncuya kayan vermilyon + kömür idi; bu üçlü başka teknoloji markalarıyla fazla benzeşiyordu.
- Porsuk Eskişehir'in nehrine bağlanır; serin ve sakin bir zemin, vermilyon izi daha da öne çıkarır.
- Vermilyon kalır ama yalnız iz olarak: The First Mark'ın sıcak, insani tek noktası.
- 12/06/2026 benzerlik taramasında koyu petrol yeşili + vermilyon ikilisini birlikte kullanan tanınmış bir teknoloji ya da girişim markası bulunmadı. En yakın örnekler daha açık ve canlı bir yeşil kullanan Vinted ile tek başına koyu yeşil kullanan Starbucks ve Mintos. Tarama, markaların resmi sayfalarında yayımlanan renk kodlarıyla sınırlı.

## Rol kuralları

- `brand`: birincil buton, bağlantı, aktif sekme ve menü çizgisi, Kuruluş aşaması, grafikte vurgulanan seri, kampanya bantları.
- `mark`: el izi, `focus-ring`, sayfada tek grafik vurgu. Metin, buton, grafik serisi ya da durum rengi değildir.
- `ink` / `ink-muted`: metin. `line` / `line-strong`: kenarlık.
- Durum renkleri (`success`, `warning`, `error`, `info`) yalnız durum için; her zaman ikon ve kelimeyle.
- `error` (#B42318) ile `mark` (#E4472B) karışmasın diye hata her zaman ikon + metin taşır ve `error-bg` zemininde durur.

## Kategori renkleri

Yönetim panelinde etkinlik türü gibi kategorileri ayırmak için küçük işaretler (satır başındaki daire, takvim şeridinin sol kenarı) kullanılır. İşaret tek başına bilgi taşımaz; yanında her zaman türün adı yazar. Metin, buton ve zemin rengi olarak kullanılmaz.

| Token | Açık tema | Koyu tema | Kullanım |
| --- | --- | --- | --- |
| `cat-red` | #EF7B7B | #EF7B7B | Açık kırmızı |
| `cat-yellow` | #F2C12E | #F2C12E | Sarı; açık zeminde `line` kenarlıkla |
| `cat-blue` | #355D7A | #8EB8D8 | Mavi |
| `cat-green` | #4F8A10 | #8FD65A | Yaprak yeşili; `brand` (Porsuk) ile karışmasın |

Etkinlik türlerinde `brand` ve `mark` de kategori işareti olarak kullanılır. Yıllık zirve `mark` (iz turuncusu) ile gösterilir; bu, `mark` kuralına kullanıcı kararıyla (12/10/2026) eklenen istisnadır.

Girişim haritasında girişimler `mark` ile işaretlenir (Çağan, 11/12/2026): sayfadaki tek grafik vurgu odur. Harita zemini `porsuk-800`, işaret beyaz halkalı; vermilyon `brand` zemine doğrudan konmaz.

## Ölçekler

Porsuk: 50 #E3EBEB · 100 #C3D6D6 · 200 #93B9B9 · 300 #649C9D · 400 #387F80 · 500 #0E6466 · 600 #035556 · 700 #004445 · 800 #043233 · 900 #072021

Nötr (derin su tonlu): 0 #FFFFFF · 50 #EDFAFB · 100 #E4F1F3 · 200 #D4E1E3 · 300 #BDCACC · 400 #98A4A6 · 500 #778384 · 600 #5D696A · 700 #454F51 · 800 #2D3839 · 900 #0F2629

Ölçekler OKLCH uzayında üretildi. Arayüzde ham ölçek değil semantik token kullan.

## Koyu tema

Koyu temada zemin `#0B1D1F`, metin `#EAF2F2`, `brand` `#7FB5B5` ve üstündeki metin `on-brand` `#0B1D1F` olur. Vermilyon iz değişmez (`#0B1D1F` üstünde 4.33:1).

## Kontrast kontrolü (WCAG 2.2 AA)

| Ön / arka plan | Açık tema | Koyu tema | Eşik |
|---|---|---|---|
| `ink` / `surface` | 15.79:1 | 15.28:1 | 4.5:1 |
| `ink-muted` / `surface` | 5.68:1 | 8.06:1 | 4.5:1 |
| `ink-muted` / `surface-tint` | 4.70:1 | 5.67:1 | 4.5:1 |
| `brand` / `surface` | 6.92:1 | 7.59:1 | 4.5:1 |
| `on-brand` / `brand` | 6.92:1 | 7.59:1 | 4.5:1 |
| `on-brand` / `brand-hover` | 8.61:1 | 10.24:1 | 4.5:1 |
| `line-strong` / `surface` | 3.91:1 | 4.69:1 | 3:1 |
| `focus-ring` / `surface` | 4.01:1 | 4.33:1 | 3:1 |
| `focus-ring` / `surface-tint` | 3.31:1 | 3.04:1 | 3:1 |
| `mark` / `surface-inverse` | 3.94:1 | — | 3:1 |
| `mark` / `brand` | 1.73:1 | — | Kullanılmaz |
| `success` / `success-bg` | 6.17:1 | 7.37:1 | 4.5:1 |
| `warning` / `warning-bg` | 5.07:1 | 7.53:1 | 4.5:1 |
| `error` / `error-bg` | 5.58:1 | 7.03:1 | 4.5:1 |
| `info` / `info-bg` | 6.04:1 | 7.17:1 | 4.5:1 |

Oranlar WCAG göreli parlaklık formülüyle HEX değerlerinden hesaplandı. Referans: [WCAG 2.2 1.4.3 Contrast (Minimum)](https://www.w3.org/WAI/WCAG22/Understanding/contrast-minimum.html), [1.4.11 Non-text Contrast](https://www.w3.org/WAI/WCAG22/Understanding/non-text-contrast.html).

## Baskı

HEX tek başına baskı rengi garantisi değildir. Porsuk ve vermilyon için Pantone/CMYK eşleşmesi ve boyalı metal tonu fiziksel proof ile belirlenir. Letterpress ve tek renk baskıda el izi vermilyon, metin derin su.
