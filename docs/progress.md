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

## Görev 0.3: Tasarım tokenları paketi iskeleti — tamamlandı

- Sonuç: `packages/design-tokens` içinde `tokens.json` (boş `{}`), `src/build.ts` ve `src/generate.ts` var. `pnpm build` `dist/css/tokens.css`, `dist/css/theme.css` ve `dist/ts/tokens.ts` üretiyor. Vitest testleri: boş girdi, açık/koyu eşleme, değişiklikte çıktının değişmesi.
- `apps/site` ve `apps/girisim-paneli` paketi workspace bağımlılığı olarak alıyor ve `src/styles.css` içinde `tokens.css` ile `theme.css` import ediyor; uygulamalarda sabit renk kodu yok.
- Notlar:
  - Build `tsx` ile çalışıyor (sabit sürüm); `dist/` git'te yok, `pnpm build` ile üretiliyor.
  - Üreteç `docs/design-system/tokens.json` biçimini (color.tokens, spacing, radius, shadow, breakpoint, zIndex, type.families) şimdiden tanıyor. Semantik tema adları, metin stilleri, hareket değişkenleri ve reduced-motion Görev 1.1'de eklenecek.
  - Tailwind henüz kurulu değil; `@import 'tailwindcss'` satırı kurulunca `styles.css`'e eklenecek.

## Görev 1.1: Tasarım tokenları ve yazı tipleri — tamamlandı

- Önkoşul: K18 için `docs/Stüdyo Tasarım Sistemi/` klasörü, Çağan'ın onayıyla `docs/design-system/` altına taşındı ve commit edildi (`.Rhistory` hariç).
- Sonuç: `packages/design-tokens/tokens.json`, `docs/design-system/tokens.json` ile birebir aynı (testle doğrulanıyor; Prettier dışında tutuldu). Build şunları üretiyor: `css/tokens.css` (tüm renkler `--st-<ad>`, açık `:root`, koyu `[data-theme="dark"]`; spacing, radius, shadow, breakpoint, z-index, hareket 100/150/250/400/600/1200 ms, easing, metin stilleri; `prefers-reduced-motion` altında süreler 0), `css/theme.css` (Tailwind 4 `@theme`, yalnız semantik renkler, font aileleri, metin stilleri, izinli spacing adımları, radius, shadow, kırılımlar, `dark` varyantı), `ts/tokens.ts` (tipli sabitler), `css/fonts.css` (@fontsource latin + latin-ext).
- Testler (44 geçiyor): tokens.css değerleri tokens.json ile aynı; 03-renk.md kontrast tablosundaki 15 satırın her çifti hem eşiği hem tablodaki oranı (±0.05) sağlıyor; theme.css'te porsuk-*/neutral-* yok; uygulama CSS'lerinde ham renk yok.
- ESLint: `apps/**` ve `packages/ui/**` kodunda ham HEX, rgb/hsl vb. ve `text-mark`, `bg-mark`, `border-mark` sınıfları hata veriyor (geçici dosyayla denendi).
- Yazı tipleri: Montserrat 400/500/700/900, Figtree 400/500/600/700, IBM Plex Mono 400/500, latin ve latin-ext. fonttools ile ç ğ ı İ ö ş ü Ç Ğ Ö Ş Ü harflerinin üç ailenin tüm ağırlıklarında bulunduğu doğrulandı. Google Fonts CDN yok.
- Notlar:
  - Mobil satır yüksekliği tasarım sisteminde verilmiyor; display-xl 40/48 ve display-l 32/40 olarak h1 ve h2 çiftlerinden alındı. Değiştirmek istersen söyle.
  - `html lang="tr"` için henüz HTML kökü yok; Görev 1.2'deki /styleguide giriş sayfasına ve Görev 4.1'deki site layout'una eklenecek. Büyük harfe çevirmede i/ı doğrulaması o zaman tarayıcıda yapılacak.
  - `--spacing-*` yalnız 4…128 adımlarını içeriyor (space-0 temada yok); Tailwind varsayılan renk, spacing, text ve radius ölçekleri `initial` ile kapatıldı.
