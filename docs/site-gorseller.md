# Site görselleri

Taslak: 12/07/2026 (2. sürüm, "Bir iz bırak" yönü); 12/10/2026 güncel liste: `/mnt/project-files/site-yeniden-tasarim/gorsel-video-listesi.xlsx`. Sonnet bu listeye göre yer tutucuları koyar; Çağan görselleri buldukça `apps/site/src/assets/gorseller/` altına aşağıdaki dosya adlarıyla eklenir.

## Genel kurallar

- **Kullanım hakkı:** yalnızca kendi çektiğimiz, kendi çizdiğimiz ya da ticari kullanıma izin veren lisanslı görseller. Lisans ve sahibinin adı `kaynaklar.md` dosyasına yazılır.
- **Dosya:** fotoğraflar JPG ya da PNG, en yüksek kalite. Site AVIF/WebP'yi ve küçük boyutları kendisi üretir.
- **Ölçü:** "en az" değerleri 2 kat ekran yoğunluğu içindir.
- **Yüz ve kişi:** tanınabilir kişi ya da adı yazılan kişi için yazılı izin gerekir (KVKK). İz duvarındaki her girişimci için de geçerli.
- **Ton:** doğal ışık, gerçek anlar. Stok fotoğraf hissi yok.

## Görsel künyesi

Kural (Çağan, 11/12/2026): sitedeki her görselin ve içeriğin kimin yaptığı sitede görünür. Her dosya için `apps/site/src/lib/credits.ts` içine yapan, kaynak, bağlantı ve lisans yazılır; görselin üstündeki küçük cam kutuda "Görsel: Ad, Kaynak" ve bağlantı çıkar. Künyesi olmayan dosya testten geçmez. Telefon kırpımı ayrı dosyaysa adı `<yuva>-mobil` olur (dik kare) ve kendi künyesi yazılır.

| Yapan | Dosya | Kaynak | Lisans |
| --- | --- | --- | --- |
| [Furkan Çoban](https://www.pexels.com/photo/17326020/) | `hero-eskisehir` | Pexels | Pexels Lisansı |
| [Doğukan Kıralı](https://www.pexels.com/photo/38772798/) | `hero-eskisehir-mobil` | Pexels | Pexels Lisansı |
| [Erdem GÖRAL](https://unsplash.com/photos/green-trees-near-body-of-water-during-daytime-MILIgDnoVRs) | `footer-manzara` | Unsplash | Unsplash Lisansı |
| [Berna](https://www.pexels.com/photo/18344872/) | `footer-manzara-mobil` | Pexels | Pexels Lisansı |
| [FİU](https://www.pexels.com/photo/32576943/) | `giris-arka` | Pexels | Pexels Lisansı |

## Sketch sahneleri (ana sayfa, "Nasıl girişim kuruyoruz")

Stil: koyu zemin üzerinde beyaz, kurşun kalemle çizilmiş gibi tek renk çizgi. Gölge ve dolgu yok, yalnızca çizgi ve hafif kalem dokusu. Karakterler sade, yüz ayrıntısı yok. Her sahne bir sonrakine dönüşür: bir sahnenin son karesi, sonrakinin ilk karesine çizgi çizgi akar.

Teslim biçimi: **dotLottie (.lottie) ya da Lottie JSON**, After Effects + Bodymovin ya da Lottie Creator ile. Tek dosya, tüm sahneler ve geçişler aynı zaman çizelgesinde; site kaydırmayla kareleri ileri geri oynatır. Kare boyutu 1920 × 1080, 30 kare/sn. Çizgi rengi saf beyaz (#FFFFFF), zemin saydam. Raster görsel gömülmez; dosya en fazla 1.5 MB.

Her sahnenin başlangıç ve bitiş kare numaraları dosyayla birlikte `sahneler.json` olarak verilir (örnek: `{"1":[0,90],"2":[90,180]}`).

| Sahne | Çizim |
| --- | --- |
| 1 | Açık bir avuç, içinde tohum |
| 2 | Kitap okuyan karakter; sayfalar çevrilir |
| 3 | Bir karakter parmağıyla uzaktaki toprağı gösterir; uzaktaki karakter oraya yürür |
| 4 | Tohum toprağa ekilir |
| 5 | Sulama ve bakım; filiz çıkar |
| 6 | Ay ve güneş hızla geçer, fidan ağaca döner; ağaçtaki yuvadan kuş uçar |
| Kapanış | Çizgiler el izi logosuna dönüşür (logonun çizilerek belirmesi) |

Kim çizer: Çağan ya da bir illüstratör. Dosya gelene kadar Sonnet her sahne için basit SVG çizgi yer tutucuları kullanır; yapı değişmeden dosya takılır.

Dosya adı: `sketch/nasil-kuruyoruz.lottie` ve `sketch/sahneler.json`

## İz duvarı

Başarılı girişimcilerin el izi: el boyaya bandırılır, kâğıda basılır, çerçevelenir. Sitede çerçevenin fotoğrafı görünür.

| Dosya adı | Oran | En az çözünürlük | Nasıl çekilir |
| --- | --- | --- | --- |
| `iz/<girisimci-adi>` | 4:5 | 1600 × 2000 | Çerçeve tam karşıdan, düz ve eşit ışıkta, yansımasız; çerçevenin tamamı kadrajda, kenarda az boşluk. Tüm izler aynı çerçeve, aynı duvar ve aynı ışıkla çekilir ki duvar bütün görünsün |

## Fotoğraflar

| Dosya adı | Sayfa ve bölüm | Oran | En az çözünürlük | Ne tür görsel |
| --- | --- | --- | --- | --- |
| `hero-eskisehir` | Ana sayfa, karşılama (tam ekran) | 16:9 masaüstü, 4:5 mobil kırpım | 3840 × 2160 | Eskişehir'den geniş, sade, koyu alanlı bir kare; üzerine "Bir iz bırak." gelecek. Bunun yerine el izi logosu üzerinde sade zemin de olabilir |
| `iz-duvari-arka` | Ana sayfa iz duvarı ve İzler sayfası arka planı (tam genişlik) | 16:9 masaüstü, 4:5 mobil kırpım | 3840 × 2160 | Ofisteki çerçeveli el izleri duvarının fotoğrafı (Çağan çekecek, uzun süre yok); dosya gelene kadar koyu zeminde beyaz kalem boş çerçeveler çizimi gösterilir (IzBackdrop); önünde 4 cam kart durur, duvarın kendisi kartların arkasından görünür |
| `sayfa-girisimler` | Girişimler sayfa başı | 21:9 | 3200 × 1371 | Şu an kullanılmıyor (yedek). Çalışan bir ekip ya da ürün yakın planı |
| `girisimler-atolye` | Girişimler açılışı, kare 1: mekân (tam ekran) | 16:9 masaüstü, 4:5 mobil kırpım | 3840 × 2160 | Bir atölyenin geniş planı; sol orta bölge sade olsun, cam slogan balonu oraya gelir |
| `girisimler-eller` | Girişimler açılışı, kare 2: insan (tam ekran) | 16:9 masaüstü, 4:5 mobil kırpım | 3840 × 2160 | Bir prototip üzerinde çalışan eller, yakın plan |
| `girisimler-ekip` | Girişimler açılışı, kare 3: ürün (tam ekran) | 16:9 masaüstü, 4:5 mobil kırpım | 3840 × 2160 | Ekip ve yaptıkları iş aynı fotoğrafta; açılış bu karede durur ve üst orta kısmı cam balonun arkasında kalır, alt kısmı görünür |
| `giris-arka` | Giriş ekranı arka planı (tam ekran) | 16:9 masaüstü, 9:16 mobil kırpım | 3840 × 2160 | Eskişehir'den yeşili bol bir kare: park, ağaçlar, Porsuk kıyısı; ortası cam kartın arkasında kalır |
| `footer-manzara` | Her sayfa, footer arkası | 21:9 | 3200 × 1371 | Eskişehir manzarası (gökyüzü, su, yeşil); üst bandı net görünür, altı açık buzlu cam panelin arkasında renk alanlarına döner; orta tonlu bir kare en iyisi |
| `sayfa-etkinlikler` | Etkinlikler sayfa başı | 21:9 | 3200 × 1371 | Etkinlik ya da yarışma anı |
| `sayfa-yazilar` | Yazılar sayfa başı | 21:9 | 3200 × 1371 | Defter, masa, okuma anı |
| `sayfa-kurulus` | Kuruluş sayfa başı | 21:9 | 3200 × 1371 | Şu an kullanılmıyor (Kuruluş, Girişimler içine taşındı). Birlikte bir taslağa bakan iki kişi; eller, kâğıt |
| `yazi-nasil-kuruyoruz` | Yazı kapağı | 3:2 | 2400 × 1600 | Masa başında birlikte çalışan bir ekip |
| `yazi-neden-eskisehir` | Yazı kapağı | 21:9 | 3840 × 1646 | Hacı Ali Bey ve MKP çevresi ya da tramvay hattı, panoramik |
| `girisim-<ad>-kapak` | Vitrin kartı ve girişim sayfası kapağı | 3:2 | 2400 × 1600 | Girişimin ürünü, ekibi ya da çalışma ortamı; girişimin kendisi gönderir |
| `girisim-<ad>-logo` | Girişim sayfası ve harita işareti | 1:1 | 512 × 512, SVG tercih | Girişimin logosu, şeffaf zemin |
| `girisim-<ad>-ekip-<kişi>` | Girişim sayfası, ekip | 1:1 | 800 × 800 | Ekip üyesinin portresi; kişinin yazılı izniyle |
| `etkinlik-<ad>` | Her etkinlik kartı | 3:2 | 1600 × 1067 | O etkinliğin kendi fotoğrafı; yoksa marka deseni kalır |
| `paylasim` | Sosyal medya önizlemesi | 1.91:1 | 1200 × 630 | El izi logosu ve "Bir iz bırak."; Sonnet tokenlarla otomatik üretebilir |

Kaldırılanlar: `manifesto-1`, `manifesto-2`, `yol-*` dörtlüsü, `sayi-*` dörtlüsü, `kapanis`, `eskisehir-merkez` (yazı kapağına taşındı).

Öncelik sırası: sketch sahneleri, `hero-eskisehir`, ilk iz duvarı fotoğrafları. Geri kalanı yer tutucuyla yayına çıkabilir.
