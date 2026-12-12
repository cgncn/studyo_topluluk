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
/** Section 5 (Çağan 12/12/2026): one sentence, the last words in the handprint colour, one button. */
export const CALL = {
  lead: 'İster yeteneğinle, ister fikrinle bize katıl; tarihe birlikte',
  accent: 'iz bırakalım',
  button: 'Beraber kuralım',
};

/** Section 6: İz duvarı. Empty-state action from section 16. */
export const IZ_WALL = {
  title: 'İz duvarı',
  lead: 'Bir şey kuranların el izleri. Her biri boyaya bandırılıp çerçevelendi.',
  empty: 'Duvardaki ilk iz senin olabilir.',
  emptyAction: 'Beraber kuralım',
  /** home preview → the İzler page (Çağan, 12/12/2026) */
  all: 'Tümünü gör',
  pageTitle: 'İzler',
  pageLead:
    'Stüdyo’yla birlikte kurulan girişimler ve onları kuranların el izleri. Bir ize dokun, girişimin hikâyesini oku.',
  open: 'hikâyesini oku',
  story: 'Hikâye',
  milestones: 'Önemli adımlar',
  founder: 'Kurucu',
  visit: 'Girişimi ziyaret et',
  back: 'Tüm izler',
  sample: 'Örnek',
  photoAlt: (founder: string) => `${founder} adlı kurucunun çerçeveli el izi`,
};

/**
 * Empty map text on the Girişimler page (section 16). The home showcase "Birlikte
 * kurduklarımız" was removed on 12/12/2026: the iz wall tells that story now.
 */
export const SHOWCASE = {
  empty:
    'Haritaya ilk girişimler ekleniyor. Eskişehir merkezli bir girişimin varsa listede yerini al.',
};

/** Section 8: Açık çağrılar (renamed from Açık projeler, 10/12/2026). */
export const LIBRARY = {
  title: 'Ekip aradığımız projeler',
  join: 'Bu ekibe katıl',
  all: 'Tüm açık çağrılar',
  empty: 'İlk çağrılar hazırlanıyor. Kurucu profilini şimdiden gönder, ilk sen haberdar ol.',
  emptyAction: 'Kurucu profilini gönder',
};

/** Event types from Yönetim (event_type), as shown on the cards. */
export const EVENT_TYPE_LABEL: Record<string, string> = {
  event: 'Etkinlik',
  summit: 'Yıllık zirve',
  competition: 'Yarışma',
  workshop: 'Atölye',
  meetup: 'Buluşma',
  training: 'Eğitim',
};

/** Etkinlikler page: events and competitions side by side (10/12/2026). */
export const EVENTS_PAGE = {
  title: 'Etkinlikler ve yarışmalar',
  lead: 'Topluluk buluşmaları, atölyeler ve yarışmalar.',
  events: 'Yaklaşan etkinlikler',
  competitions: 'Yarışmalar',
  noEvents: 'Yaklaşan etkinlik yok. Takvime abone olursan yenisi eklendiğinde görürsün.',
  noCompetitions: 'Şu an açık yarışma yok. Duyurulduğunda burada ve takvimde olacak.',
  subscribe: 'Takvime abone ol',
  subscribeHelp:
    'Google Takvim\'de "URL ile ekle", Apple Takvim\'de "Takvim aboneliği" ile bu adresi ekle.',
  calendar: 'Takvim görünümü',
  past: 'Geçmiş etkinlik arşivi',
};

/** Section 9: Yaklaşan etkinlikler. Empty state from section 16. */
export const EVENTS = {
  title: 'Bir sonraki buluşma',
  all: 'Tüm etkinlikler',
  empty: 'Takvim hazırlanıyor. İlk etkinlik duyurulduğunda ilk sen öğren.',
  emptyAction: 'Takvime abone ol',
};

/** Section 15: Kuruluş, inside Girişimler: three paths shown side by side (task 4B.14). */
export const FOUNDING = {
  title: 'Seni yalnız bırakmıyoruz. Ortağın oluyoruz.',
  lead: 'Fikri birlikte projelendiriyor, ekibi birlikte kuruyor, girişimin ortağı oluyoruz.',
  leadLink: { label: 'Nasıl kuruyoruz?', href: '/#nasil' },
  library: {
    tab: 'Açık çağrılar',
    text: "Stüdyo'nun üzerinde çalıştığı, kurucu veya ekip arkadaşı arayan projeleri keşfet.",
    button: 'Çağrıları incele',
    href: '/acik-cagrilar',
    lead: 'Projelendirdiğimiz ve kurucu ekibini aradığımız girişimler.',
    join: 'Bu ekibe katıl',
    empty: 'Şu an açık çağrı yok. Kurucu profilini şimdiden gönder, ilk çağrıdan haberdar ol.',
    emptyAction: 'Kurucu olarak başvur',
  },
  idea: {
    tab: 'Fikrini getir',
    text: "Çözmek istediğin problemi ve aklındaki fikri Stüdyo'yla paylaş.",
    button: 'Fikrimi paylaş',
    href: '/fikrini-getir',
    lead: 'Bir fikrin var ama tek başına yürütmek istemiyor musun? Bize anlat. Fikrin herkese açık listelenmez; yalnızca Stüdyo ekibi görür. Uygun görürsek fikri seninle birlikte projelendirir ve seni de içine alan bir kurucu ekip kurarız.',
    note: 'Gönderdiğin fikir gizli tutulur. Ayrıntılar kullanım şartlarında.',
    submit: 'Fikrimi gönder',
  },
  founder: {
    tab: 'Kurucu olmak için başvur',
    text: 'Deneyimini ve nasıl bir girişimde kurucu olmak istediğini anlat.',
    button: 'Kurucu olarak başvur',
    /** the card goes to the profile first; the profile's button opens the form */
    href: '/profil?devam=kurucu',
    form: '/kurucu-basvurusu',
    resume: 'Kurucu başvurusuna devam et',
    lead: "Kendi fikrin olmasa da olur. Becerini, CV'ni ve işlerini bize gönder; açık çağrılara uygun ekibi kurarken seni arayalım.",
    note: 'Profilin ve başvurun herkese açık görünmez; yalnızca Stüdyo ekibi görür.',
    submit: 'Başvurumu gönder',
  },
  /** Girişiminle başvur (12/12/2026): incorporated startups, under the three founding paths. */
  startup: {
    title: 'Girişimin var mı?',
    text: "Şirketleşmiş ve aktif çalışan girişimler Stüdyo'yla birlikte yeni bir ürün, pilot ya da iş hattı geliştirebilir veya girişim topluluğuna katılabilir. Tüm sektörlere açık.",
    button: 'Girişiminle başvur',
    href: '/basvuru',
  },
};

/** Girişimler opening: one slogan in a glass bubble over three photos (10/12/2026). */
export const VENTURES_INTRO = {
  slogan: ['İlk izi sen bırak.', 'Birlikte kuralım.'],
  slides: [
    { art: 'girisimler-atolye', alt: 'Bir atölyenin geniş planı' },
    { art: 'girisimler-eller', alt: 'Bir prototip üzerinde çalışan eller' },
    { art: 'girisimler-ekip', alt: 'Ekip ve birlikte yaptıkları iş' },
  ],
};

/** Girişim haritası section of Girişimler. */
export const MAP = {
  title: 'Eskişehir girişim haritası',
  lead: "Eskişehir'de kurulan ve burada çalışan girişimler. Kendi girişimini ekleyebilir, bilgini güncelleyebilir ya da kaydını kaldırabilirsin.",
  add: 'Girişimini haritaya ekle',
  note: 'Ekleme, güncelleme ve kaldırma istekleri ekibimiz onayladıktan sonra yayına girer.',
};

/** Section 16: Yazılar empty state. */
export const NEWS = {
  empty: 'İlk yazılar yolda.',
  emptyAction: 'Bizi takip et',
};
