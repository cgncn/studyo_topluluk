import { formatDate, formatNumber } from '@topluluk/ui/src/format';
import { Marked } from 'marked';

export { formatDate, formatNumber };

/** DD/MM/YYYY, or an empty string. */
export const date = (value: string | null | undefined): string =>
  (value && formatDate(value)) || '';

const md = new Marked({ gfm: true });
// News is written by the admin, but raw HTML is still dropped: only Markdown reaches the page.
md.use({ renderer: { html: () => '' } });

export const markdown = (text: string | null | undefined): string =>
  text ? (md.parse(text, { async: false }) as string) : '';
