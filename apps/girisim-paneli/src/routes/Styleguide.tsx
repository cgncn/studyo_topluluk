import { useState } from 'react';
import {
  Badge,
  BarChart,
  Button,
  Card,
  Checkbox,
  DataTable,
  DateText,
  EmptyState,
  Header,
  KanbanBoard,
  type KanbanColumn,
  type KanbanMove,
  LineChart,
  Logo,
  Modal,
  NumberText,
  Select,
  Sidebar,
  Skeleton,
  StageBadge,
  Tabs,
  TextField,
  ThemeToggle,
  Toast,
  VentureCard,
} from '@topluluk/ui';
import { BarChart3, CalendarDays, Users } from 'lucide-react';

const INITIAL_BOARD: KanbanColumn[] = [
  {
    id: 'fikir',
    title: 'Fikir',
    cards: [
      { id: 'k1', title: 'Örnek proje A' },
      { id: 'k2', title: 'Örnek proje B' },
    ],
  },
  {
    id: 'basvuru',
    title: 'Başvuru',
    cards: [{ id: 'k3', title: 'Örnek proje C', description: 'Örnek kayıt' }],
  },
  { id: 'degerlendirme', title: 'Değerlendirme', cards: [] },
];

function moveCard(columns: KanbanColumn[], m: KanbanMove): KanbanColumn[] {
  const card = columns.flatMap((c) => c.cards).find((c) => c.id === m.cardId);
  if (!card) return columns;
  const without = columns.map((c) => ({ ...c, cards: c.cards.filter((x) => x.id !== m.cardId) }));
  return without.map((c) => {
    if (c.id !== m.toColumnId) return c;
    const cards = [...c.cards];
    cards.splice(m.toIndex, 0, card);
    return { ...c, cards };
  });
}

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section className="grid gap-16">
      <h2 className="m-0 border-b border-line pb-8 font-display text-h3">{title}</h2>
      {children}
    </section>
  );
}

function Showcase({ id }: { id: string }) {
  const [board, setBoard] = useState(INITIAL_BOARD);
  const [modalOpen, setModalOpen] = useState(false);
  return (
    <div className="grid gap-48">
      <Section title="Logo">
        <div className="flex flex-wrap items-center gap-24">
          <Logo descriptor="Venture Studio" />
          <Logo layout="vertical" />
          <Logo layout="mark" size={48} />
          <Logo layout="word" size={40} />
        </div>
      </Section>

      <Section title="Header">
        <Header active={1} />
      </Section>

      <Section title="Button">
        <div className="flex flex-wrap items-center gap-12">
          <Button>Başvurunu gönder</Button>
          <Button variant="secondary">İkincil eylem</Button>
          <Button variant="tertiary">Metin eylemi</Button>
          <Button icon="→">İlerle</Button>
          <Button loading>Gönderiliyor</Button>
          <Button disabled>Devre dışı</Button>
        </div>
      </Section>

      <Section title="Form">
        <div className="grid gap-20">
          <TextField
            id={`${id}-ad`}
            label="Ad soyad"
            placeholder="Örnek: Ayşe Yılmaz"
            hint="Başvuruda görünecek ad."
          />
          <TextField
            id={`${id}-eposta`}
            label="E-posta"
            type="email"
            error="Geçerli bir e-posta adresi yaz."
            defaultValue="ornek@"
          />
          <TextField id={`${id}-bio`} label="Kısa tanıtım" multiline />
          <TextField
            id={`${id}-kapali`}
            label="Devre dışı alan"
            disabled
            defaultValue="Değiştirilemez"
          />
          <Select
            id={`${id}-sektor`}
            label="Sektör"
            options={['Yazılım', 'Sağlık', 'Enerji', 'Eğitim']}
          />
          <Checkbox
            id={`${id}-riza`}
            label="KVKK aydınlatma metnini okudum, açık rıza veriyorum."
          />
        </div>
      </Section>

      <Section title="Girişim kartı ve aşama etiketleri">
        <div className="flex flex-wrap gap-8">
          <StageBadge stage="research" />
          <StageBadge stage="validation" />
          <StageBadge stage="building" />
          <StageBadge stage="launched" />
          <StageBadge stage="scaling" />
          <Badge>Örnek etiket</Badge>
          <Badge tone="error">Gecikti</Badge>
        </div>
        <VentureCard
          code="Venture 001"
          sector="Sektör"
          stage="building"
          title="Örnek girişim"
          description="Örnek içerik: hangi problemi çözdüğü tek cümleyle."
          endorsement="Örnek kayıt."
        />
      </Section>

      <Section title="Tablo ve sayılar">
        <DataTable
          caption="Örnek veri. Birim: TL. Dönem: 2026. Kaynak: örnek."
          columns={[
            { key: 'ad', label: 'Girişim' },
            { key: 'tarih', label: 'Tarih', render: (v) => <DateText value={v as string} /> },
            {
              key: 'tutar',
              label: 'Tutar',
              numeric: true,
              render: (v) => <NumberText value={v as number} unit="TL" />,
            },
          ]}
          rows={[
            { ad: 'Örnek A', tarih: '2026-12-06', tutar: 18810000 },
            { ad: 'Örnek B', tarih: '2026-03-14', tutar: 940500 },
          ]}
        />
      </Section>

      <Section title="Grafikler">
        <BarChart
          title="Aylık başvuru sayısı (örnek)"
          source="Birim: başvuru. Dönem: Ocak - Mart 2026. Kaynak: örnek veri."
          data={[
            { label: 'Oca', value: 12 },
            { label: 'Şub', value: 18 },
            { label: 'Mar', value: 31, display: '31', highlight: true },
          ]}
        />
        <LineChart
          title="Aktif kullanıcı (örnek)"
          unit="kullanıcı"
          period="Ocak - Mayıs 2026"
          source="örnek veri"
          series={[
            {
              label: 'Gerçekleşen',
              highlight: true,
              points: [
                { x: 'Oca', y: 120 },
                { x: 'Şub', y: 180 },
                { x: 'Mar', y: 260 },
                { x: 'Nis', y: 340 },
                { x: 'May', y: 410 },
              ],
            },
            {
              label: 'Hedef',
              points: [
                { x: 'Oca', y: 150 },
                { x: 'Şub', y: 220 },
                { x: 'Mar', y: 300 },
                { x: 'Nis', y: 380 },
                { x: 'May', y: 450 },
              ],
            },
          ]}
        />
      </Section>

      <Section title="Sekmeler">
        <Tabs
          items={[
            { label: 'Genel', content: 'Genel bakış içeriği.' },
            { label: 'Ekip', content: 'Ekip içeriği.' },
            { label: 'Belgeler', content: 'Belgeler içeriği.' },
          ]}
        />
      </Section>

      <Section title="Bildirimler">
        <div className="grid gap-12">
          <Toast tone="success" title="Kaydedildi">
            Değişikliklerin kaydedildi.
          </Toast>
          <Toast tone="warning">Son tarihe 3 gün kaldı.</Toast>
          <Toast tone="error" title="Gönderilemedi">
            Bağlantını kontrol edip yeniden dene.
          </Toast>
          <Toast tone="info" onClose={() => {}}>
            Yeni bir fırsat önerildi.
          </Toast>
        </div>
      </Section>

      <Section title="Modal">
        <div>
          <Button variant="secondary" onClick={() => setModalOpen(true)}>
            Pencereyi aç
          </Button>
        </div>
        <Modal
          open={modalOpen}
          inline
          title="Girişimi arşivle"
          onClose={() => setModalOpen(false)}
          actions={
            <>
              <Button variant="secondary" onClick={() => setModalOpen(false)}>
                Vazgeç
              </Button>
              <Button onClick={() => setModalOpen(false)}>Sonlandır ve arşivle</Button>
            </>
          }
        >
          Arşivlenen girişim listeden kalkar. Bu işlem geri alınamaz.
        </Modal>
      </Section>

      <Section title="Boş durum ve iskelet">
        <div className="flex flex-wrap gap-24">
          <EmptyState action={<Button variant="secondary">Fikir ekle</Button>} />
          <Skeleton media lines={3} />
        </div>
      </Section>

      <Section title="Kart">
        <div className="grid max-w-[420px] gap-12">
          <Card title="Örnek kart">Kart içeriği, 24 px iç boşluk ve 1 px çizgi ile.</Card>
          <Card title="Üzerine gelince gölge" hoverable>
            Tıklanabilir kartlar için.
          </Card>
        </div>
      </Section>

      <Section title="Sol menü">
        <div className="h-[280px]">
          <Sidebar
            header={<Logo size={24} />}
            sections={[
              {
                title: 'Panel',
                items: [
                  {
                    label: 'Bugün',
                    href: '#bugun',
                    active: true,
                    icon: <CalendarDays size={18} strokeWidth={1.75} />,
                  },
                  {
                    label: 'Kişiler',
                    href: '#kisiler',
                    icon: <Users size={18} strokeWidth={1.75} />,
                  },
                  {
                    label: 'Raporlar',
                    href: '#raporlar',
                    icon: <BarChart3 size={18} strokeWidth={1.75} />,
                  },
                ],
              },
            ]}
          />
        </div>
      </Section>

      <Section title="Kanban">
        <KanbanBoard
          columns={board}
          onMove={(m) => setBoard((b) => moveCard(b, m))}
          label="Örnek proje panosu"
        />
      </Section>
    </div>
  );
}

export function Styleguide() {
  return (
    <main className="bg-surface p-32 text-ink">
      <div className="mx-auto grid max-w-content gap-32">
        <div className="flex flex-wrap items-center justify-between gap-16">
          <h1 className="m-0 font-display text-h1">Stil rehberi</h1>
          <ThemeToggle />
        </div>
        <p className="m-0 max-w-[720px] text-body-l text-ink-muted">
          Tüm ortak bileşenler aşağıda önce açık, sonra koyu temada görünür. Sayfadaki tema düğmesi
          yalnızca sayfanın kendi zeminini değiştirir; iki panel her zaman kendi temasındadır.
        </p>
        {(['light', 'dark'] as const).map((theme) => (
          <div
            key={theme}
            data-theme={theme}
            className="rounded-lg border border-line bg-surface p-32 text-ink"
          >
            <p className="m-0 mb-32 text-overline uppercase text-ink-muted">
              {theme === 'light' ? 'Açık tema' : 'Koyu tema'}
            </p>
            <Showcase id={theme} />
          </div>
        ))}
      </div>
    </main>
  );
}
