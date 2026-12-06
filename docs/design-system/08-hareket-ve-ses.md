# Hareket ve ses

Ana animasyon: boş yüzey → insan teması → kalıcı iz → wordmark.

| Kare | Zaman | Olan |
|---|---|---|
| Surface | 0.0 s | Beyaz yüzey |
| Contact | 0.3 s | El yüzeye değer |
| The mark | 0.7 s | El kalkar, vermilyon iz kalır |
| Identity | 1.2 s | `stüdyo.` wordmark belirir |

El ortadan kalkar, iz kalır: Stüdyo'nun geliştirdiği girişimin bağımsız varlığını sürdürmesinin metaforu. Gerçek el baskısının çekilmesi önerilir. Animasyon içerik erişimini geciktirmez; otomatik tekrar ve parlama yok.

## Hareket tokenları

| Token | Süre | Kullanım |
|---|---|---|
| instant | 100 ms (anlık durumda 0) | Durum değişimi |
| fast | 150 ms | Hover |
| standard | 250 ms | Form, menü |
| slow | 400 ms | Panel |
| reveal | 600 ms | İçerik girişi |
| signature | 1200 ms | Kısa marka animasyonu |

Easing her zaman `cubic-bezier(0.2, 0, 0, 1)`. Uzun sinematik marka filmi için 1.6–2.2 s ayrı varyant olabilir. `prefers-reduced-motion` ile hareket azaltılır veya kapanır.

## Ses kimliği

Kâğıt teması, kalem veya mekanik klikten 1–2 saniyelik doğal ses araştırılabilir. Porsuk'un su sesi yerel bir alternatif olarak denenebilir.
