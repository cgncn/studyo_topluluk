import { Badge, EmptyState, Skeleton, formatDate } from '@topluluk/ui';
import { usePanel } from '../../auth/panel';
import { Field, INPUT, PageTitle } from '../../components/Controls';
import { usePanelWrite, useReferrals } from '../../lib/api';
import {
  REFERRAL_STATUS_LABEL,
  REFERRAL_STATUSES,
  referralEffect,
  type ReferralStatus,
} from '../../lib/model';
import { supabase } from '../../lib/supabase';

const safeLink = (url: string | null) => (url && /^https?:\/\//i.test(url) ? url : null);

/**
 * Fırsatlar (task 6.4): only the opportunities Stüdyo forwarded to this startup. The startup
 * records its step; "Başvuracağız" puts the deadline on the roadmap, "Kabul" drafts an achievement.
 */
export function Firsatlar() {
  const { readOnly } = usePanel();
  const list = useReferrals();
  const setStatus = usePanelWrite<{ id: string; status: ReferralStatus }>(
    async ({ id, status }) => await supabase.from('referrals').update({ status }).eq('id', id),
    ['referrals', 'milestones', 'achievements'],
  );

  return (
    <section className="grid gap-24">
      <PageTitle
        title="Fırsatlar"
        lead="Stüdyo ekibinin girişimine uygun bulduğu programlar, çağrılar ve yarışmalar. Durumunu işaretle; Stüdyo ekibi de görür."
      />
      {setStatus.error && (
        <p role="alert" className="m-0 text-body-s text-error">
          {setStatus.error.message}
        </p>
      )}
      {list.isPending ? (
        <Skeleton label="Fırsatlar yükleniyor" lines={4} />
      ) : list.isError ? (
        <EmptyState title="Fırsatlar yüklenemedi">{list.error.message}</EmptyState>
      ) : (list.data ?? []).length === 0 ? (
        <EmptyState title="Henüz fırsat yok">
          Stüdyo ekibi girişimine uygun bir fırsat bulduğunda burada görünür.
        </EmptyState>
      ) : (
        <ul className="m-0 grid list-none gap-16 p-0">
          {(list.data ?? []).map((r) => {
            const link = safeLink(r.link_url);
            return (
              <li key={r.id} className="grid gap-12 rounded-md border border-line p-16">
                <div className="flex flex-wrap items-start justify-between gap-12">
                  <div className="grid gap-4">
                    <h2 className="m-0 text-h4 text-ink">{r.title}</h2>
                    <span className="text-body-s text-ink-muted">
                      {r.deadline_at
                        ? `Son başvuru: ${formatDate(r.deadline_at)}`
                        : 'Son başvuru tarihi yok'}
                    </span>
                  </div>
                  {r.status ? (
                    <Badge
                      tone={
                        r.status === 'accepted'
                          ? 'success'
                          : r.status === 'rejected' || r.status === 'passed'
                            ? 'neutral'
                            : 'info'
                      }
                    >
                      {REFERRAL_STATUS_LABEL[r.status]}
                    </Badge>
                  ) : (
                    <Badge tone="info">Yeni</Badge>
                  )}
                </div>
                {r.summary && (
                  <p className="m-0 whitespace-pre-wrap text-body-m text-ink">{r.summary}</p>
                )}
                {link && (
                  <a
                    href={link}
                    target="_blank"
                    rel="noreferrer noopener"
                    className="text-body-m text-ink underline"
                  >
                    Resmî sayfa
                  </a>
                )}
                <div className="grid max-w-[320px] gap-8">
                  <Field id={`durum-${r.id}`} label="Durumun">
                    <select
                      id={`durum-${r.id}`}
                      value={r.status ?? ''}
                      disabled={readOnly || setStatus.isPending}
                      onChange={(e) =>
                        setStatus.mutate({ id: r.id, status: e.target.value as ReferralStatus })
                      }
                      className={INPUT}
                    >
                      <option value="" disabled>
                        Seç
                      </option>
                      {REFERRAL_STATUSES.map((s) => (
                        <option key={s} value={s}>
                          {REFERRAL_STATUS_LABEL[s]}
                        </option>
                      ))}
                    </select>
                  </Field>
                </div>
                <ul className="m-0 grid list-none gap-4 p-0 text-body-s text-ink-muted">
                  {(['will_apply', 'accepted'] as const).map((s) => (
                    <li key={s}>
                      {REFERRAL_STATUS_LABEL[s]}: {referralEffect(s, Boolean(r.deadline_at))}
                    </li>
                  ))}
                </ul>
              </li>
            );
          })}
        </ul>
      )}
    </section>
  );
}
