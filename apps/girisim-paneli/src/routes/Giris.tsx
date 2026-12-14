import { Button, Logo, TextField } from '@topluluk/ui';
import { useState, type FormEvent } from 'react';
import { Navigate } from 'react-router';
import { useAuth } from '../auth/AuthProvider';
import { supabase } from '../lib/supabase';

type Phase = 'idle' | 'sending' | 'sent';

/** E-mail link sign-in. The panel is by invitation, so no account is created here. */
export function Giris() {
  const auth = useAuth();
  const [phase, setPhase] = useState<Phase>('idle');
  const [error, setError] = useState<string>();

  if (auth.status === 'ready') return <Navigate to="/" replace />;

  async function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const email = (
      event.currentTarget.elements.namedItem('email') as HTMLInputElement
    ).value.trim();
    if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email)) {
      setError('Geçerli bir e-posta adresi yaz.');
      return;
    }
    setError(undefined);
    setPhase('sending');
    // The answer is the same whether or not the address is invited.
    await supabase.auth.signInWithOtp({
      email,
      options: { shouldCreateUser: false, emailRedirectTo: window.location.origin },
    });
    setPhase('sent');
  }

  return (
    <main className="mx-auto grid min-h-screen max-w-[440px] content-center gap-24 p-24">
      <Logo size={32} />
      <h1 className="m-0 font-display text-h2 text-ink">Girişim paneli</h1>
      {phase === 'sent' ? (
        <p role="status" className="m-0 text-body-m text-ink">
          Panele davetliysen giriş bağlantısı e-posta adresine gönderildi. Bağlantıya tıklayarak
          devam et.
        </p>
      ) : (
        <form onSubmit={(e) => void onSubmit(e)} noValidate className="grid gap-16">
          <p className="m-0 text-body-m text-ink">
            Panel, Stüdyo'nun davet ettiği girişim ekiplerine açık. Davet edildiğin e-posta adresini
            yaz.
          </p>
          <TextField
            id="email"
            label="E-posta"
            type="email"
            placeholder="ad@girisimin.com"
            error={error}
          />
          <Button type="submit" loading={phase === 'sending'}>
            Giriş bağlantısı gönder
          </Button>
        </form>
      )}
    </main>
  );
}
