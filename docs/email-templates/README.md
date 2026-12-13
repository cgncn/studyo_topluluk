# Auth e-posta şablonları

Supabase Auth (Topluluk) şablonları. Giriş ekranıyla aynı dil: giris-arka fotoğrafı üstünde koyu ton liquid glass kart, beyaz el izi + stüdyo. wordmark.

- confirm.html: Confirm signup. Konu: stüdyo. hesabını onayla
- magic.html: Magic link. Konu: stüdyo. giriş bağlantın
- change.html: Change email address. Konu: stüdyo. yeni e-posta adresini onayla

E-posta istemcileri backdrop-filter desteklemez; cam kart (blur 14px, saturate 180%, brightness 70%, beyaz %14, 1px kenar) arka plan görseline önceden işlenir: `bake-assets.py` çıktısı `apps/site/public/email/`. Görseller https://joinstudyo.com/email/ altından yüklenir. Renk kodları e-posta istemcileri CSS değişkeni okumadığı için tokens.json değerlerinin kopyasıdır (surface-inverse, porsuk-800).

Fotoğraf: FİU, Pexels (https://www.pexels.com/photo/32576943/).
