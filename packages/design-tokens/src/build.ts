import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { generate, type TokensFile } from './generate.ts';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const tokens = JSON.parse(readFileSync(join(root, 'tokens.json'), 'utf8')) as TokensFile;
const out = generate(tokens);

const write = (file: string, content: string): void => {
  const path = join(root, 'dist', file);
  mkdirSync(dirname(path), { recursive: true });
  writeFileSync(path, content);
};

write('css/tokens.css', out.tokensCss);
write('css/theme.css', out.themeCss);
write('ts/tokens.ts', out.tokensTs);
write('css/fonts.css', out.fontsCss);
