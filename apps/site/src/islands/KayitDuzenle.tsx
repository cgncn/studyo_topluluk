import type { Session } from '@supabase/supabase-js';
import { SUBMIT_ERRORS, listingChangeSchema, ownerDomains, ownsListing } from '@topluluk/shared';
import { MailCheck } from 'lucide-react';
import { useEffect, useState } from 'react';
import { browserClient } from '../lib/browser';
import { accountHref } from '../lib/next';
import { dbMessage } from './fields';
import { useSession } from './founding';
import { withErrorBoundary } from './ErrorBoundary';
import { Choices, FIELD, Field, Flow, type Step } from './onboarding/Flow';

/**
 * Updating or removing a map listing (12/12/2026). Only someone signed in with an address on the
 * listing's own domain (or its exact contact address) can ask; the database checks it again.
 * The sign-in link goes to that corporate address, so nobody can remove someone else's startup.
 */
interface Listing {
  id: string;
  name: string;
  website: string | null;
  contact_email: string | null;
}

interface State {
  action: string;
  sector: string;
  address: string;
  website: string;
  contact_email: string;
  note: string;
}

const ACTIONS = [
  {
    value: 'update',
    label: 'Bilgilerimi güncelle',
    description: 'Adres, sektör, web sitesi ya da e-posta.',
  },
  {
    value: 'remove',
    label: 'Kaydımı haritadan kaldır',
    description: 'Ekibimiz kontrol edip kaldırır.',
  },
];

function OwnerHint({ listing }: { listing: Listing }) {
  const { domains, exact } = ownerDomains(listing);
  if (domains.length > 0)
    return (
      <p className="m-0 text-body-m">
        Bu kaydı yalnızca{' '}
        {domains.map((d, i) => (
          <span key={d}>
            {i > 0 && ' ya da '}
            <strong>@{d}</strong>
          </span>
        ))}{' '}
        uzantılı bir e-postayla değiştirebilirsin. Giriş bağlantısını o adrese göndeririz.
      </p>
    );
  if (exact)
    return (
      <p className="m-0 text-body-m">
        Bu kaydı yalnızca kayıttaki e-posta adresiyle değiştirebilirsin. Giriş bağlantısını o adrese
        göndeririz.
      </p>
    );
  return null;
}

function Gate({ listing, session }: { listing: Listing; session: Session | null }) {
  const { domains, exact } = ownerDomains(listing);
  const here = `${location.pathname}${location.search}`;
  if (domains.length === 0 && !exact)
    return (
      <p className="m-0 text-body-m">
        Bu kayıtta web sitesi ya da kurumsal e-posta olmadığı için sahipliği doğrulayamıyoruz.
        Girişimini web siten ve kurumsal e-postanla{' '}
        <a href="/girisimler/kayit" className="underline underline-offset-4">
          yeniden ekle
        </a>
        ; ekibimiz eski kaydı onunla birleştirir.
      </p>
    );
  return (
    <div className="grid gap-16">
      <OwnerHint listing={listing} />
      {session && (
        <p className="m-0 text-body-s text-ink-muted">
          Şu an <strong>{session.user.email}</strong> ile girişlisin; bu adres kayıtla eşleşmiyor.
        </p>
      )}
      <a
        href={accountHref(here, false)}
        onClick={async (e) => {
          if (!session) return;
          e.preventDefault();
          await browserClient().auth.signOut();
          location.href = accountHref(here, false);
        }}
        className="glass-btn justify-self-start"
      >
        <MailCheck aria-hidden="true" size={18} strokeWidth={1.75} />
        Kurumsal e-postamla devam et
      </a>
    </div>
  );
}

function KayitDuzenle({ listings }: { listings: Listing[] }) {
  const session = useSession();
  const [listingId, setListingId] = useState('');
  const [code, setCode] = useState<string | null>(null);
  const [s, setS] = useState<State>({
    action: '',
    sector: '',
    address: '',
    website: '',
    contact_email: '',
    note: '',
  });
  const set = (patch: Partial<State>) => setS((prev) => ({ ...prev, ...patch }));

  useEffect(() => {
    const p = new URLSearchParams(location.search);
    const id = p.get('kayit');
    if (id && listings.some((l) => l.id === id)) setListingId(id);
    const islem = p.get('islem');
    if (islem === 'update' || islem === 'remove') set({ action: islem });
  }, [listings]);

  const listing = listings.find((l) => l.id === listingId);

  if (!listing)
    return (
      <div className="grid gap-12">
        <h2 id="kayit-sec" className="m-0 font-display text-h2">
          Hangi kayıt senin?
        </h2>
        <label htmlFor="kayit" className="sr-only">
          Kayıt
        </label>
        <select
          id="kayit"
          className={FIELD}
          value=""
          onChange={(e) => {
            setListingId(e.target.value);
            const url = new URL(location.href);
            url.searchParams.set('kayit', e.target.value);
            history.replaceState(null, '', url);
          }}
        >
          <option value="">Seç</option>
          {listings.map((l) => (
            <option key={l.id} value={l.id}>
              {l.name}
            </option>
          ))}
        </select>
      </div>
    );

  if (session === undefined) return <p className="m-0 text-ink-muted">Yükleniyor…</p>;

  const header = <p className="m-0 font-display text-h3">{listing.name}</p>;

  if (!session || !ownsListing(session.user.email, listing))
    return (
      <div className="grid gap-16">
        {header}
        <Gate listing={listing} session={session} />
      </div>
    );

  const steps: Step<State>[] = [
    {
      id: 'islem',
      question: 'Ne yapmak istiyorsun?',
      check: (st) => (st.action ? null : 'Birini seç.'),
      render: (st) => (
        <Choices
          name="action"
          labelledBy="soru-islem"
          options={ACTIONS}
          value={st.action}
          onChange={(v) => set({ action: v as string })}
        />
      ),
    },
    {
      id: 'ayrinti',
      question: s.action === 'remove' ? 'Kaldırmadan önce' : 'Neyi değiştirelim?',
      lead:
        s.action === 'remove'
          ? 'İstersen nedenini yaz; zorunlu değil.'
          : 'Yalnızca değişecek alanları doldur.',
      check: (st) => {
        const r = listingChangeSchema.safeParse(st);
        if (!r.success) return r.error.issues[0]?.message ?? 'Bir alanı düzelt.';
        if (st.action === 'update' && Object.keys(r.data).length === 0)
          return 'En az bir alanı doldur.';
        return null;
      },
      render: (st) =>
        st.action === 'remove' ? (
          <Field
            id="note"
            label="Kaldırma nedeni (isteğe bağlı)"
            multiline
            rows={3}
            value={st.note}
            onChange={(e) => set({ note: e.target.value })}
            maxLength={1000}
          />
        ) : (
          <>
            <Field
              id="address"
              label="Adres"
              value={st.address}
              onChange={(e) => set({ address: e.target.value })}
              maxLength={300}
            />
            <Field
              id="sector"
              label="Sektör"
              value={st.sector}
              onChange={(e) => set({ sector: e.target.value })}
              maxLength={120}
            />
            <Field
              id="website"
              label="Web sitesi"
              type="url"
              placeholder="https://"
              value={st.website}
              onChange={(e) => set({ website: e.target.value })}
              maxLength={300}
            />
            <Field
              id="contact_email"
              label="Kurumsal e-posta"
              type="email"
              value={st.contact_email}
              onChange={(e) => set({ contact_email: e.target.value })}
              maxLength={320}
            />
            <Field
              id="note"
              label="Not (isteğe bağlı)"
              value={st.note}
              onChange={(e) => set({ note: e.target.value })}
              maxLength={1000}
            />
          </>
        ),
    },
  ];

  const submit = async (): Promise<string | null> => {
    const r = listingChangeSchema.safeParse(s);
    if (!r.success) return r.error.issues[0]?.message ?? 'Bir alanı düzelt.';
    const payload = s.action === 'remove' ? { note: r.data.note } : r.data;
    const { data, error } = await browserClient().rpc('submit_listing_change', {
      p_listing_id: listing.id,
      p_action: s.action,
      p_payload: payload,
    });
    if (error) return dbMessage(error.message, SUBMIT_ERRORS);
    setCode(String(data));
    return null;
  };

  return (
    <div className="grid gap-16">
      {header}
      <Flow
        label="Harita kaydını değiştir"
        steps={steps}
        state={s}
        submitLabel={s.action === 'remove' ? 'Kaldırılmasını iste' : 'Güncellemeyi gönder'}
        onSubmit={submit}
        done={
          <>
            <p className="m-0 font-display text-h3">İsteğin alındı.</p>
            <p className="m-0 text-body-m">Ekibimiz kontrol ettikten sonra haritaya yansır.</p>
            {code && (
              <p className="m-0 text-body-s text-ink-muted">
                Takip kodun: <strong className="font-mono tracking-[0.08em]">{code}</strong>.
              </p>
            )}
          </>
        }
      />
    </div>
  );
}

export default withErrorBoundary(KayitDuzenle);
