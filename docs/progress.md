# İlerleme kaydı

## Görev 0.1: Topluluk monorepo iskeleti — tamamlandı (06/12/2026)

- Sonuç: PR #1 birleşti; CI yeşil. install, lint, typecheck, test yerelde hatasız.
- Notlar: CLAUDE.md plandaki metinle aynı; repoda .env yok, .env.example değersiz. Depo boş olduğu için önce boş bir "initial commit" ile main oluşturuldu.
- `docs/Stüdyo Tasarım Sistemi/` klasörü bilerek commit edilmedi; Kurulum K18 uyarınca `docs/design-system/` altına Çağan koyacak.

## Görev 0.2: Supabase yerel ortamı — topluluk deposu kısmı tamamlandı

- Sonuç: `pnpm db:start`, `db:reset`, `db:types`, `db:test`, `db:stop` eklendi ve çalıştı. Studio yerelde açılıyor. pgTAP için `supabase/tests/000_smoke.test.sql` eklendi.
- Notlar:
  - Supabase CLI `supabase` paketi olarak devDependency (3.5.0, sabit sürüm).
  - Bu CLI sürümü `supabase init` ile `config.toml` yerine `supabase/config.jsonc` üretiyor; plandaki "config.toml" bu dosyanın karşılığı sayıldı. CLI'nin önerdiği deneysel yığına (`SUPABASE_EXPERIMENTAL_STACK`) geçilmedi.
  - `packages/db-types/src/database.types.ts` üretilmiş dosyadır, Prettier dışında tutulur.
  - Yerel portlar varsayılan (API 54321, DB 54322, Studio 54323).
- Bekleyen: yonetim deposunda aynı iş, Görev 0.4'ten sonra; portlar Topluluk'unkilerle çakışmayacak.
