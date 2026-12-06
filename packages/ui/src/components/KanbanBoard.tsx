import { useEffect, useId, useRef, useState } from 'react';
import { cx, FOCUS } from '../cx';

export interface KanbanCard {
  id: string;
  title: string;
  description?: string;
}

export interface KanbanColumn {
  id: string;
  title: string;
  cards: KanbanCard[];
}

export interface KanbanMove {
  cardId: string;
  fromColumnId: string;
  toColumnId: string;
  toIndex: number;
}

export interface KanbanBoardProps {
  columns: KanbanColumn[];
  /** Called for every move, from the mouse or the keyboard. The parent owns the column state. */
  onMove: (move: KanbanMove) => void;
  label?: string;
}

interface Position {
  columnId: string;
  index: number;
}

function locate(columns: KanbanColumn[], cardId: string): Position | null {
  for (const col of columns) {
    const index = col.cards.findIndex((c) => c.id === cardId);
    if (index !== -1) return { columnId: col.id, index };
  }
  return null;
}

/**
 * Drag-and-drop board that also works from the keyboard: Space or Enter picks a card up,
 * arrow keys move it (left/right between columns, up/down within a column), Space, Enter or
 * Escape drops it.
 */
export function KanbanBoard({ columns, onMove, label = 'Kanban panosu' }: KanbanBoardProps) {
  const helpId = useId();
  const [grabbed, setGrabbed] = useState<string | null>(null);
  const [dragging, setDragging] = useState<string | null>(null);
  const [over, setOver] = useState<Position | null>(null);
  const [announcement, setAnnouncement] = useState('');
  const [refocus, setRefocus] = useState<string | null>(null);
  const cardRefs = useRef(new Map<string, HTMLElement>());

  useEffect(() => {
    if (!refocus) return;
    cardRefs.current.get(refocus)?.focus();
    setRefocus(null);
  }, [refocus, columns]);

  const columnTitle = (id: string) => columns.find((c) => c.id === id)?.title ?? '';

  const move = (cardId: string, to: Position) => {
    const from = locate(columns, cardId);
    if (!from) return;
    onMove({ cardId, fromColumnId: from.columnId, toColumnId: to.columnId, toIndex: to.index });
    setRefocus(cardId);
    setAnnouncement(`${columnTitle(to.columnId)} sütunu, ${to.index + 1}. sıra`);
  };

  const onCardKey = (e: React.KeyboardEvent, card: KanbanCard) => {
    const pos = locate(columns, card.id);
    if (!pos) return;
    if (e.key === ' ' || e.key === 'Enter') {
      e.preventDefault();
      if (grabbed === card.id) {
        setGrabbed(null);
        setAnnouncement(`${card.title} bırakıldı`);
      } else {
        setGrabbed(card.id);
        setAnnouncement(`${card.title} alındı. Ok tuşlarıyla taşı, Boşluk ile bırak.`);
      }
      return;
    }
    if (e.key === 'Escape' && grabbed) {
      setGrabbed(null);
      setAnnouncement(`${card.title} bırakıldı`);
      return;
    }
    if (grabbed !== card.id) return;
    const colIndex = columns.findIndex((c) => c.id === pos.columnId);
    const col = columns[colIndex]!;
    if (e.key === 'ArrowUp' && pos.index > 0) {
      e.preventDefault();
      move(card.id, { columnId: col.id, index: pos.index - 1 });
    } else if (e.key === 'ArrowDown' && pos.index < col.cards.length - 1) {
      e.preventDefault();
      move(card.id, { columnId: col.id, index: pos.index + 1 });
    } else if (e.key === 'ArrowLeft' || e.key === 'ArrowRight') {
      const target = columns[colIndex + (e.key === 'ArrowLeft' ? -1 : 1)];
      if (!target) return;
      e.preventDefault();
      move(card.id, { columnId: target.id, index: Math.min(pos.index, target.cards.length) });
    }
  };

  const dropIndex = (list: HTMLElement, clientY: number): number => {
    const items = [...list.querySelectorAll<HTMLElement>('[data-card-id]')].filter(
      (el) => el.dataset.cardId !== dragging,
    );
    const idx = items.findIndex((el) => {
      const r = el.getBoundingClientRect();
      return clientY < r.top + r.height / 2;
    });
    return idx === -1 ? items.length : idx;
  };

  return (
    <div>
      <p id={helpId} className="sr-only">
        Kartı sürükleyebilir ya da klavyeyle taşıyabilirsin: Boşluk ile al, ok tuşlarıyla taşı,
        Boşluk ile bırak.
      </p>
      <div role="status" aria-live="polite" className="sr-only">
        {announcement}
      </div>
      <div
        role="group"
        aria-label={label}
        className="grid auto-cols-[minmax(220px,1fr)] grid-flow-col gap-16 overflow-x-auto"
      >
        {columns.map((col) => (
          <section
            key={col.id}
            aria-label={col.title}
            className="grid content-start gap-12 rounded-md bg-surface-subtle p-12"
          >
            <h3 className="m-0 flex items-center justify-between font-display text-h4 text-ink">
              {col.title}
              <span className="font-text text-body-s text-ink-muted tabular-nums">
                {col.cards.length}
              </span>
            </h3>
            <ul
              className="m-0 grid min-h-48 list-none gap-8 p-0"
              onDragOver={(e) => {
                if (!dragging) return;
                e.preventDefault();
                setOver({ columnId: col.id, index: dropIndex(e.currentTarget, e.clientY) });
              }}
              onDrop={(e) => {
                if (!dragging) return;
                e.preventDefault();
                const to = { columnId: col.id, index: dropIndex(e.currentTarget, e.clientY) };
                move(dragging, to);
                setDragging(null);
                setOver(null);
              }}
            >
              {col.cards.map((card, i) => (
                <li
                  key={card.id}
                  data-card-id={card.id}
                  className={cx(
                    over?.columnId === col.id &&
                      over.index === i &&
                      dragging &&
                      'border-t-2 border-brand',
                  )}
                >
                  <div
                    ref={(el) => {
                      if (el) cardRefs.current.set(card.id, el);
                      else cardRefs.current.delete(card.id);
                    }}
                    role="button"
                    tabIndex={0}
                    draggable
                    aria-pressed={grabbed === card.id}
                    aria-describedby={helpId}
                    onKeyDown={(e) => onCardKey(e, card)}
                    onBlur={() => grabbed === card.id && setGrabbed(null)}
                    onDragStart={(e) => {
                      setDragging(card.id);
                      e.dataTransfer.effectAllowed = 'move';
                      e.dataTransfer.setData('text/plain', card.id);
                    }}
                    onDragEnd={() => {
                      setDragging(null);
                      setOver(null);
                    }}
                    className={cx(
                      'cursor-grab rounded-md border bg-surface-raised p-12 text-ink',
                      FOCUS,
                      grabbed === card.id ? 'border-brand shadow-md' : 'border-line',
                      dragging === card.id && 'opacity-50',
                    )}
                  >
                    <p className="m-0 text-label">{card.title}</p>
                    {card.description && (
                      <p className="m-0 mt-4 text-body-s text-ink-muted">{card.description}</p>
                    )}
                    {grabbed === card.id && (
                      <p className="m-0 mt-4 text-caption text-brand">Taşınıyor</p>
                    )}
                  </div>
                </li>
              ))}
              {over?.columnId === col.id && dragging && over.index === col.cards.length && (
                <li aria-hidden="true" className="h-[2px] bg-brand" />
              )}
            </ul>
          </section>
        ))}
      </div>
    </div>
  );
}
