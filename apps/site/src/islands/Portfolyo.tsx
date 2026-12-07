import { Button } from '@topluluk/ui';
import { ImageIcon, Trash2 } from 'lucide-react';
import { useEffect, useState, type FormEvent } from 'react';
import { browserClient } from '../lib/browser';
import {
  FOUNDING_ERRORS,
  MAX_PORTFOLIO_IMAGE,
  PORTFOLIO_TYPES,
  portfolioItemSchema,
  storagePath,
} from '../lib/founding';
import { INPUT, Input, TextArea, dbMessage } from './fields';
import { firstErrors } from './founding';

interface PortfolioItem {
  id: string;
  title: string;
  description: string | null;
  url: string | null;
  image_path: string | null;
}

const LINK = /^https?:\/\/[^\s/]+\.[^\s]+$/i;

/**
 * A member's works (tasks 4B.7, 4B.8): image cards on the profile and in the founder application.
 * Images sit in the private "portfolio" bucket and are shown with short signed links; only the
 * member and, through the founder application, the Stüdyo team see them.
 */
export default function Portfolyo({
  uid,
  headingLevel = 'h3',
}: {
  uid: string;
  headingLevel?: 'h2' | 'h3';
}) {
  const db = browserClient();
  const [items, setItems] = useState<PortfolioItem[]>([]);
  const [images, setImages] = useState<Record<string, string>>({});
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [failure, setFailure] = useState<string | null>(null);
  const [sending, setSending] = useState(false);
  const Heading = headingLevel;

  useEffect(() => {
    void db
      .from('portfolio_items')
      .select('id, title, description, url, image_path')
      .order('sort')
      .order('created_at')
      .then(({ data }) => setItems((data as PortfolioItem[] | null) ?? []));
  }, [db]);

  useEffect(() => {
    const paths = items.map((i) => i.image_path).filter((p): p is string => !!p && !images[p]);
    if (paths.length === 0) return;
    void db.storage
      .from('portfolio')
      .createSignedUrls(paths, 3600)
      .then(({ data }) => {
        const next: Record<string, string> = {};
        for (const d of data ?? []) if (d.path && d.signedUrl) next[d.path] = d.signedUrl;
        setImages((old) => ({ ...old, ...next }));
      });
  }, [db, items, images]);

  const add = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setFailure(null);
    const form = event.currentTarget;
    const data = new FormData(form);
    const parsed = portfolioItemSchema.safeParse({
      title: String(data.get('p_title') ?? ''),
      description: String(data.get('p_description') ?? ''),
      url: String(data.get('p_url') ?? ''),
    });
    const image = data.get('p_image');
    const file = image instanceof File && image.size > 0 ? image : null;
    const next = parsed.success ? {} : firstErrors(parsed.error.issues);
    if (file && !PORTFOLIO_TYPES.includes(file.type))
      next.image = 'Görsel JPEG, PNG ya da WebP olabilir.';
    else if (file && file.size > MAX_PORTFOLIO_IMAGE) next.image = 'Görsel en fazla 2 MB olabilir.';
    if (!parsed.success || next.image) {
      setErrors(next);
      return;
    }
    setErrors({});
    setSending(true);
    let image_path: string | null = null;
    if (file) {
      const path = storagePath(uid, 'is', file.type.split('/')[1] ?? 'jpg');
      const { error } = await db.storage
        .from('portfolio')
        .upload(path, file, { contentType: file.type });
      if (error) {
        setSending(false);
        setFailure('Görsel yüklenemedi. Bağlantını kontrol edip yeniden dene.');
        return;
      }
      image_path = path;
    }
    const { data: row, error } = await db
      .from('portfolio_items')
      .insert({
        title: parsed.data.title,
        description: parsed.data.description || null,
        url: parsed.data.url || null,
        image_path,
        sort: items.length,
      })
      .select('id, title, description, url, image_path')
      .single();
    setSending(false);
    if (error) {
      setFailure(dbMessage(error.message, FOUNDING_ERRORS));
      return;
    }
    setItems([...items, row as PortfolioItem]);
    form.reset();
  };

  const remove = async (item: PortfolioItem) => {
    const { error } = await db.from('portfolio_items').delete().eq('id', item.id);
    if (error) {
      setFailure('Silinemedi. Yeniden dene.');
      return;
    }
    if (item.image_path) void db.storage.from('portfolio').remove([item.image_path]);
    setItems(items.filter((i) => i.id !== item.id));
  };

  return (
    <section aria-labelledby="portfolyo-baslik" className="grid gap-16">
      <Heading id="portfolyo-baslik" className="m-0 font-display text-h4 text-ink">
        İşlerin
      </Heading>
      {items.length > 0 && (
        <ul className="m-0 grid list-none gap-16 p-0 tablet:grid-cols-2">
          {items.map((item) => {
            const src = item.image_path ? images[item.image_path] : undefined;
            const link = item.url && LINK.test(item.url) ? item.url : null;
            return (
              <li
                key={item.id}
                className="grid content-start overflow-hidden rounded-md border border-line bg-surface"
              >
                <div className="aspect-[4/3] bg-surface-subtle">
                  {src ? (
                    <img src={src} alt="" className="h-full w-full object-cover" loading="lazy" />
                  ) : (
                    <span className="flex h-full w-full items-center justify-center text-ink-muted">
                      <ImageIcon aria-hidden="true" size={28} strokeWidth={1.5} />
                    </span>
                  )}
                </div>
                <div className="flex items-start justify-between gap-12 p-16">
                  <div className="grid min-w-0 gap-4">
                    <span className="text-body-m font-semibold text-ink">{item.title}</span>
                    {item.description && (
                      <span className="text-body-s text-ink-muted">{item.description}</span>
                    )}
                    {link && (
                      <a
                        href={link}
                        rel="noopener"
                        target="_blank"
                        className="truncate text-body-s"
                      >
                        {link.replace(/^https?:\/\//, '')}
                      </a>
                    )}
                  </div>
                  <button
                    type="button"
                    onClick={() => void remove(item)}
                    aria-label={`${item.title} işini sil`}
                    className="inline-flex min-h-[44px] min-w-[44px] flex-none cursor-pointer items-center justify-center rounded-sm border-0 bg-transparent text-ink-muted hover:text-ink"
                  >
                    <Trash2 aria-hidden="true" size={18} strokeWidth={1.75} />
                  </button>
                </div>
              </li>
            );
          })}
        </ul>
      )}
      <form noValidate onSubmit={add} className="grid gap-16" aria-label="İş ekle">
        <Input id="p_title" label="İşin adı" error={errors.title} />
        <Input
          id="p_url"
          label="Bağlantı (isteğe bağlı)"
          type="url"
          placeholder="https://"
          error={errors.url}
        />
        <TextArea
          id="p_description"
          label="Kısa açıklama (isteğe bağlı)"
          error={errors.description}
        />
        <div className="grid gap-8">
          <label htmlFor="p_image" className="text-label text-ink">
            Görsel (isteğe bağlı; JPEG, PNG ya da WebP, en fazla 2 MB)
          </label>
          <input
            id="p_image"
            name="p_image"
            type="file"
            accept="image/jpeg,image/png,image/webp"
            aria-invalid={errors.image ? true : undefined}
            aria-describedby={errors.image ? 'p_image-error' : undefined}
            className={`${INPUT} py-12`}
          />
          {errors.image && (
            <p id="p_image-error" className="m-0 text-caption text-error">
              {errors.image}
            </p>
          )}
        </div>
        {failure && (
          <p role="alert" className="m-0 rounded-sm bg-error-bg p-12 text-body-s text-error">
            {failure}
          </p>
        )}
        <div>
          <Button type="submit" variant="secondary" loading={sending}>
            İşi ekle
          </Button>
        </div>
      </form>
    </section>
  );
}
