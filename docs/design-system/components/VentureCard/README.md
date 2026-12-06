# VentureCard

Portföydeki bir girişimi gösteren kart: görsel, kod, sektör, aşama, ad, açıklama, ilişki ifadesi.

- Props: `image`, `imageAlt`, `code` ("Venture 001"), `sector`, `stage`, `title`, `description`, `endorsement`, `linkLabel`.
- Görsel 16:9 gerçek ürün veya prototip; yoksa `surface-tint` yer tutucu.
- `radius-md`, 24 px padding, 1 px `line`; hover'da `shadow-sm`.
- `endorsement` yalnız gerçek ilişkiyi söyler: Built by Stüdyo. / A Stüdyo venture. / In partnership with Stüdyo. / Backed by Stüdyo.
- Kurulmamış girişimi mevcut portföy gibi gösterme.
