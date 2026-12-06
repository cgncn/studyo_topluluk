# Tipografi

Gotham yerine açık lisanslı iki aile: başlık ve wordmark için **Montserrat**, gövde ve arayüz için **Figtree**. Teknik notasyon için **IBM Plex Mono**.

| Rol | Aile | Ağırlıklar | Token |
|---|---|---|---|
| Wordmark, başlık, kampanya | Montserrat | 400, 500, 700; 900 yalnız büyük kampanya başlığı | `font-display` |
| Gövde, arayüz, form, tablo | Figtree | 400, 500, 600, 700 | `font-text` |
| Proje kodu, FIG. notasyonu | IBM Plex Mono | 400, 500 | `font-mono` |
| Güvenli yedek | Arial | — | yığının sonunda |

## Lisans ve Türkçe

- Montserrat, Figtree ve IBM Plex Mono SIL Open Font License 1.1 ile ücretsizdir; ticari kullanım, web gömme ve uygulamaya paketleme serbest, yalnız fontun kendisi tek başına satılamaz.
- Lisans kaynakları: [Montserrat](https://fonts.google.com/specimen/Montserrat/license), [Figtree](https://fonts.google.com/specimen/Figtree/license), [SIL OFL](https://openfontlicense.org/).
- Montserrat ve Figtree dosyalarında ç ğ ı İ ö ş ü Ç Ğ Ö Ş Ü â î û glifleri ve tabular rakamlar (tnum) 12/06/2026'da tek tek kontrol edildi.
- Montserrat değişken ağırlık 100–900, Figtree 300–900.
- Büyük harfe çevirmede `lang="tr"` ver: i → İ, ı → I doğru dönüşsün.

## Ölçek

| Stil | Boyut / satır | Ağırlık | Tracking | Aile |
|---|---|---|---|---|
| `display-xl` | 64 / 70 px | 700 | −0.035 em | Montserrat |
| `display-l` | 48 / 56 px | 700 | −0.025 em | Montserrat |
| `h1` | 40 / 48 px | 700 | −0.025 em | Montserrat |
| `h2` | 32 / 40 px | 700 | −0.020 em | Montserrat |
| `h3` | 24 / 32 px | 700 | −0.010 em | Montserrat |
| `h4` | 20 / 28 px | 500 | 0 | Montserrat |
| `body-l` | 18 / 28 px | 400 | 0 | Figtree |
| `body-m` | 16 / 24 px | 400 | 0 | Figtree |
| `body-s` | 14 / 20 px | 400 | 0 | Figtree |
| `label` | 14 / 20 px | 500 | 0 | Figtree |
| `caption` | 12 / 16 px | 500 | 0.015 em | Figtree |
| `overline` | 11 / 16 px | 500 | 0.12 em | Figtree, büyük harf |
| `code` | 14 / 20 px | 400 | 0 | IBM Plex Mono |

Geniş tracking yalnız wordmark ve `overline` etiketlerinde. Uzun metinde satır 55–75 karakter. Sayılar tablolarda tabular, sağa dayalı. Mobilde `display-xl` 40 px'e, `display-l` 32 px'e iner.

## Wordmark ayarı

Montserrat Bold 700, küçük harf, tracking 0.30–0.32 em, satır 1.28, sondaki nokta. Canva'daki eşdeğer: harf aralığı 323. Nihai wordmark vektörleştirilir ve optik kerning elle yapılır.
