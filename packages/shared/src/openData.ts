/**
 * The open data files (task 4.5). Each one is a public_* view read with the publishable key; the
 * export script writes JSON and CSV for it and the Açık veri page describes it. Columns are listed
 * explicitly: a column added to a view is not published until it is described here.
 */
export interface OpenDataset {
  file: string;
  view: string;
  title: string;
  description: string;
  order: string;
  columns: { name: string; description: string }[];
}

export const OPEN_DATASETS: readonly OpenDataset[] = [
  {
    file: 'girisimler',
    view: 'public_startups',
    title: 'Girişim haritası',
    description: 'Girişim haritasında yayınlanan girişimler.',
    order: 'name',
    columns: [
      { name: 'id', description: 'Kaydın kalıcı kimliği' },
      { name: 'name', description: 'Girişimin adı' },
      { name: 'sector', description: 'Sektör' },
      { name: 'address', description: 'İş adresi' },
      { name: 'lat', description: 'Enlem (WGS 84)' },
      { name: 'lng', description: 'Boylam (WGS 84)' },
      { name: 'website', description: 'Web sitesi' },
      { name: 'contact_email', description: 'Kurumsal iletişim adresi' },
      { name: 'studio_member', description: 'Stüdyo üyesi mi (true/false)' },
      { name: 'updated_at', description: 'Son güncelleme zamanı (ISO 8601, UTC)' },
    ],
  },
  {
    file: 'etkinlikler',
    view: 'public_events',
    title: 'Etkinlikler',
    description: 'Etkinlikler, yarışmalar ve katılımcı sayıları.',
    order: 'starts_at',
    columns: [
      { name: 'id', description: 'Kaydın kalıcı kimliği' },
      { name: 'type', description: 'Tür (event, competition, workshop vb.)' },
      { name: 'title', description: 'Başlık' },
      { name: 'starts_at', description: 'Başlangıç (ISO 8601, UTC)' },
      { name: 'ends_at', description: 'Bitiş (ISO 8601, UTC)' },
      { name: 'venue', description: 'Yer' },
      { name: 'participant_count', description: 'Katılımcı sayısı' },
      { name: 'updated_at', description: 'Son güncelleme zamanı (ISO 8601, UTC)' },
    ],
  },
  {
    file: 'projeler',
    view: 'public_projects',
    title: 'Projeler',
    description: 'Stüdyoda yürüyen projeler.',
    order: 'name',
    columns: [
      { name: 'id', description: 'Kaydın kalıcı kimliği' },
      { name: 'name', description: 'Proje adı' },
      { name: 'sector', description: 'Sektör' },
      { name: 'stage', description: 'Aşama' },
      { name: 'team_size', description: 'Ekip büyüklüğü' },
      { name: 'repo_url', description: 'Kaynak kod deposu' },
      { name: 'updated_at', description: 'Son güncelleme zamanı (ISO 8601, UTC)' },
    ],
  },
  {
    file: 'sayaclar',
    view: 'public_counters',
    title: 'Sayaçlar',
    description: 'Ana sayfadaki sayaçların değerleri.',
    order: 'metric',
    columns: [
      {
        name: 'metric',
        description: 'Ölçü (members, events, participants, applications, projects)',
      },
      { name: 'value', description: 'Değer' },
    ],
  },
  {
    file: 'aylik-basvurular',
    view: 'public_application_counts',
    title: 'Aylık başvuru sayıları',
    description: 'Aylara göre girişim başvurusu sayısı. Başvuru içeriği yayınlanmaz.',
    order: 'month',
    columns: [
      { name: 'month', description: 'Ay (YYYY-AA, İstanbul saati)' },
      { name: 'applications', description: 'Başvuru sayısı' },
    ],
  },
];

/** Column names that must never appear in an open data file. */
export const FORBIDDEN_COLUMNS = [
  'applicant_name',
  'email',
  'phone',
  'full_name',
  'first_name',
  'last_name',
  'user_id',
  'created_by',
  'yonetim_id',
  'yonetim_org_id',
  'payload',
] as const;

export const DATA_LICENSE = {
  name: 'Creative Commons Atıf 4.0 Uluslararası (CC BY 4.0)',
  url: 'https://creativecommons.org/licenses/by/4.0/deed.tr',
};
