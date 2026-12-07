import js from '@eslint/js';
import astro from 'eslint-plugin-astro';
import globals from 'globals';
import tseslint from 'typescript-eslint';

const HEX = '(^|[^\\w&])#([0-9a-fA-F]{8}|[0-9a-fA-F]{6}|[0-9a-fA-F]{3,4})(?![\\w-])';
const COLOR_FN = '\\b(rgb|rgba|hsl|hsla|hwb|lab|lch|oklab|oklch)\\(';
const MARK_CLASS = '(^|[^\\w-])((\\w+:)*)(text|bg|border)-mark(?![\\w-])';

const noRawColor = (pattern, message) => [
  { selector: `Literal[value=/${pattern}/]`, message },
  { selector: `TemplateElement[value.raw=/${pattern}/]`, message },
];

/** App and UI code takes colours from packages/design-tokens only. */
const colourRules = {
  files: ['apps/**/*.{js,jsx,ts,tsx,astro}', 'packages/ui/**/*.{js,jsx,ts,tsx}'],
  ignores: ['**/*.test.*', '**/*.spec.*'],
  rules: {
    'no-restricted-syntax': [
      'error',
      ...noRawColor(HEX, 'Raw HEX colour: use a token from packages/design-tokens.'),
      ...noRawColor(COLOR_FN, 'Raw colour function: use a token from packages/design-tokens.'),
      ...noRawColor(
        MARK_CLASS,
        'mark (vermilion) is only for the handprint, the focus ring and one chart accent; never text or button colour.',
      ),
    ],
  },
};

export default tseslint.config(
  {
    ignores: ['**/node_modules/**', '**/dist/**', '**/.astro/**', 'supabase/.temp/**', 'docs/**'],
  },
  js.configs.recommended,
  ...tseslint.configs.recommended,
  ...astro.configs.recommended,
  {
    languageOptions: { globals: { ...globals.browser, ...globals.node } },
  },
  colourRules,
);
