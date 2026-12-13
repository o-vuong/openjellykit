'use client';

import type { CSSProperties } from 'react';
import { toolMemoryStore, type ToolMemory } from '@/lib/tool-memory';
import { toolPath } from '@/lib/tool-path';
import { useMounted, useStore } from '@/ui/store-hooks';
import { hueOf, type CategoryHues } from './category-hues';
import { Link } from './Link';
import { collectionsStore, favoritesStore, recentsStore, type Pinned } from './user-data';
import { s } from '@/strings/site/pinned';

const MAX_TILES = 6;
const MAX_PICKUP = 5;

function summaryOf(memory: ToolMemory, id: string): string {
  return memory[id]?.summary || s.defaultSettings;
}

function Tile({
  item,
  hues,
  categoryNames,
  memory,
}: {
  item: Pinned;
  hues: CategoryHues;
  categoryNames: Readonly<Record<string, string>>;
  memory: ToolMemory;
}) {
  const category = item.id.split('/')[0] ?? '';
  return (
    <li className="flex min-w-0">
      <Link
        href={toolPath(item.id)}
        style={{ '--hue': hueOf(hues, item.id) } as CSSProperties}
        className="group flex min-w-0 flex-1 press flex-col gap-2 rounded-xl border border-line bg-surface p-4 shadow-lift transition-[border-color,box-shadow] duration-(--motion-quick) hover:border-line-strong hover:shadow-raise"
      >
        <span className="flex items-center justify-between gap-2">
          <span className="flex min-w-0 items-center gap-2 text-[13px] font-medium text-ink-soft">
            <span aria-hidden="true" className="cat-dot size-2 shrink-0 rounded-full" />
            <span className="truncate">{categoryNames[category] ?? category}</span>
          </span>
        </span>
        <span className="text-[15px] leading-snug font-semibold tracking-tight text-ink">
          {item.title}
        </span>
        <span className="mt-auto truncate text-[13px] text-ink-soft">
          {s.opensWith(summaryOf(memory, item.id))}
        </span>
      </Link>
    </li>
  );
}

/**
 * The returning visitor's corner of the home page: favorites as tiles, the tools used last with
 * the settings each will open with, and the visitor's own collections. All of it read from this
 * browser's storage, so it renders after hydration; the boot script reserves its height so the
 * page does not jump. A first-time visitor sees nothing here.
 */
export function Bench({
  hues,
  categoryNames,
}: {
  hues: CategoryHues;
  categoryNames: Readonly<Record<string, string>>;
}) {
  const mounted = useMounted();
  const favorites = useStore(favoritesStore);
  const recents = useStore(recentsStore);
  const collections = useStore(collectionsStore);
  const memory = useStore(toolMemoryStore);
  const favoriteIds = new Set(favorites.map((item) => item.id));
  const pickup = recents.filter((item) => !favoriteIds.has(item.id)).slice(0, MAX_PICKUP);
  const empty = favorites.length === 0 && pickup.length === 0 && collections.length === 0;

  return (
    <div data-pins-slot data-ready={mounted || undefined}>
      {mounted && !empty ? (
        <section aria-label={s.yourBench} className="flex animate-fade flex-col gap-4">
          {/* With nothing pinned, the heading would stand over the recent list instead. */}
          <div hidden={favorites.length === 0}>
            <div className="flex items-baseline justify-between gap-4">
              <h2 className="text-base font-semibold text-ink">{s.pinned}</h2>
              <Link
                href="/favorites/"
                className="text-[13px] font-medium text-ink-soft hover:text-ink hover:underline"
              >
                {favorites.length > MAX_TILES ? s.allFavorites(favorites.length) : s.manage}
              </Link>
            </div>
          </div>

          {favorites.length > 0 ? (
            <div>
              <ul
                aria-label={s.pinned}
                className="grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-3"
              >
                {favorites.slice(0, MAX_TILES).map((item) => (
                  <Tile
                    key={item.id}
                    item={item}
                    hues={hues}
                    categoryNames={categoryNames}
                    memory={memory}
                  />
                ))}
              </ul>
            </div>
          ) : null}

          <div className="grid grid-cols-1 gap-4 lg:grid-cols-[minmax(0,1.3fr)_minmax(0,1fr)]">
            {pickup.length > 0 ? (
              <div className="rounded-xl border border-line bg-surface px-4 shadow-lift sm:px-5">
                <div className="flex items-baseline justify-between gap-4 py-3">
                  <h3 className="text-base font-semibold text-ink">{s.recent}</h3>
                  <Link
                    href="/recent/"
                    className="text-[13px] font-medium text-accent-text hover:underline"
                  >
                    {s.allRecent}
                  </Link>
                </div>
                <ul>
                  {pickup.map((item) => (
                    <li
                      key={item.id}
                      style={{ '--hue': hueOf(hues, item.id) } as CSSProperties}
                      className="flex flex-wrap items-center gap-x-4 gap-y-1 border-t border-line py-3"
                    >
                      <span className="flex min-w-0 items-center gap-2 sm:w-56">
                        <span aria-hidden="true" className="cat-dot size-2 shrink-0 rounded-full" />
                        <span className="truncate text-sm font-semibold text-ink">
                          {item.title}
                        </span>
                      </span>
                      <span className="min-w-0 flex-1 basis-48 truncate text-[13px] text-ink-soft">
                        {summaryOf(memory, item.id)}
                      </span>
                      <Link
                        href={toolPath(item.id)}
                        aria-label={s.openTool(item.title)}
                        className="inline-flex h-8 shrink-0 press items-center rounded-md border border-line-strong bg-surface px-3 text-[13px] font-medium text-ink hover:bg-sunken"
                      >
                        {s.open}
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>
            ) : null}

            {collections.length > 0 ? (
              <div className="rounded-xl border border-line bg-surface px-4 shadow-lift sm:px-5">
                <div className="flex items-baseline justify-between gap-4 py-3">
                  <h3 className="text-base font-semibold text-ink">{s.yourCollections}</h3>
                  <Link
                    href="/favorites/#collections"
                    className="text-[13px] font-medium text-ink-soft hover:text-ink hover:underline"
                  >
                    {s.manageCollections}
                  </Link>
                </div>
                <ul>
                  {collections.map((collection) => (
                    <li key={collection.id} className="border-t border-line py-3">
                      <p className="flex items-baseline justify-between gap-2">
                        <span className="truncate text-sm font-semibold text-ink">
                          {collection.name}
                        </span>
                        <span className="shrink-0 text-xs text-ink-faint">
                          {s.toolCount(collection.tools.length)}
                        </span>
                      </p>
                      {collection.tools.length === 0 ? (
                        <p className="mt-1 text-[13px] text-ink-soft">{s.emptyCollection}</p>
                      ) : (
                        <p className="mt-1 truncate text-[13px] text-ink-soft">
                          {collection.tools.slice(0, 6).map((item, index) => (
                            <span key={item.id}>
                              {index > 0 ? ', ' : null}
                              <Link
                                href={toolPath(item.id)}
                                className="hover:text-ink hover:underline"
                              >
                                {item.title}
                              </Link>
                            </span>
                          ))}
                        </p>
                      )}
                    </li>
                  ))}
                </ul>
              </div>
            ) : null}
          </div>
        </section>
      ) : null}
    </div>
  );
}
