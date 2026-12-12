/**
 * Image slots of the site (task 4B.2). Mirrors the table in docs/site-gorseller.md: file name,
 * page and section, ratio, and what kind of picture it needs. A test keeps the two in step.
 * When a file with the slot's name lands in src/assets/gorseller/, ArtSlot prints it
 * (AVIF/WebP, responsive sizes); until then it shows a patterned placeholder.
 */
export interface ArtSlotSpec {
  /** file name without extension; templates use <ad>, <kişi> */
  name: string;
  where: string;
  /** "16:9" */
  ratio: string;
  /** narrower crop on phones, when the doc gives one */
  mobileRatio?: string;
  kind: string;
}

export const ART_SLOTS: ArtSlotSpec[] = [
  {
    name: 'hero-eskisehir',
    where: 'Ana sayfa, karşılama (tam ekran)',
    ratio: '16:9',
    mobileRatio: '4:5',
    kind: "Eskişehir'den geniş, sade, koyu alanlı bir kare",
  },
  {
    name: 'iz-duvari-arka',
    where: 'Ana sayfa iz duvarı ve İzler sayfası arka planı (tam genişlik)',
    ratio: '16:9',
    mobileRatio: '4:5',
    kind: 'Ofisteki çerçeveli el izleri duvarının fotoğrafı',
  },
  {
    name: 'sayfa-girisimler',
    where: 'Girişimler sayfa başı',
    ratio: '21:9',
    kind: 'Çalışan bir ekip ya da ürün',
  },
  {
    name: 'girisimler-atolye',
    where: 'Girişimler açılışı, kare 1: mekân (tam ekran)',
    ratio: '16:9',
    mobileRatio: '4:5',
    kind: 'Bir atölyenin geniş planı',
  },
  {
    name: 'girisimler-eller',
    where: 'Girişimler açılışı, kare 2: insan (tam ekran)',
    ratio: '16:9',
    mobileRatio: '4:5',
    kind: 'Bir prototip üzerinde çalışan eller',
  },
  {
    name: 'girisimler-ekip',
    where: 'Girişimler açılışı, kare 3: ürün (tam ekran, açılış bunda durur)',
    ratio: '16:9',
    mobileRatio: '4:5',
    kind: 'Ekip ve yaptıkları iş aynı karede',
  },
  {
    name: 'giris-arka',
    where: 'Giriş ekranı arka planı (tam ekran, cam kartın arkasında)',
    ratio: '16:9',
    mobileRatio: '9:16',
    kind: "Eskişehir'den yeşili bol bir kare: park, ağaçlar, Porsuk kıyısı",
  },
  {
    name: 'footer-manzara',
    where: 'Her sayfanın footer arkası (açık buzlu cam panelin arkasında devam eder)',
    ratio: '21:9',
    kind: 'Eskişehir manzarası; üst kısmı net görünür, alt kısmı panelin arkasında erir',
  },
  {
    name: 'sayfa-etkinlikler',
    where: 'Etkinlikler sayfa başı',
    ratio: '21:9',
    kind: 'Etkinlik anı',
  },
  {
    name: 'sayfa-yazilar',
    where: 'Yazılar sayfa başı',
    ratio: '21:9',
    kind: 'Defter, masa, okuma anı',
  },
  {
    name: 'sayfa-kurulus',
    where: 'Kuruluş sayfa başı',
    ratio: '21:9',
    kind: 'Birlikte bir taslağa bakan iki kişi',
  },
  {
    name: 'yazi-nasil-kuruyoruz',
    where: 'Yazı kapağı: Birlikte nasıl kuruyoruz?',
    ratio: '3:2',
    kind: 'Masa başında birlikte çalışan bir ekip',
  },
  {
    name: 'yazi-neden-eskisehir',
    where: 'Yazı kapağı: Neden Eskişehir?',
    ratio: '21:9',
    kind: 'Hacı Ali Bey ve MKP çevresi ya da tramvay hattı, panoramik',
  },
  {
    name: 'girisim-<ad>-kapak',
    where: 'Vitrin kartı ve girişim sayfası kapağı',
    ratio: '3:2',
    kind: 'Girişimin ürünü, ekibi ya da çalışma ortamı',
  },
  {
    name: 'girisim-<ad>-logo',
    where: 'Girişim sayfası ve harita işareti',
    ratio: '1:1',
    kind: 'Girişimin logosu',
  },
  {
    name: 'girisim-<ad>-ekip-<kişi>',
    where: 'Girişim sayfası, ekip',
    ratio: '1:1',
    kind: 'Ekip üyesinin portresi',
  },
  {
    name: 'etkinlik-<ad>',
    where: 'Her etkinlik kartı',
    ratio: '3:2',
    kind: 'O etkinliğin kendi fotoğrafı',
  },
];

const templateMatch = (template: string, name: string) =>
  new RegExp(`^${template.replace(/<[^>]+>/g, '[a-z0-9-]+')}$`).test(name);

/** The spec of a slot; template slots (girisim-<ad>-kapak) match any concrete name. */
export function slotSpec(name: string): ArtSlotSpec | undefined {
  return (
    ART_SLOTS.find((s) => s.name === name) ??
    ART_SLOTS.find((s) => s.name.includes('<') && templateMatch(s.name, name))
  );
}

/** "16:9" → "16 / 9" for CSS aspect-ratio. */
export const cssRatio = (ratio: string): string => ratio.replace(':', ' / ');
