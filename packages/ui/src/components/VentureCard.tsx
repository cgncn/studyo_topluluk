import { cx, FOCUS, TRANSITION } from '../cx';
import type { VentureCardProps } from '../types';
import { StageBadge } from './StageBadge';

export function VentureCard({
  image,
  imageAlt,
  code = 'Venture 001',
  sector = 'Sektör',
  stage = 'research',
  title = 'Girişim adı',
  description = 'Hangi problemi çözdüğü tek cümleyle.',
  endorsement = 'Built by Stüdyo.',
  linkLabel = 'İncele',
}: VentureCardProps) {
  return (
    <article
      className={cx(
        'max-w-[380px] overflow-hidden rounded-md border border-line bg-surface-raised hover:shadow-sm',
        'transition-shadow duration-(--st-motion-fast) ease-(--st-ease)',
      )}
    >
      <div className="grid aspect-video place-items-center bg-surface-tint">
        {image ? (
          <img src={image} alt={imageAlt ?? ''} className="size-full object-cover" />
        ) : (
          <span className="text-caption text-ink-muted">Ürün / prototip görseli 16:9</span>
        )}
      </div>
      <div className="grid gap-8 p-24">
        <div className="flex flex-wrap items-center gap-8 text-caption text-ink-muted">
          <span className="font-mono">{code}</span>
          <span aria-hidden="true">·</span>
          <span>{sector}</span>
          <StageBadge stage={stage} />
        </div>
        <h3 className="m-0 font-display text-h4 text-ink">{title}</h3>
        <p className="m-0 text-body-s text-ink-muted">{description}</p>
        <div className="mt-8 flex items-center justify-between border-t border-line pt-12 text-body-s text-ink-muted">
          <span>{endorsement}</span>
          <a
            href="#"
            onClick={(e) => e.preventDefault()}
            className={cx(
              'font-semibold text-brand no-underline hover:underline hover:underline-offset-4 min-h-[44px] inline-flex items-center',
              TRANSITION,
              FOCUS,
            )}
          >
            {linkLabel} <span aria-hidden="true">&nbsp;→</span>
          </a>
        </div>
      </div>
    </article>
  );
}
