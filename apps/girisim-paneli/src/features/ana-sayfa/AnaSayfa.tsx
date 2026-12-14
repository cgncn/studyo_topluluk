import { Card, formatDate } from '@topluluk/ui';
import type { ReactNode } from 'react';
import { Link } from 'react-router';
import { showsStudioBadge } from '../../auth/access';
import { usePanel } from '../../auth/panel';
import { PageTitle } from '../../components/Controls';
import { useAchievements, useKpis, useMilestones, useReferrals } from '../../lib/api';
import { defaultPeriod, istanbulToday, milestoneState, periodLabel } from '../../lib/model';

function Summary({ title, to, children }: { title: string; to: string; children: ReactNode }) {
  return (
    <Card title={title}>
      <div className="grid gap-12 text-body-m text-ink">
        {children}
        <Link to={to} className="text-label text-ink underline">
          Aç
        </Link>
      </div>
    </Card>
  );
}

/** Ana sayfa (task 6.2): what needs attention now, one card per panel screen. */
export function AnaSayfa() {
  const { startup, base } = usePanel();
  const milestones = useMilestones();
  const kpis = useKpis();
  const achievements = useAchievements();
  const referrals = useReferrals();
  const today = istanbulToday();
  const open = (milestones.data ?? []).filter((m) => !m.done_at);
  const overdue = open.filter((m) => milestoneState(m, today) === 'overdue');
  const next = open
    .filter((m) => m.due_date && m.due_date >= today)
    .sort((a, b) => a.due_date!.localeCompare(b.due_date!))[0];
  const expected = defaultPeriod(today);
  const entered = (kpis.data?.measurements ?? []).some((m) => m.period === expected);
  const fresh = (referrals.data ?? []).filter((r) => !r.status).length;
  const onSite = (achievements.data ?? []).filter((a) => a.startup_approved).length;

  return (
    <section className="grid gap-24">
      <PageTitle
        title={`Merhaba, ${startup.name}`}
        lead={
          showsStudioBadge(startup)
            ? 'Stüdyo üyesi girişimsin. Yol haritanı, KPI’larını, başarılarını ve sana yönlendirilen fırsatları buradan yönet.'
            : 'Yol haritanı, KPI’larını, başarılarını ve sana yönlendirilen fırsatları buradan yönet.'
        }
      />
      <div className="grid gap-16 md:grid-cols-2">
        <Summary title="Yol haritası" to={`${base}/yol-haritasi`}>
          {milestones.isPending ? (
            <p className="m-0 text-ink-muted">Yükleniyor</p>
          ) : (
            <>
              {overdue.length > 0 && (
                <p className="m-0 text-error">{overdue.length} adımın tarihi geçti.</p>
              )}
              <p className="m-0">
                {next
                  ? `Sıradaki: ${next.title}, ${formatDate(next.due_date!)}`
                  : open.length > 0
                    ? `${open.length} açık adım var; tarih vermek hatırlatmaları açar.`
                    : 'Açık adım yok.'}
              </p>
            </>
          )}
        </Summary>
        <Summary title="KPI'lar" to={`${base}/kpi`}>
          <p className="m-0">
            {kpis.isPending
              ? 'Yükleniyor'
              : entered
                ? `${periodLabel(expected)} değerleri girildi.`
                : `${periodLabel(expected)} değerlerini bekliyoruz.`}
          </p>
        </Summary>
        <Summary title="Fırsatlar" to={`${base}/firsatlar`}>
          <p className="m-0">
            {referrals.isPending
              ? 'Yükleniyor'
              : fresh > 0
                ? `${fresh} yeni fırsat durumunu bekliyor.`
                : 'Yeni fırsat yok.'}
          </p>
        </Summary>
        <Summary title="Başarılar" to={`${base}/basarilar`}>
          <p className="m-0">
            {achievements.isPending
              ? 'Yükleniyor'
              : `${(achievements.data ?? []).length} başarı, ${onSite} tanesi sitede.`}
          </p>
        </Summary>
      </div>
    </section>
  );
}
