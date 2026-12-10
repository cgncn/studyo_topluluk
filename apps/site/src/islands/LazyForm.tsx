import { withErrorBoundary } from './ErrorBoundary';
import { lazy, Suspense, useEffect, useState, type ComponentProps } from 'react';

/**
 * Loads a Kuruluş form in the browser only (the forms need the Supabase client), keeping React
 * and the form code out of the first paint. Renders nothing on the server.
 */
const FikirForm = lazy(() => import('./FikirForm'));
const KurucuForm = lazy(() => import('./KurucuForm'));

type Props =
  | ({ form: 'fikir' } & ComponentProps<typeof FikirForm>)
  | ({ form: 'kurucu' } & ComponentProps<typeof KurucuForm>);

function LazyForm(props: Props) {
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

export default withErrorBoundary(LazyForm);
