import { lazy, Suspense, useEffect, useState, type ComponentProps } from 'react';

/**
 * Loads a Kuruluş form only when its tab is opened. The panels start hidden, so with
 * client:visible neither React nor the Supabase client is fetched on the Girişimler page until
 * the visitor opens a form tab. Renders nothing on the server (the forms need the browser).
 */
const FikirForm = lazy(() => import('./FikirForm'));
const KurucuForm = lazy(() => import('./KurucuForm'));

type Props =
  | ({ form: 'fikir' } & ComponentProps<typeof FikirForm>)
  | ({ form: 'kurucu' } & ComponentProps<typeof KurucuForm>);

export default function LazyForm(props: Props) {
  const [mounted, setMounted] = useState(false);
  useEffect(() => setMounted(true), []);
  if (!mounted) return null;
  return (
    <Suspense fallback={<p className="m-0 text-body-s text-ink-muted">Form yükleniyor…</p>}>
      {props.form === 'fikir' ? (
        <FikirForm note={props.note} submit={props.submit} />
      ) : (
        <KurucuForm projects={props.projects} note={props.note} submit={props.submit} />
      )}
    </Suspense>
  );
}
