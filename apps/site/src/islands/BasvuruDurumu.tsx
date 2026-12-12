import { Button } from '@topluluk/ui';
import { STATUS_LABEL } from '@topluluk/shared';
import { useEffect, useState, type FormEvent } from 'react';
import { browserClient } from '../lib/browser';
import { EkSorular } from './EkSorular';
import { Input } from './fields';
import { withErrorBoundary } from './ErrorBoundary';

/** Looks a tracking code up and shows the status name and any open questions from the team. */
function BasvuruDurumu() {
  const [code, setCode] = useState('');
  const [result, setResult] = useState<{ status: string | null; code: string } | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  const look = async (value: string) => {
    const trimmed = value.trim().toLowerCase();
    if (!/^[0-9a-f]{12}$/.test(trimmed)) {
      setError('Takip kodu 12 karakterdir (rakam ve a-f harfleri).');
      setResult(null);
      return;
    }
    setError(null);
    setBusy(true);
    const { data, error: e } = await browserClient().rpc('application_status_by_code', {
      p_code: trimmed,
    });
    setBusy(false);
    if (e) setError('Sorgulanamadı. Yeniden dene.');
    else setResult({ status: (data as string | null) ?? null, code: trimmed });
  };

  useEffect(() => {
    const initial = new URLSearchParams(window.location.search).get('kod');
    if (initial) {
      setCode(initial);
      void look(initial);
    }
  }, []);

  const submit = (e: FormEvent) => {
    e.preventDefault();
    void look(code);
  };

  return (
    <div className="grid gap-20">
      <form
        onSubmit={submit}
        noValidate
        className="grid max-w-[420px] gap-16"
        aria-label="Başvuru durumu sorgulama"
      >
        <Input
          id="kod"
          label="Takip kodu"
          value={code}
          onChange={(e) => setCode(e.target.value)}
          autoComplete="off"
          spellCheck={false}
          className="min-h-[48px] w-full rounded-sm border border-line-strong bg-surface px-16 font-mono text-body-m text-ink"
          error={error ?? undefined}
        />
        <div>
          <Button type="submit" variant="glass" loading={busy}>
            Sorgula
          </Button>
        </div>
      </form>
      <div role="status" aria-live="polite">
        {result &&
          (result.status ? (
            <p className="m-0 text-body-l">
              Başvuru durumu: <strong>{STATUS_LABEL[result.status] ?? result.status}</strong>
            </p>
          ) : (
            <p className="m-0 text-body-m text-ink-muted">Bu koda ait bir başvuru bulunamadı.</p>
          ))}
      </div>
      {result?.status && <EkSorular key={result.code} code={result.code} />}
    </div>
  );
}

export default withErrorBoundary(BasvuruDurumu);
