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

## Yerel Supabase

Yerel veritabanı için Docker uyumlu bir konteyner yöneticisi gerekir (Docker Desktop, Colima, OrbStack gibi); yöneticinin çalışıyor olması gerekir. Supabase CLI `devDependencies` içinde gelir, ayrıca kurmana gerek yok.

```bash
pnpm db:start   # yerel Supabase'i açar; ilk çalıştırmada imajları indirir
pnpm db:reset   # migration'ları ve seed.sql'i baştan uygular
pnpm db:types   # packages/db-types/src/database.types.ts dosyasını üretir
pnpm db:test    # supabase/tests altındaki pgTAP testlerini çalıştırır
pnpm db:stop    # yerel Supabase'i kapatır
```

`pnpm db:start` bitince Supabase Studio `http://127.0.0.1:54323` adresinde açılır. Yerel API `http://127.0.0.1:54321`, veritabanı `54322` portundadır. Yönetim deposu farklı portlar kullanır; iki yerel Supabase aynı anda çalışabilir.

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
