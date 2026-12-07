/**
 * Site texts, copied word for word from docs/site-metinleri.md (4th version, "Bir iz bırak").
 * Do not write new copy here.
 */

/** Section 1: Karşılama. */
export const HERO = {
  title: 'Bir iz bırak.',
  lead: "Eskişehir'den bir girişim stüdyosu.",
  secondary: 'Nasıl kuruyoruz',
};

/** Section 2: Ne, neden, nasıl. */
export const WHY: { question: string; answer: string }[] = [
  { question: 'Ne yapıyoruz?', answer: 'Girişim kuruyoruz.' },
  {
    question: 'Neden?',
    answer: 'İnsanın gerçekleşmeyi bekleyen yaratıcı potansiyelini açığa çıkarmak için.',
  },
  {
    question: 'Nasıl?',
    answer: 'Fikirleri ve girişimcileri buluşturuyor, kurulan girişime ortak oluyoruz.',
  },
];

/** Section 3: Manifesto (kısa), three sentences lit as the page scrolls. */
export const MANIFESTO: string[] = [
  'Biz insanın oluşturma potansiyeline inanıyoruz.',
  'Yapay zekâyı reddetmiyoruz. İnsan emeğini, el işçiliğini ve organik büyümeyi merkeze alıyoruz.',
  'İnsan yüzyıllardır iz bırakıyor. Senin de iz bırakmana ortak olalım.',
];

/** Section 4: Nasıl girişim kuruyoruz (#nasil), six sketch scenes. */
export const SCENES = {
  title: 'Nasıl girişim kuruyoruz',
  items: [
    { title: 'Fikirleri topluyoruz.', line: 'Her şey avuçtaki bir tohumla başlar.' },
    { title: 'Projelendiriyoruz.', line: 'Okuyor, planlıyor, ilk adımları yazıyoruz.' },
    { title: 'Kurucu ekibi kuruyoruz.', line: 'Doğru insanları aynı toprağa çağırıyoruz.' },
    { title: 'Çalışmaya başlıyoruz.', line: 'Tohum toprağa düşer.' },
    { title: 'Beraber büyüyoruz.', line: 'Her gün emek vererek.' },
    {
      title: 'Uçtuğunda da yanındayız.',
      line: 'Yuvadan çıktıktan sonra da destek olmaya devam ediyoruz.',
    },
  ],
  /** "Bu süreci ayrıntılı oku" goes to the article of section 12 */
  more: 'Bu süreci ayrıntılı oku',
  moreSlug: 'birlikte-nasil-kuruyoruz',
};

/** Section 5: Katılım çağrısı ve imza. The last line turns to the handprint colour. */
export const CALL = {
  lines: ['Bize katıl.', 'İster fikrinle, ister yeteneğinle.', 'Beraber iz bırakalım. Çünkü'],
  signature: 'İlk iz insandan.',
};

/** Section 6: İz duvarı. Empty-state action from section 16. */
export const IZ_WALL = {
  title: 'İz duvarı',
  lead: 'Bir şey kuranların el izleri. Her biri boyaya bandırılıp çerçevelendi.',
  empty: 'Duvardaki ilk iz senin olabilir.',
  emptyAction: 'Gel, beraber kuralım',
};

/** Section 7: Girişimler vitrini. Empty state from section 16. */
export const SHOWCASE = {
  title: 'Birlikte kurduklarımız',
  lead: "Stüdyo'nun ortağı olduğu ve Eskişehir merkezli girişimler.",
  all: 'Tüm girişimler ve harita',
  empty:
    'Haritaya ilk girişimler ekleniyor. Eskişehir merkezli bir girişimin varsa listede yerini al.',
  emptyAction: 'Girişimini ekle',
};

/** Section 8: Açık projeler. */
export const LIBRARY = {
  title: 'Ekip aradığımız projeler',
  join: 'Bu ekibe katıl',
  all: 'Tüm açık projeler',
  empty: 'İlk projeler hazırlanıyor. Kurucu profilini şimdiden gönder, ilk sen haberdar ol.',
  emptyAction: 'Kurucu profilini gönder',
};

/** Section 9: Yaklaşan etkinlikler. Empty state from section 16. */
export const EVENTS = {
  title: 'Bir sonraki buluşma',
  all: 'Tüm etkinlikler',
  empty: 'Takvim hazırlanıyor. İlk etkinlik duyurulduğunda ilk sen öğren.',
  emptyAction: 'Takvime abone ol',
};

/** Section 15: Kuruluş sayfası (task 4B.7; tab renamed "Açık projeler" in 4B.12). */
export const FOUNDING = {
  title: 'Seni yalnız bırakmıyoruz. Ortağın oluyoruz.',
  lead: 'Fikri birlikte projelendiriyor, ekibi birlikte kuruyor, girişimin ortağı oluyoruz.',
  leadLink: { label: 'Nasıl kuruyoruz?', href: '/#nasil' },
  library: {
    tab: 'Açık projeler',
    lead: 'Projelendirdiğimiz ve kurucu ekibini aradığımız girişimler.',
    join: 'Bu ekibe katıl',
    empty: 'İlk projeler hazırlanıyor. Kurucu profilini şimdiden gönder, ilk sen haberdar ol.',
  },
  idea: {
    tab: 'Fikrini getir',
    lead: 'Bir fikrin var ama tek başına yürütmek istemiyor musun? Bize anlat. Fikrin herkese açık listelenmez; yalnızca Stüdyo ekibi görür. Uygun görürsek fikri seninle birlikte projelendirir ve seni de içine alan bir kurucu ekip kurarız.',
    note: 'Gönderdiğin fikir gizli tutulur. Ayrıntılar kullanım şartlarında.',
    submit: 'Fikrimi gönder',
  },
  founder: {
    tab: 'Kurucu olmak için başvur',
    lead: "Kendi fikrin olmasa da olur. Becerini, CV'ni ve işlerini bize gönder; açık projelere uygun ekibi kurarken seni arayalım.",
    note: 'Profilin ve başvurun herkese açık görünmez; yalnızca Stüdyo ekibi görür.',
    submit: 'Başvurumu gönder',
  },
};

/** Section 16: Yazılar empty state. */
export const NEWS = {
  empty: 'İlk yazılar yolda.',
  emptyAction: 'Bizi takip et',
};
