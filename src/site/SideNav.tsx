'use client';

import { usePathname } from 'next/navigation';
import type { ReactNode } from 'react';
import { cx } from '@/lib/cx';
import { createStore } from '@/lib/storage';
import { useStore } from '@/ui/store-hooks';
import { Link } from './Link';

export type SideNavGroup = { id: string; label: string; count: number };
export type SideNavCategory = {
  id: string;
  name: string;
  count: number;
  groups: SideNavGroup[];
};
export type SideNavLink = { href: string; label: string; icon: ReactNode };
export type SideNavWords = {
  label: string;
  categories: string;
  allIn: string;
  settings: string;
};

const CATEGORY_ID = /^[a-z]{1,12}$/;

/** Which categories the visitor left open, so the menu is as they left it on every page. */
const openStore = createStore<string[]>('nav-open', [], (value) =>
  Array.isArray(value)
    ? value
        .filter((id): id is string => typeof id === 'string' && CATEGORY_ID.test(id))
        .slice(0, 12)
    : [],
);

const ROW =
  'flex min-h-9 items-center gap-2.5 rounded-md px-2.5 text-sm text-ink-soft shade hover:bg-sunken hover:text-ink';

function Chevron({ open }: { open: boolean }) {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={cx(
        'size-3.5 shrink-0 text-ink-faint transition-transform duration-(--motion-quick)',
        open && 'rotate-90',
      )}
    >
      <path d="m9 6 6 6-6 6" />
    </svg>
  );
}

/**
 * The menu down the left of every page on wide screens: the visitor's own places at the top,
 * then each category as a drop-down that opens to its subcategories (the task groups of
 * content/category-groups.ts), each a link to its section of the category page. The category
 * being viewed is open and marked; the ones the visitor opened stay open from page to page.
 *
 * Its words and data come from the server layout, so no category list or strings table rides
 * along in the script. On narrow screens the strip under the header does this job instead.
 */
export function SideNav({
  categories,
  links,
  settings,
  words,
}: {
  categories: readonly SideNavCategory[];
  links: readonly SideNavLink[];
  settings: SideNavLink;
  words: SideNavWords;
}) {
  const pathname = usePathname();
  const current = pathname.split('/')[1] ?? '';
  const opened = useStore(openStore);

  return (
    <nav
      data-side-nav
      aria-label={words.label}
      className="sticky top-14 hidden h-[calc(100dvh-3.5rem)] w-68 shrink-0 flex-col overflow-y-auto border-r border-line bg-surface px-3 pt-4 pb-6 lg:flex"
    >
      <ul className="flex flex-col gap-0.5">
        {links.map((link) => {
          const active = pathname === link.href;
          return (
            <li key={link.href}>
              <Link
                href={link.href}
                aria-current={active ? 'page' : undefined}
                className={cx(ROW, active && 'bg-sunken font-medium text-ink')}
              >
                <span className="flex shrink-0 text-ink-faint [&>svg]:size-4">{link.icon}</span>
                <span>{link.label}</span>
              </Link>
            </li>
          );
        })}
      </ul>

      <h2 className="mt-6 mb-1.5 px-2.5 text-xs font-medium text-ink-faint">{words.categories}</h2>
      <ul className="flex flex-col gap-0.5">
        {categories.map((category) => {
          const here = category.id === current;
          const open = here || opened.includes(category.id);
          const panel = `side-nav-${category.id}`;
          return (
            <li key={category.id}>
              <button
                type="button"
                aria-expanded={open}
                aria-controls={panel}
                onClick={() =>
                  openStore.set((ids) =>
                    open
                      ? ids.filter((id) => id !== category.id)
                      : [...ids.filter((id) => id !== category.id), category.id],
                  )
                }
                className={cx(
                  ROW,
                  'w-full text-left',
                  // The category being viewed stays open: it says where you are.
                  here && 'font-medium text-ink',
                )}
              >
                <Chevron open={open} />
                <span className="min-w-0 flex-1 truncate">{category.name}</span>
                <span className="shrink-0 text-xs text-ink-faint tabular">{category.count}</span>
              </button>
              {open ? (
                <ul
                  id={panel}
                  className="mt-0.5 mb-1.5 ml-[1.1rem] flex flex-col gap-px border-l border-line pl-2"
                >
                  <li>
                    <Link
                      href={`/${category.id}/`}
                      aria-current={here && pathname === `/${category.id}/` ? 'page' : undefined}
                      className="flex min-h-8 items-center rounded-md px-2.5 text-[13px] text-ink-soft hover:bg-sunken hover:text-ink"
                    >
                      {words.allIn}
                    </Link>
                  </li>
                  {category.groups.map((group) => (
                    <li key={group.id}>
                      <Link
                        href={`/${category.id}/#${group.id}`}
                        className="flex min-h-8 items-center justify-between gap-2 rounded-md px-2.5 text-[13px] text-ink-soft hover:bg-sunken hover:text-ink"
                      >
                        <span className="min-w-0">{group.label}</span>
                        <span className="shrink-0 text-xs text-ink-faint tabular">
                          {group.count}
                        </span>
                      </Link>
                    </li>
                  ))}
                </ul>
              ) : null}
            </li>
          );
        })}
      </ul>

      <div className="mt-auto pt-6">
        <Link
          href={settings.href}
          aria-current={pathname === settings.href ? 'page' : undefined}
          className={cx(ROW, pathname === settings.href && 'bg-sunken font-medium text-ink')}
        >
          <span className="flex shrink-0 text-ink-faint [&>svg]:size-4">{settings.icon}</span>
          <span>{settings.label}</span>
        </Link>
      </div>
    </nav>
  );
}
