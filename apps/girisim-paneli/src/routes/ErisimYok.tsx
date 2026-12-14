import { Button, Logo } from '@topluluk/ui';
import { supabase } from '../lib/supabase';

const TEXT = {
  'not-invited':
    'Bu hesap bir girişim paneline davetli değil. Panel, Stüdyo üyesi ve onaylı bağımsız girişimlerin ekiplerine açıktır.',
  suspended: 'Bu hesap askıya alındı. Bir yanlışlık olduğunu düşünüyorsan bize yaz.',
  'panel-closed': 'Girişiminin paneli şu an kapalı. Sorunun varsa Stüdyo ekibine yaz.',
} as const;

export function ErisimYok({
  email,
  reason,
}: {
  email: string | undefined;
  reason: keyof typeof TEXT;
}) {
  return (
    <main className="mx-auto grid min-h-screen max-w-[520px] content-center gap-24 p-24">
      <Logo size={32} />
      <h1 className="m-0 font-display text-h2 text-ink">Panele erişimin yok</h1>
      <p className="m-0 text-body-m text-ink">{TEXT[reason]}</p>
      {email && <p className="m-0 text-body-s text-ink-muted">Giriş yapılan adres: {email}</p>}
      <div>
        <Button variant="secondary" onClick={() => void supabase.auth.signOut()}>
          Çıkış yap
        </Button>
      </div>
    </main>
  );
}
