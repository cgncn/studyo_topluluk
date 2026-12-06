import type * as React from 'react';
import { cx, FOCUS } from '../cx';

export interface SidebarItem {
  label: string;
  href: string;
  icon?: React.ReactNode;
  active?: boolean;
  onClick?: (e: React.MouseEvent<HTMLAnchorElement>) => void;
}

export interface SidebarSection {
  title?: string;
  items: SidebarItem[];
}

export interface SidebarProps {
  sections: SidebarSection[];
  label?: string;
  header?: React.ReactNode;
  footer?: React.ReactNode;
}

/** Panel left menu. The active item gets a brand line on its left edge and aria-current. */
export function Sidebar({ sections, label = 'Panel menüsü', header, footer }: SidebarProps) {
  return (
    <aside className="flex h-full w-[260px] flex-col gap-24 border-r border-line bg-surface p-16">
      {header}
      <nav aria-label={label} className="grid gap-24">
        {sections.map((section, s) => (
          <div key={section.title ?? s} className="grid gap-4">
            {section.title && (
              <p className="m-0 px-12 text-overline uppercase text-ink-muted">{section.title}</p>
            )}
            <ul className="m-0 grid list-none gap-4 p-0">
              {section.items.map((item) => (
                <li key={item.href}>
                  <a
                    href={item.href}
                    onClick={item.onClick}
                    aria-current={item.active ? 'page' : undefined}
                    className={cx(
                      'flex min-h-[44px] items-center gap-12 border-l-2 px-12 font-text text-label no-underline',
                      'transition-colors duration-(--st-motion-fast) ease-(--st-ease)',
                      FOCUS,
                      item.active
                        ? 'border-brand bg-surface-tint text-ink'
                        : 'border-transparent text-ink-muted hover:bg-surface-subtle hover:text-ink',
                    )}
                  >
                    {item.icon && (
                      <span aria-hidden="true" className="flex-none">
                        {item.icon}
                      </span>
                    )}
                    <span>{item.label}</span>
                  </a>
                </li>
              ))}
            </ul>
          </div>
        ))}
      </nav>
      {footer && <div className="mt-auto">{footer}</div>}
    </aside>
  );
}
