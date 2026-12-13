// Turkish e-mails of the startup panel reminders (task 6.3). Pure, tested with Vitest.

export interface DueReminder {
  key: string;
  email: string;
  kind: 'kpi' | 'milestone';
  startup_name: string;
  title: string | null;
  due_date: string | null;
}

export interface Email {
  to: string;
  subject: string;
  text: string;
  html: string;
}

const MONTHS = [
  'Ocak',
  'Şubat',
  'Mart',
  'Nisan',
  'Mayıs',
  'Haziran',
  'Temmuz',
  'Ağustos',
  'Eylül',
  'Ekim',
  'Kasım',
  'Aralık',
];

/** YYYY-MM-DD as DD/MM/YYYY. */
export const dayText = (iso: string) => iso.split('-').reverse().join('/');

const escapeHtml = (s: string) => s.replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);

/** `today` is the Istanbul calendar day the run is for (YYYY-MM-DD). */
export function buildEmail(r: DueReminder, panelUrl: string, today: string): Email {
  const panel = panelUrl.replace(/\/$/, '');
  let subject: string;
  let lines: string[];
  let link: string;
  if (r.kind === 'kpi') {
    const [y, m] = today.split('-').map(Number) as [number, number];
    const prev = m === 1 ? `${MONTHS[11]} ${y - 1}` : `${MONTHS[m - 2]} ${y}`;
    subject = `${r.startup_name}: ${prev} KPI'larını girme zamanı`;
    lines = [
      'Merhaba,',
      `${prev} ayı bitti. ${r.startup_name} için bu ayın KPI değerlerini girişim panelinden girebilirsin.`,
    ];
    link = `${panel}/kpi`;
  } else {
    const days = Math.round(
      (Date.parse(`${r.due_date}T00:00:00Z`) - Date.parse(`${today}T00:00:00Z`)) / 86_400_000,
    );
    const when = days <= 1 ? 'yarın' : `${days} gün sonra`;
    subject = `${r.startup_name}: “${r.title}” adımının tarihi ${when}`;
    lines = [
      'Merhaba,',
      `Yol haritandaki “${r.title}” adımının tarihi ${dayText(r.due_date!)} (${when}). Tamamladıysan panelden işaretleyebilir, gerekiyorsa tarihini değiştirebilirsin.`,
    ];
    link = `${panel}/yol-haritasi`;
  }
  const footer = 'Bu e-postayı Stüdyo girişim panelindeki hatırlatmalar için aldın.';
  const text = [...lines, '', `Panele git: ${link}`, '', footer].join('\n');
  const html = [
    ...lines.map((l) => `<p>${escapeHtml(l)}</p>`),
    `<p><a href="${escapeHtml(link)}">Panele git</a></p>`,
    `<p style="color:#666;font-size:12px">${escapeHtml(footer)}</p>`,
  ].join('\n');
  return { to: r.email, subject, text, html };
}

/** The Istanbul calendar day of an instant, as YYYY-MM-DD. */
export function istanbulDay(now: Date): string {
  return new Intl.DateTimeFormat('en-CA', {
    timeZone: 'Europe/Istanbul',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  }).format(now);
}
