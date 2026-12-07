/**
 * Site texts, copied word for word from docs/site-metinleri.md (do not write new copy here).
 * Where the file offers options, the one marked "önerim" is used until Çağan picks.
 */

/** Section 4: Biz kimiz (manifesto). Çağan's text, unchanged. */
export const MANIFESTO: string[] = [
  "Türkiye'nin her yerinde bir şeyler kurmak, beraber büyümek isteyen herkese kapımız açık.",
  'Yeteneğin ne olursa olsun, şehrin neresi olursa olsun, seni istiyoruz.',
  'Gel, beraber büyüyelim.',
  'Burada denersin, yanılırsın, yeniden denersin. Ama yalnız değilsin: biz senin ortağın oluyoruz.',
  'İnsan üretir. İlk iz insandan.',
];

export interface Titled {
  title: string;
  text: string;
}

/** Section 1: Karşılama. Title option A ("önerim"). */
export const HERO = {
  title: 'Fikirden şirkete. Ekibini birlikte kuruyor, ortağın oluyoruz.',
  lead: "Stüdyo bir girişim stüdyosu. Fikirleri Eskişehir'in imkânlarıyla yapılabilir işlere dönüştürüyor, o işi yapacak kurucu ekibi bir araya getiriyor ve kurulan girişime ortak oluyoruz. Kurucularımız Türkiye'nin her yerinden gelebilir.",
  secondary: 'Nasıl kuruyoruz',
};

/** Section 2: Ne yapıyoruz. */
export const WORK = {
  title: "Stüdyo'nun işi",
  items: [
    {
      title: 'Fikri yapılabilir bir işe dönüştürüyoruz.',
      text: "Eskişehir'in imkânlarıyla nasıl gerçekleşeceğini belirliyor, ihtiyaçları ve planı çıkarıyoruz.",
    },
    {
      title: 'Kurucu ekibi kuruyoruz.',
      text: 'Kurucu havuzumuzdan ve yarışmalarımızdan, o işi gerçekleştirebilecek insanları bir araya getiriyoruz.',
    },
    {
      title: 'Ortaklık yapısını baştan kuruyoruz.',
      text: 'Kurucuların hangi koşullarda ne kadar hisseye hak kazanacağını işe başlamadan sözleşmeyle belirliyoruz.',
    },
    {
      title: 'Girişimin ortağı oluyoruz.',
      text: 'Stüdyo da pay sahibi olarak girişimin yanında kalıyor.',
    },
  ] satisfies Titled[],
};

/** Section 3: Birlikte nasıl kuruyoruz? (#nasil) */
export const HOW = {
  title: 'Birlikte nasıl kuruyoruz?',
  lead: 'Her girişim aynı açık süreçten geçer. Hangi adımda olduğunu ve sırada ne olduğunu her zaman bilirsin.',
  steps: [
    {
      title: 'Fikir.',
      text: "Fikirler üç yoldan gelir: Stüdyo'nun fikir kütüphanesi, bize getirdiğin fikir ve yarışmalarda öne çıkan çözümler. Fikrini getirdiysen ekibin içinde yer alırsın.",
    },
    {
      title: 'Projelendirme.',
      text: "Fikri birlikte inceleriz: Eskişehir'de hangi imkânlarla yapılabilir, neye ihtiyaç var, ilk adımlar neler. Sonunda yazılı bir plan ve gereksinim listesi çıkar.",
    },
    {
      title: 'Kurucu ekip.',
      text: 'Plana göre gereken rolleri belirler, kurucu havuzundan ve yarışmalardan bu rollere uygun insanları buluşturuyoruz.',
    },
    {
      title: 'Ortaklık sözleşmesi.',
      text: 'İşe başlamadan önce herkesin rolü, sorumluluğu ve hisseye hangi koşullarda hak kazanacağı sözleşmeyle yazılır. Sonradan takdire bırakılan bir şey yoktur.',
    },
    {
      title: 'Şirketin kuruluşu.',
      text: "Girişim Eskişehir'de şirketleşir. Kurucular ve Stüdyo ortak olarak yer alır.",
    },
    {
      title: 'Birlikte büyütme.',
      text: 'Yol haritasını ve kilometre taşlarını birlikte belirleriz. Kurucular işi kurup ilerlettikçe sözleşmedeki hisselere hak kazanır.',
    },
  ] satisfies Titled[],
  investment: {
    title: 'Yatırım geldiğinde',
    text: "Kurucuların hisse kazanması ile bir yatırımcının girişime ortak olması iki ayrı süreçtir. Kurucuların hak edişi sözleşmedeki koşullara bağlıdır. Yatırım, girişim hazır olduğunda kurucular ve Stüdyo'nun birlikte vereceği ayrı bir karardır; yatırımcının ortaklığı o yatırımın kendi anlaşmasıyla belirlenir.",
  } satisfies Titled,
};

/** Section 5: Kütüphanemiz önizlemesi. Empty-state action from section 13. */
export const LIBRARY = {
  title: 'Ekip aradığımız girişimler',
  lead: 'Projelendirdiğimiz ve kurucu ekibini aradığımız fikirler.',
  join: 'Bu ekibe katıl',
  all: 'Tüm kütüphane',
  empty:
    'Kütüphanedeki ilk projeler hazırlanıyor. Kurucu profilini şimdiden gönder, ilk sen haberdar ol.',
  emptyAction: 'Kurucu profilini gönder',
};

/** Section 6: Girişimler vitrini. Empty state from section 13. */
export const SHOWCASE = {
  title: 'Birlikte kurduklarımız ve bu şehirden çıkanlar',
  lead: "Stüdyo'nun ortağı olduğu girişimler ve Eskişehir merkezli girişimler.",
  all: 'Tüm girişimler ve harita',
  empty:
    'Haritaya ilk girişimler ekleniyor. Eskişehir merkezli bir girişimin varsa listede yerini al.',
  emptyAction: 'Girişimini ekle',
};

/** Section 7: Topluluk ve yarışmalar. */
export const COMMUNITY = {
  title: 'Kurucuları nerede buluyoruz?',
  lead: 'Kurduğumuz her girişimin arkasında bir topluluk var. Topluluğa katılan herkes buradaki amacın girişim kurmak olduğunu bilir.',
  items: [
    {
      title: 'Topluluk.',
      text: 'Öğrenciler, mühendisler, tasarımcılar, sanayiciler. Kurucu ekiplerimiz bu insanlardan çıkar. Katıldığında profilin kurucu havuzumuza girer.',
    },
    {
      title: 'Yarışmalar.',
      text: 'Sanayinin gerçek problemleri, gerçek jüri, her sektörde yılda iki kez. Problemler, fikirler ve kurucu adayları burada buluşur; öne çıkan ekipler projelendirme adımına geçer.',
    },
    {
      title: 'Etkinlikler.',
      text: 'Atölyeler ve buluşmalar. Ekip olmadan önce tanışmanın yolu.',
    },
  ] satisfies Titled[],
};

/** Section 9: Yaklaşan etkinlikler. Empty state from section 13. */
export const EVENTS = {
  title: 'Bir sonraki buluşma',
  all: 'Tüm etkinlikler',
  empty: 'Takvim hazırlanıyor. İlk etkinlik duyurulduğunda ilk sen öğren.',
  emptyAction: 'Takvime abone ol',
};

/** Section 10: Eskişehir. */
export const CITY = {
  title: 'Neden Eskişehir?',
  text: "Üç üniversite, köklü bir sanayi ve genç bir şehir. Kurduğumuz girişimler bu imkânlarla projelendiriliyor ve Eskişehir'de şirketleşiyor; kurucular ise Türkiye'nin dört bir yanından gelebilir. Uzun vadeli hedefimiz, kentin ortasında herkese açık bir inovasyon merkezi.",
};

/** Section 11: Kapanış. */
export const CLOSING = {
  title: 'Bir sonraki girişimi birlikte kuralım.',
  lead: 'Bir fikrin ya da bir becerin varsa yeter.',
};

/** Section 12: Kuruluş sayfası (task 4B.7). */
export const FOUNDING = {
  title: 'Seni yalnız bırakmıyoruz. Ortağın oluyoruz.',
  lead: 'Fikri birlikte projelendiriyor, ekibi birlikte kuruyor, ortaklığı baştan sözleşmeyle yazıyor ve girişimin ortağı oluyoruz. Süreç her adımda açık:',
  leadLink: { label: 'Birlikte nasıl kuruyoruz?', href: '/#nasil' },
  library: {
    tab: 'Kütüphanemiz',
    lead: 'Projelendirdiğimiz ve kurucu ekibini aradığımız girişimler.',
    join: 'Bu ekibe katıl',
    empty:
      'Kütüphanedeki ilk projeler hazırlanıyor. Kurucu profilini şimdiden gönder, ilk sen haberdar ol.',
  },
  idea: {
    tab: 'Fikrini getir',
    lead: 'Bir fikrin var ama tek başına yürütmek istemiyor musun? Bize anlat. Fikrin herkese açık listelenmez; yalnızca Stüdyo ekibi görür. Uygun görürsek fikri seninle birlikte projelendirir ve seni de içine alan bir kurucu ekip kurarız.',
    note: 'Gönderdiğin fikir gizli tutulur. Ayrıntılar kullanım şartlarında.',
    submit: 'Fikrimi gönder',
  },
  founder: {
    tab: 'Kurucu olmak için başvur',
    lead: "Kendi fikrin olmasa da olur. Becerini, CV'ni ve işlerini bize gönder; kütüphanemizdeki projelere uygun ekibi kurarken seni arayalım.",
    note: 'Profilin ve başvurun herkese açık görünmez; yalnızca Stüdyo ekibi görür.',
    submit: 'Başvurumu gönder',
  },
};

/** Section 13: Yazılar empty state (task 4B.5). */
export const NEWS = {
  empty: 'İlk yazılar yolda.',
  emptyAction: 'Bizi takip et',
};
