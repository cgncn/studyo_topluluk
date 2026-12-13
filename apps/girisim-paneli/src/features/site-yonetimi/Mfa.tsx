import { Button } from '@topluluk/ui';
import { useEffect, useId, useState, type FormEvent } from 'react';
import { Field, INPUT } from '../../components/Controls';
import { supabase } from '../../lib/supabase';
import { cleanCode } from './model';

/**
 * Second factor for member actions (task 6.8). First time: scan the QR code with an authenticator
 * app and type the code. Later: only the code. The session then carries aal2.
 */
export function Mfa() {
  const id = useId();
  const [factorId, setFactorId] = useState<string | null>(null);
  const [qr, setQr] = useState<string | null>(null);
  const [secret, setSecret] = useState<string | null>(null);
  const [code, setCode] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    let live = true;
    void (async () => {
      const { data, error: listError } = await supabase.auth.mfa.listFactors();
      if (!live) return;
      if (listError) return setError(listError.message);
      const verified = data.totp.find((f) => f.status === 'verified');
      if (verified) return setFactorId(verified.id);
      const { data: enrolled, error: enrollError } = await supabase.auth.mfa.enroll({
        factorType: 'totp',
        friendlyName: `Stüdyo yönetici ${new Date().toISOString().slice(0, 10)}`,
      });
      if (!live) return;
      if (enrollError) return setError(enrollError.message);
      setFactorId(enrolled.id);
      setQr(enrolled.totp.qr_code);
      setSecret(enrolled.totp.secret);
    })();
    return () => {
      live = false;
    };
  }, []);

  async function submit(e: FormEvent) {
    e.preventDefault();
    const clean = cleanCode(code);
    if (!clean || !factorId) return setError('Uygulamadaki 6 haneli kodu yaz.');
    setBusy(true);
    setError(null);
    const { error: verifyError } = await supabase.auth.mfa.challengeAndVerify({
      factorId,
      code: clean,
    });
    setBusy(false);
    if (verifyError) setError('Kod doğrulanamadı. Yeni kodu yazıp tekrar dene.');
  }

  return (
    <form
      onSubmit={(e) => void submit(e)}
      className="grid max-w-[480px] gap-16 rounded-md border border-line p-24"
    >
      <h2 className="m-0 font-display text-h4 text-ink">İki adımlı doğrulama</h2>
      <p className="m-0 text-body-m text-ink">
        Üyelerle ilgili işlemler ve işlem kaydı için kimliğini bir doğrulama uygulamasıyla onayla.
      </p>
      {qr && (
        <div className="grid gap-8">
          <p className="m-0 text-body-s text-ink">
            Doğrulama uygulamanla bu kodu tara. Tarayamıyorsan anahtarı elle gir:
          </p>
          <img
            src={qr}
            alt="Doğrulama uygulaması için QR kod"
            width={180}
            height={180}
            className="rounded-sm bg-surface"
          />
          {secret && <code className="break-all text-body-s text-ink">{secret}</code>}
        </div>
      )}
      <Field id={id} label="6 haneli kod" error={error ?? undefined}>
        <input
          id={id}
          className={INPUT}
          inputMode="numeric"
          autoComplete="one-time-code"
          value={code}
          onChange={(e) => setCode(e.target.value)}
          aria-invalid={error ? true : undefined}
          aria-describedby={error ? `${id}-msg` : undefined}
        />
      </Field>
      <div>
        <Button type="submit" loading={busy} disabled={!factorId}>
          Doğrula
        </Button>
      </div>
    </form>
  );
}
