import { useEffect, useState } from 'react';
import { browserClient } from '../lib/browser';
import { formatDate } from '@topluluk/ui/src/format';
import { STATUS_LABEL } from '../lib/founding';
import { EkSorular } from './EkSorular';
import { useSession } from './founding';
import { withErrorBoundary } from './ErrorBoundary';

interface Row {
  id: string;
  label: string;
  status: string;
  created_at: string;
}

/** Profile: the member's own ideas and founder application with the status Yönetim sent back. */
function Basvurularim() {
  const session = useSession();
  const [rows, setRows] = useState<Row[] | null>(null);

  useEffect(() => {
    if (!session) return;
    const db = browserClient();
    void Promise.all([
      db
        .from('idea_submissions')
        .select('id, title, status, created_at')
        .order('created_at', { ascending: false }),
      db.from('founder_applications').select('id, status, created_at'),
    ]).then(([ideas, apps]) =>
      setRows([
        ...((apps.data ?? []) as Omit<Row, 'label'>[]).map((a) => ({
          ...a,
          label: 'Kurucu başvurusu',
        })),
        ...((ideas.data ?? []) as (Omit<Row, 'label'> & { title: string })[]).map((i) => ({
          id: i.id,
          label: `Fikir: ${i.title}`,
          status: i.status,
          created_at: i.created_at,
        })),
      ]),
    );
  }, [session]);

  if (!session || rows === null) return null;
  return (
    <>
      {rows.length > 0 && <EkSorular />}
      <section id="basvurularim" aria-labelledby="basvurularim-baslik" className="grid gap-12">
        <h2 id="basvurularim-baslik" className="m-0 font-display text-h3 text-ink">
          Başvurularım
        </h2>
        {rows.length === 0 ? (
          <p className="m-0 text-body-m text-ink-muted">
            Henüz bir fikir ya da kurucu başvurusu göndermedin.{' '}
            <a href="/fikrini-getir">Fikrini getir</a>.
          </p>
        ) : (
          <ul className="m-0 grid list-none gap-8 p-0">
            {rows.map((r) => (
              <li
                key={r.id}
                className="flex flex-wrap items-center justify-between gap-12 rounded-sm border border-line p-16"
              >
                <span className="text-body-m text-ink">{r.label}</span>
                <span className="text-body-s text-ink-muted">
                  {formatDate(r.created_at) ?? ''} ·{' '}
                  <strong className="font-semibold text-ink">
                    {STATUS_LABEL[r.status] ?? r.status}
                  </strong>
                </span>
              </li>
            ))}
          </ul>
        )}
      </section>
    </>
  );
}

export default withErrorBoundary(Basvurularim);
