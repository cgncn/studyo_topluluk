// @vitest-environment jsdom
import { fireEvent, render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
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
  LineChart,
  Logo,
  Modal,
  NumberText,
  Select,
  Sidebar,
  Skeleton,
  SuccessCheck,
  shake,
  toast,
  StageBadge,
  Tabs,
  TextField,
  ThemeToggle,
  Toast,
  VentureCard,
} from './index';
import { renderAccessible } from './test-utils';

describe('Logo', () => {
  it('exposes an accessible name and the wordmark', async () => {
    await renderAccessible(<Logo descriptor="Venture Studio" />);
    expect(screen.getByRole('img', { name: 'Stüdyo' })).toBeTruthy();
    expect(screen.getByText('stüdyo.')).toBeTruthy();
    expect(screen.getByText('Venture Studio')).toBeTruthy();
  });
  it('renders the mark layout without wordmark', () => {
    render(<Logo layout="mark" />);
    expect(screen.queryByText('stüdyo.')).toBeNull();
  });
});

describe('Button', () => {
  it('renders each variant and fires clicks', async () => {
    const onClick = vi.fn();
    await renderAccessible(
      <div>
        <Button onClick={onClick}>Başvurunu gönder</Button>
        <Button variant="secondary">İkincil</Button>
        <Button variant="tertiary">Üçüncül</Button>
      </div>,
    );
    await userEvent.click(screen.getByRole('button', { name: 'Başvurunu gönder' }));
    expect(onClick).toHaveBeenCalledOnce();
  });
  it('marks loading as busy and supports disabled', async () => {
    await renderAccessible(
      <Button loading disabled>
        Gönderiliyor
      </Button>,
    );
    const b = screen.getByRole('button') as HTMLButtonElement;
    expect(b.getAttribute('aria-busy')).toBe('true');
    expect(b.disabled).toBe(true);
  });
});

describe('Header', () => {
  it('marks the active item and toggles the mobile menu', async () => {
    await renderAccessible(<Header active={1} />);
    expect(screen.getByRole('link', { name: 'Girişimler' }).getAttribute('aria-current')).toBe(
      'page',
    );
    const toggle = screen.getByRole('button', { name: 'Menü' });
    expect(toggle.getAttribute('aria-expanded')).toBe('false');
    await userEvent.click(toggle);
    expect(toggle.getAttribute('aria-expanded')).toBe('true');
    expect(screen.getByRole('button', { name: 'Birlikte kuralım' })).toBeTruthy();
  });
  it('hides the call to action when cta is false', () => {
    render(<Header cta={false} />);
    expect(screen.queryByRole('button', { name: 'Birlikte kuralım' })).toBeNull();
  });
});

describe('TextField and Select', () => {
  it('labels the input and links the error message', async () => {
    await renderAccessible(
      <TextField id="email" label="E-posta" error="Geçerli bir e-posta yaz." />,
    );
    const input = screen.getByLabelText('E-posta');
    expect(input.getAttribute('aria-invalid')).toBe('true');
    expect(input.getAttribute('aria-describedby')).toBe('email-msg');
  });
  it('renders a textarea and a hint', async () => {
    await renderAccessible(
      <TextField id="bio" label="Hakkında" multiline hint="En fazla 280 karakter." />,
    );
    expect(screen.getByLabelText('Hakkında').tagName).toBe('TEXTAREA');
    expect(screen.getByText('En fazla 280 karakter.')).toBeTruthy();
  });
  it('renders select options with a default', async () => {
    await renderAccessible(
      <Select id="sektor" label="Sektör" options={['Yazılım', 'Sağlık']} defaultValue="Sağlık" />,
    );
    expect((screen.getByLabelText('Sektör') as HTMLSelectElement).value).toBe('Sağlık');
  });
});

describe('VentureCard and StageBadge', () => {
  it('shows the stage as a word, not only a colour', async () => {
    await renderAccessible(
      <VentureCard stage="building" title="Örnek girişim" code="Venture 001" />,
    );
    expect(screen.getByText('Kuruluş')).toBeTruthy();
    expect(screen.getByRole('heading', { name: 'Örnek girişim' })).toBeTruthy();
  });
  it('renders every stage label', () => {
    render(
      <div>
        {(['research', 'validation', 'building', 'launched', 'scaling'] as const).map((s) => (
          <StageBadge key={s} stage={s} />
        ))}
      </div>,
    );
    for (const w of ['Araştırma', 'Doğrulama', 'Kuruluş', 'Lansman', 'Büyüme']) {
      expect(screen.getByText(w)).toBeTruthy();
    }
  });
});

describe('DataTable', () => {
  it('right-aligns numeric columns and uses a custom renderer', async () => {
    await renderAccessible(
      <DataTable
        caption="Örnek tablo. Birim: TL."
        columns={[
          { key: 'ad', label: 'Ad' },
          {
            key: 'tutar',
            label: 'Tutar',
            numeric: true,
            render: (v) => <NumberText value={v as number} unit="TL" />,
          },
        ]}
        rows={[{ ad: 'A', tutar: 18810000 }]}
      />,
    );
    expect(screen.getByText('18,810,000 TL')).toBeTruthy();
    expect(screen.getByRole('columnheader', { name: 'Tutar' }).className).toContain('text-right');
  });
});

describe('BarChart', () => {
  it('shows values, title and source', async () => {
    await renderAccessible(
      <BarChart
        title="Başvurular"
        source="Kaynak: örnek veri"
        data={[
          { label: 'Oca', value: 4 },
          { label: 'Şub', value: 9, display: '9', highlight: true },
        ]}
      />,
    );
    expect(screen.getAllByRole('listitem')).toHaveLength(2);
    expect(screen.getByText('Kaynak: örnek veri')).toBeTruthy();
  });
});

describe('LineChart', () => {
  it('states unit, period and source and offers a data table', async () => {
    await renderAccessible(
      <LineChart
        title="Aktif kullanıcı"
        unit="kullanıcı"
        period="Ocak - Mart 2026"
        source="örnek veri"
        series={[
          {
            label: 'Girişim',
            highlight: true,
            points: [
              { x: 'Oca', y: 10 },
              { x: 'Şub', y: 25 },
              { x: 'Mar', y: 40 },
            ],
          },
          {
            label: 'Hedef',
            points: [
              { x: 'Oca', y: 20 },
              { x: 'Şub', y: 30 },
              { x: 'Mar', y: 35 },
            ],
          },
        ]}
      />,
    );
    expect(
      screen.getByText(/Birim: kullanıcı\. Dönem: Ocak - Mart 2026\. Kaynak: örnek veri\./),
    ).toBeTruthy();
    expect(screen.getByRole('img', { name: /Aktif kullanıcı/ })).toBeTruthy();
  });
});

describe('Tabs', () => {
  it('switches with the arrow keys', async () => {
    await renderAccessible(
      <Tabs
        items={[
          { label: 'Bir', content: 'İçerik 1' },
          { label: 'İki', content: 'İçerik 2' },
        ]}
      />,
    );
    const first = screen.getByRole('tab', { name: 'Bir' });
    first.focus();
    await userEvent.keyboard('{ArrowRight}');
    expect(screen.getByRole('tab', { name: 'İki' }).getAttribute('aria-selected')).toBe('true');
    expect(screen.getByText('İçerik 2')).toBeTruthy();
  });
});

describe('Toast', () => {
  it('uses alert for errors and status otherwise', async () => {
    await renderAccessible(
      <div>
        <Toast tone="error" title="Hata">
          Kaydedilemedi.
        </Toast>
        <Toast tone="success">Kaydedildi.</Toast>
      </div>,
    );
    expect(screen.getByRole('alert').textContent).toContain('Kaydedilemedi.');
    expect(screen.getByRole('status').textContent).toContain('Kaydedildi.');
  });
  it('calls onClose', async () => {
    const onClose = vi.fn();
    render(<Toast onClose={onClose}>Mesaj</Toast>);
    await userEvent.click(screen.getByRole('button', { name: 'Kapat' }));
    expect(onClose).toHaveBeenCalledOnce();
  });
});

describe('Modal', () => {
  it('renders nothing when closed', () => {
    render(<Modal open={false} title="Başlık" />);
    expect(screen.queryByRole('dialog')).toBeNull();
  });
  it('is labelled, closes on Escape, keeps focus inside and restores it', async () => {
    const onClose = vi.fn();
    const { rerender } = render(<button>Aç</button>);
    const opener = screen.getByRole('button', { name: 'Aç' });
    opener.focus();
    rerender(
      <>
        <button>Aç</button>
        <Modal
          open
          title="Arşivle"
          onClose={onClose}
          actions={
            <>
              <Button variant="secondary">Vazgeç</Button>
              <Button>Sonlandır ve arşivle</Button>
            </>
          }
        >
          Bu işlem geri alınamaz.
        </Modal>
      </>,
    );
    const dialog = screen.getByRole('dialog', { name: 'Arşivle' });
    expect(dialog.contains(document.activeElement)).toBe(true);
    await userEvent.tab();
    await userEvent.tab();
    expect(dialog.contains(document.activeElement)).toBe(true);
    fireEvent.keyDown(document, { key: 'Escape' });
    expect(onClose).toHaveBeenCalled();
    rerender(<button>Aç</button>);
    expect(document.activeElement).toBe(screen.getByRole('button', { name: 'Aç' }));
  });
  it('passes axe when open', async () => {
    await renderAccessible(
      <Modal open inline title="Başlık" actions={<Button>Tamam</Button>}>
        Metin
      </Modal>,
    );
  });
});

describe('EmptyState and Skeleton', () => {
  it('render accessibly', async () => {
    await renderAccessible(
      <div>
        <EmptyState title="Henüz iz yok" action={<Button variant="secondary">Fikir ekle</Button>} />
        <Skeleton media lines={3} />
      </div>,
    );
    expect(screen.getByText('Henüz iz yok')).toBeTruthy();
    expect(screen.getByRole('status', { name: 'Yükleniyor' }).getAttribute('aria-busy')).toBe(
      'true',
    );
  });
});

describe('Checkbox, Card, Badge', () => {
  it('render accessibly', async () => {
    await renderAccessible(
      <div>
        <Checkbox
          id="rıza"
          label="KVKK aydınlatma metnini okudum."
          error="Devam etmek için işaretle."
        />
        <Card title="Kart">İçerik</Card>
        <Badge tone="warning">Beklemede</Badge>
      </div>,
    );
    expect(
      screen.getByLabelText('KVKK aydınlatma metnini okudum.').getAttribute('aria-invalid'),
    ).toBe('true');
    expect(screen.getByText('Beklemede')).toBeTruthy();
  });
});

describe('micro-interactions (12/12/2026)', () => {
  it('SuccessCheck is a named image, or hidden when the text says it', async () => {
    await renderAccessible(
      <div>
        <SuccessCheck label="Başvurun alındı" />
        <SuccessCheck label="" />
      </div>,
    );
    expect(screen.getByRole('img', { name: 'Başvurun alındı' })).toBeTruthy();
    expect(screen.getAllByRole('img')).toHaveLength(1);
  });
  it('shake restarts its class and ignores a missing element', () => {
    const el = document.createElement('div');
    shake(el);
    expect(el.classList.contains('st-shake')).toBe(true);
    fireEvent.animationEnd(el);
    expect(el.classList.contains('st-shake')).toBe(false);
    expect(() => shake(null)).not.toThrow();
  });
  it('toast speaks politely, errors as alerts, and closes', async () => {
    toast({ message: 'Kaydedildi.' });
    const close = toast({ tone: 'error', title: 'Hata', message: 'Kaydedilemedi.' });
    expect(screen.getByRole('status').textContent).toContain('Kaydedildi.');
    expect(screen.getByRole('alert').textContent).toContain('Kaydedilemedi.');
    expect(screen.getByRole('region', { name: 'Bildirimler' })).toBeTruthy();
    close();
    await vi.waitFor(() => expect(screen.queryByRole('alert')).toBeNull(), { timeout: 1000 });
  });
});

describe('Sidebar', () => {
  it('marks the active item with aria-current', async () => {
    await renderAccessible(
      <Sidebar
        sections={[
          {
            items: [
              { label: 'Bugün', href: '#bugun', active: true },
              { label: 'Kişiler', href: '#kisiler' },
            ],
          },
        ]}
      />,
    );
    expect(screen.getByRole('link', { name: 'Bugün' }).getAttribute('aria-current')).toBe('page');
    expect(screen.getByRole('link', { name: 'Kişiler' }).getAttribute('aria-current')).toBeNull();
  });
});

describe('ThemeToggle', () => {
  it('toggles data-theme on the document and states the action in words', async () => {
    localStorage.clear();
    document.documentElement.removeAttribute('data-theme');
    await renderAccessible(<ThemeToggle />);
    const button = screen.getByRole('button', { name: 'Koyu tema' });
    await userEvent.click(button);
    expect(document.documentElement.dataset.theme).toBe('dark');
    expect(screen.getByRole('button', { name: 'Açık tema' })).toBeTruthy();
    await userEvent.click(screen.getByRole('button', { name: 'Açık tema' }));
    expect(document.documentElement.dataset.theme).toBe('light');
  });
});

describe('KanbanBoard', () => {
  const columns = (): KanbanColumn[] => [
    {
      id: 'fikir',
      title: 'Fikir',
      cards: [
        { id: 'a', title: 'Kart A' },
        { id: 'b', title: 'Kart B' },
      ],
    },
    { id: 'basvuru', title: 'Başvuru', cards: [] },
  ];

  it('renders accessibly', async () => {
    await renderAccessible(<KanbanBoard columns={columns()} onMove={() => {}} />);
    expect(screen.getByRole('region', { name: 'Fikir' })).toBeTruthy();
  });

  it('moves a card between columns and within a column from the keyboard', async () => {
    const onMove = vi.fn();
    render(<KanbanBoard columns={columns()} onMove={onMove} />);
    const card = screen.getByRole('button', { name: /Kart A/ });
    card.focus();
    await userEvent.keyboard(' ');
    expect(card.getAttribute('aria-pressed')).toBe('true');
    await userEvent.keyboard('{ArrowRight}');
    expect(onMove).toHaveBeenLastCalledWith({
      cardId: 'a',
      fromColumnId: 'fikir',
      toColumnId: 'basvuru',
      toIndex: 0,
    });
    await userEvent.keyboard('{ArrowDown}');
    // The board is controlled and this mock does not update it, so the card is still in 'fikir'.
    expect(onMove).toHaveBeenLastCalledWith({
      cardId: 'a',
      fromColumnId: 'fikir',
      toColumnId: 'fikir',
      toIndex: 1,
    });
    await userEvent.keyboard('{Escape}');
    expect(card.getAttribute('aria-pressed')).toBe('false');
  });

  it('reorders with ArrowDown', async () => {
    const onMove = vi.fn();
    render(<KanbanBoard columns={columns()} onMove={onMove} />);
    const card = screen.getByRole('button', { name: /Kart A/ });
    card.focus();
    await userEvent.keyboard(' {ArrowDown}');
    expect(onMove).toHaveBeenCalledWith({
      cardId: 'a',
      fromColumnId: 'fikir',
      toColumnId: 'fikir',
      toIndex: 1,
    });
  });

  it('does not move a card that is not picked up', async () => {
    const onMove = vi.fn();
    render(<KanbanBoard columns={columns()} onMove={onMove} />);
    screen.getByRole('button', { name: /Kart A/ }).focus();
    await userEvent.keyboard('{ArrowRight}');
    expect(onMove).not.toHaveBeenCalled();
    expect(
      within(screen.getByRole('region', { name: 'Fikir' })).getAllByRole('button'),
    ).toHaveLength(2);
  });
});

describe('DateText', () => {
  it('formats as DD/MM/YYYY', () => {
    render(<DateText value="2026-12-06" />);
    const t = screen.getByText('06/12/2026');
    expect(t.tagName).toBe('TIME');
    expect(t.getAttribute('datetime')).toBe('2026-12-06');
  });
  it('accepts Date objects and zero-pads', () => {
    render(<DateText value={new Date(2026, 0, 5)} />);
    expect(screen.getByText('05/01/2026')).toBeTruthy();
  });
  it('shows a dash for an invalid date', () => {
    render(<DateText value="değil" />);
    expect(screen.getByText('—')).toBeTruthy();
  });
});

describe('NumberText', () => {
  it('uses comma thousands, dot decimals and the unit after the number', () => {
    render(
      <div>
        <NumberText value={18810000} unit="TL" />
        <NumberText value={1234.5} fractionDigits={2} />
        <NumberText value={42} unit="%" />
        <NumberText value={0} />
      </div>,
    );
    expect(screen.getByText('18,810,000 TL')).toBeTruthy();
    expect(screen.getByText('1,234.50')).toBeTruthy();
    expect(screen.getByText('42 %')).toBeTruthy();
    expect(screen.getByText('0')).toBeTruthy();
  });
  it('right-aligns with tabular digits when asked', () => {
    render(<NumberText value={5} alignRight />);
    const el = screen.getByText('5');
    expect(el.className).toContain('tabular-nums');
    expect(el.className).toContain('text-right');
  });
});
