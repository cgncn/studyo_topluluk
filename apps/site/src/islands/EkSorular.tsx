import { Button } from '@topluluk/ui';
import { formatDate } from '@topluluk/ui/src/format';
import { CheckCircle2, MessageCircleQuestion } from 'lucide-react';
import { useEffect, useState, type FormEvent } from 'react';
import { browserClient } from '../lib/browser';
import { INPUT, dbMessage } from './fields';

/**
 * Ek bilgi (Çağan, 12/12/2026): the one or two questions the team sent about a submission. The
 * person answers only these, once, instead of filling a long form again. An applicant without an
 * account reaches them with the tracking code; a member sees their own on the profile.
 */
interface FollowUp {
  id: string;
  questions: string[];
  asked_at: string;
  about?: string;
}

const ERRORS: Record<string, string> = {
  answers_needed: 'Her soruya kısa da olsa bir yanıt yaz.',
  follow_up_closed: 'Bu sorular artık yanıtlanamıyor.',
};

function One({ item, code, onDone }: { item: FollowUp; code?: string; onDone: () => void }) {
  const [answers, setAnswers] = useState<string[]>(item.questions.map(() => ''));
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    if (answers.some((a) => a.trim().length === 0)) {
      setError(ERRORS.answers_needed!);
      return;
    }
    setBusy(true);
    const { error: err } = await browserClient().rpc('answer_follow_up', {
      p_id: item.id,
      p_answers: answers.map((a) => a.trim()),
      p_code: code ?? null,
    });
    setBusy(false);
    if (err) setError(dbMessage(err.message, ERRORS));
    else onDone();
  };

  return (
    <form
      onSubmit={submit}
      noValidate
      className="glass glass-card grid gap-16 p-24"
      aria-label="Ek sorular"
    >
      <p className="m-0 flex items-center gap-8 text-body-s text-ink-muted">
        <MessageCircleQuestion aria-hidden="true" size={18} strokeWidth={1.75} />
        {item.about ? `${item.about} · ` : ''}
        {formatDate(item.asked_at) ?? ''}
      </p>
      {item.questions.map((q, i) => (
        <div key={i} className="grid gap-8">
          <label htmlFor={`${item.id}-${i}`} className="text-body-m font-semibold text-ink">
            {q}
          </label>
          <textarea
            id={`${item.id}-${i}`}
            value={answers[i]}
            maxLength={2000}
            onChange={(e) =>
              setAnswers((prev) => prev.map((a, j) => (j === i ? e.target.value : a)))
            }
            className={`${INPUT} min-h-[96px] resize-y py-12`}
          />
        </div>
      ))}
      {error && (
        <p role="alert" className="m-0 rounded-sm bg-error-bg p-12 text-body-s text-error">
          {error}
        </p>
      )}
      <div>
        <Button type="submit" variant="glass" loading={busy}>
          Yanıtları gönder
        </Button>
      </div>
    </form>
  );
}

/** Questions for one application (code) or for all of the signed-in member's submissions. */
export function EkSorular({ code }: { code?: string }) {
  const [items, setItems] = useState<FollowUp[] | null>(null);
  const [sent, setSent] = useState(0);

  useEffect(() => {
    const db = browserClient();
    const query = code ? db.rpc('follow_ups_by_code', { p_code: code }) : db.rpc('my_follow_ups');
    void query.then(({ data }) => setItems((data ?? []) as FollowUp[]));
  }, [code]);

  if (!items || (items.length === 0 && sent === 0)) return null;
  return (
    <section aria-labelledby="ek-sorular-baslik" className="grid gap-12">
      <h2 id="ek-sorular-baslik" className="m-0 font-display text-h3 text-ink">
        Ekipten sorular
      </h2>
      {items.length > 0 && (
        <p className="m-0 text-body-m text-ink-muted">
          Başvurunu değerlendirebilmemiz için yalnızca bunları yanıtlaman yeterli.
        </p>
      )}
      {items.map((item) => (
        <One
          key={item.id}
          item={item}
          code={code}
          onDone={() => {
            setItems((prev) => (prev ?? []).filter((x) => x.id !== item.id));
            setSent((n) => n + 1);
          }}
        />
      ))}
      {sent > 0 && items.length === 0 && (
        <p role="status" className="m-0 flex items-center gap-8 text-body-m text-ink">
          <CheckCircle2 aria-hidden="true" size={20} strokeWidth={1.75} /> Teşekkürler, yanıtların
          ekibe ulaştı.
        </p>
      )}
    </section>
  );
}
