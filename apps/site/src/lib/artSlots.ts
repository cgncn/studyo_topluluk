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
    kind: "Eskişehir'den geniş, atmosferik bir kare",
  },
  {
    name: 'manifesto-1',
    where: 'Ana sayfa, manifesto',
    ratio: '4:5',
    kind: 'Bir masa başında birlikte çalışan iki üç kişi',
  },
  {
    name: 'manifesto-2',
    where: 'Ana sayfa, manifesto',
    ratio: '4:5',
    kind: 'Atölye ya da prototip',
  },
  {
    name: 'yol-topluluk',
    where: 'Ana sayfa, yol adımı 1',
    ratio: '3:2',
    kind: 'Kalabalık bir topluluk buluşması',
  },
  {
    name: 'yol-yarisma',
    where: 'Ana sayfa, yol adımı 2',
    ratio: '3:2',
    kind: 'Hackathon ya da yarışma anı',
  },
  {
    name: 'yol-ekip',
    where: 'Ana sayfa, yol adımı 3',
    ratio: '3:2',
    kind: 'Küçük bir ekip, beyaz tahta',
  },
  {
    name: 'yol-sirket',
    where: 'Ana sayfa, yol adımı 4',
    ratio: '3:2',
    kind: 'Sunum, jüri ya da demo günü',
  },
  { name: 'sayi-uye', where: 'Ana sayfa, sayılar sahnesi', ratio: '1:1', kind: 'İnsan kalabalığı' },
  {
    name: 'sayi-etkinlik',
    where: 'Ana sayfa, sayılar sahnesi',
    ratio: '1:1',
    kind: 'Etkinlik salonu, sahne',
  },
  {
    name: 'sayi-katilimci',
    where: 'Ana sayfa, sayılar sahnesi',
    ratio: '1:1',
    kind: 'Yaka kartları, kayıt masası',
  },
  {
    name: 'sayi-proje',
    where: 'Ana sayfa, sayılar sahnesi',
    ratio: '1:1',
    kind: 'Ekran, prototip, çizim',
  },
  {
    name: 'eskisehir-merkez',
    where: 'Ana sayfa, Eskişehir ve inovasyon merkezi vizyonu',
    ratio: '21:9',
    kind: 'Geniş panoramik şehir',
  },
  {
    name: 'kapanis',
    where: 'Ana sayfa, kapanış çağrısı',
    ratio: '16:9',
    kind: 'Akşam ışığında şehir',
  },
  {
    name: 'sayfa-girisimler',
    where: 'Girişimler sayfa başı',
    ratio: '21:9',
    kind: 'Çalışan bir ekip ya da ürün',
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
