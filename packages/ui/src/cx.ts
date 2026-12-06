export function cx(...parts: (string | false | null | undefined)[]): string {
  return parts.filter(Boolean).join(' ');
}

/** 2 px focus ring, 2 px offset, on every interactive element. */
export const FOCUS =
  'focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus-ring';

export const TRANSITION = 'transition-colors duration-(--st-motion-fast) ease-(--st-ease)';
