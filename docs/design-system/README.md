Stüdyo AŞ, insan merakından doğan fikirleri araştırma, tasarım, teknoloji ve girişimcilikle kalıcı şirketlere dönüştüren Eskişehir merkezli bir venture studio. Konsept **The First Mark / İlk İz**, ana slogan **To create is human.**, estetik yön **Humanist Modernism**. Bu sistem v2.0: palet Porsuk + vermilyon el izi, tipografi Montserrat + Figtree.

Bu README her tasarımın kısa kural setidir. Ayrıntılar sıradaki bölümlerde: strateji, logo, renk, tipografi, grid, arayüz, grafik varlıklar, hareket, marka mimarisi, girişim geliştirme, sözel kimlik, uygulamalar, dosyalar ve yönetişim, doğrulama.

## Önce bunlar

- Zemin `surface` (saf beyaz). Krem, bej, kırık beyaz zemin kullanma; Stüdyo'yu başka teknoloji markalarına benzeten üçlü krem + turuncu + kömürdür.
- Ana renk `brand` (Porsuk #0E6466). Birincil buton, bağlantı, aktif durum, vurgulu veri hep `brand`. Üzerindeki metin `on-brand`.
- Vermilyon `mark` (#E4472B) yalnız üç yerde: el izi amblemi, `focus-ring`, sayfada tek bir grafik vurgu (ör. EmptyState izi). Metin, buton dolgusu, grafik serisi, durum rengi olarak asla.
- El izi `brand` zemin üstünde beyaz (`mark-on-brand`). Vermilyon Porsuk üstünde 1.73:1 kalır, yasak.
- Metin `ink`, ikincil metin `ink-muted`. Ters zeminde `surface-inverse` + `ink-inverse`.
- Başlıklar `font-display` (Montserrat 700), gövde `font-text` (Figtree 400), teknik notasyon `font-mono` (IBM Plex Mono).
- Boşluk 4 px birim, 8 px modül: `space-4` … `space-128`. Köşe `radius-sm` buton/input, `radius-md` kart, `radius-lg` modal. Kapsül buton yok.
- Gölge yerine önce `line` kenarlık ve negatif alan. `shadow-sm/md/lg` yalnız hover kart, popover ve modal.
- Hareket 150–400 ms, easing `cubic-bezier(0.2, 0, 0, 1)`; `prefers-reduced-motion` her zaman desteklenir.

## Renk oranları

| Bağlam | Beyaz / nötr | Porsuk | Derin su (ink, inverse) | Vermilyon |
|---|---|---|---|---|
| Kurumsal | 65% | 20% | 13% | 2% |
| Kampanya | 30% | 45% | 20% | 5% |
| Dijital arayüz | 80% | 12% | 7% | 1% |

Vermilyon her bağlamda en küçük paydır; küçüklüğü onu iz yapar.

## İçerik temelleri

- Ton: meraklı, entelektüel, sade, disiplinli. Kibir, abartı, boş jargon yok.
- Türkçe metinde "biz" dili ve "sen" hitabı: "Fikrini getir", "Birlikte kuralım". Kurumsal belgelerde "siz".
- Başlıklar cümle düzeninde; yalnız `overline` etiketleri büyük harf. Emoji yok.
- Ana slogan İngilizce kalır: To create is human. Türkçe karşılık: "İnsan üretir." Kampanya imzası: "İlk iz insandan." Türkçe metinde "yaratmak" fiilini sloganda kullanma; dinî bir itiraza açık.
- Gerçekleşmemiş başarıyı, kurulmamış şirketi, var olmayan ekibi gerçekmiş gibi gösterme. Örnek içerik her zaman "örnek" diye işaretlenir.
- Tarihler arayüzde GG/AA/YYYY (Türkçe ürün), uluslararası belgede AA/GG/YYYY; para birimi sayıdan sonra: 18,810,000 TL.

## Görsel temeller

- Kompozisyon: asimetrik İsviçre grid, güçlü sol hizalama, bol negatif alan, kontrollü kadraj dışı taşma.
- Organik iz, sistematik düzen içinde durur: el izi ve kusurlu daire tek organik unsurdur; geri kalan her şey grid.
- Porsuk bantları ekran kenarına kadar uzanır; kartlar bandın içinde beyaz kalır.
- Fotoğraf: çalışan eller, yarım prototip, gerçek ekip, malzeme; doğal gün ışığı, hafif gren. El sıkışma, neon AI beyni, hologram yok.

## İkonografi

- Lucide veya uyumlu outline set; 24 × 24 grid, 1.5–2 px stroke; 16/24/32/48 px.
- İkon rengi `ink`, aktif `brand`. Vermilyon ikon yok.
- Dekoratif ikon erişilebilirlik ağacından gizlenir; anlam taşıyan ikonun metin alternatifi olur.
- İşlev sözlüğü: search araştırma, lightbulb fikir, flask deney, drafting-compass tasarım, layers girişimler, box ürün, users insanlar, globe pazarlar, chart büyüme, book yazılar, folder arşiv, calendar planlama, plus oluştur, check tamam, arrow-up-right dış bağlantı.

## Erişilebilirlik

- Metin 4.5:1, 24 px üstü veya 19 px kalın metin 3:1, kontrol kenarı ve odak halkası 3:1; iki temada da. Token notları hangi zeminde geçtiğini söyler.
- Odak: 2 px `focus-ring`, 2 px offset; her etkileşimli öğede görünür.
- Durumlar renk + ikon + kelime ile anlatılır; renk tek başına anlam taşımaz.
- Dokunma hedefi en az 44 px, butonlar 48 px.

## Bileşenler

`window.Studyo` altında React 18 bileşenleri: Logo, Button, Header, TextField, Select, VentureCard, StageBadge, DataTable, BarChart, Tabs, Toast, Modal, EmptyState, Skeleton. Her birinin README'si prop'ları ve kuralları verir. Stiller `components/bundle.css` içinde `st-` önekli sınıflardır; değerler her zaman token değişkenlerinden gelir, ham HEX yazılmaz.

## Durum

Bu sürümde SEÇİLDİ: The First Mark, To create is human., İnsan üretir., İlk iz insandan., Venture Studio, Porsuk paleti, vermilyon el izi, Montserrat + Figtree. ÖNERİ: koyu tema, bileşen detayları. BEKLEMEDE: gerçek el baskısı master'ı, stüdyo. / studio. nihai yazımı, tescil, baskı rengi proof'u. Logolar klasöründeki el izi geçici konsept görselidir.
