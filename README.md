# Topluluk

Topluluk deposu: ana site, girişim paneli, Topluluk veritabanı ve ortak paketler. Ayrıntılı plan: [docs/building-plan.md](docs/building-plan.md).

## Kurulum

Gereksinimler: Node.js 22 veya üstü, pnpm 10.

```bash
pnpm install
cp .env.example .env   # değerleri yerelde doldur; .env commit edilmez
```

## Komutlar

| Komut            | Ne yapar                           |
| ---------------- | ---------------------------------- |
| `pnpm lint`      | ESLint ve Prettier denetimi        |
| `pnpm typecheck` | Tüm paketlerde TypeScript denetimi |
| `pnpm test`      | Vitest testleri                    |
| `pnpm build`     | Tüm paketleri derler               |

## Yapı

- `apps/site`: Astro ana site
- `apps/girisim-paneli`: React + Vite girişim paneli
- `packages/`: design-tokens, ui, shared, sync-contract, db-types
- `supabase/`: migration, seed, Edge Function ve RLS testleri
- `scripts/`: açık veri üretimi

## Katkı

Proje kuralları [CLAUDE.md](CLAUDE.md) içindedir. Bir değişikliği göndermeden önce `pnpm lint`, `pnpm typecheck` ve `pnpm test` çalıştır. Gizli anahtar, `.env` dosyası veya gerçek kişisel veri commit edilmez.

## Lisans

[MIT](LICENSE)
