'use client';

import { FolderPlus, Star } from 'lucide-react';
import { useEffect, useId, useRef, useState } from 'react';
import { cx } from '@/lib/cx';
import { useStore } from '@/ui/store-hooks';
import { toast } from '@/ui/toast';
import {
  collectionsStore,
  createCollection,
  favoritesStore,
  isFavorite,
  recordVisit,
  toggleFavorite,
  toggleInCollection,
  type Pinned,
} from './user-data';
import { s } from '@/strings/site/tool';

/** Adds the tool to "recently used" when its page is opened. Renders nothing. */
export function VisitRecorder({ id, title }: Pinned) {
  useEffect(() => {
    recordVisit({ id, title });
  }, [id, title]);
  return null;
}

export function FavoriteButton({ id, title }: Pinned) {
  const favorites = useStore(favoritesStore);
  const active = isFavorite(favorites, id);
  // The star arrives only when it is pressed, never when the page opens on a favorite.
  const [pressed, setPressed] = useState(false);
  return (
    <button
      type="button"
      aria-pressed={active}
      onClick={() => {
        const added = toggleFavorite({ id, title });
        setPressed(true);
        toast(added ? s.addedToFavorites : s.removedFromFavorites, { tone: 'ok' });
      }}
      className={cx(
        'inline-flex h-9 shrink-0 press items-center gap-1.5 rounded-md border px-3 text-[13px] font-medium',
        active
          ? 'border-accent-line bg-accent-soft text-ink'
          : 'border-field bg-surface text-ink-soft shadow-lift hover:bg-sunken hover:text-ink',
      )}
    >
      <Star
        aria-hidden="true"
        className={cx(
          'size-4',
          active && 'fill-accent text-accent',
          active && pressed && 'animate-star',
        )}
      />
      <span>{active ? s.favorited : s.favorite}</span>
    </button>
  );
}

/**
 * Puts the tool into one of the visitor's own collections, or makes a new one. A disclosure,
 * not a menu: it holds a form, and the checkboxes say at a glance where the tool already is.
 */
export function CollectionButton({ id, title }: Pinned) {
  const collections = useStore(collectionsStore);
  const [name, setName] = useState('');
  const details = useRef<HTMLDetailsElement>(null);
  const inputId = useId();
  const count = collections.filter((item) => isFavorite(item.tools, id)).length;

  useEffect(() => {
    const close = (event: PointerEvent) => {
      const node = details.current;
      if (node?.open && event.target instanceof Node && !node.contains(event.target))
        node.open = false;
    };
    document.addEventListener('pointerdown', close);
    return () => document.removeEventListener('pointerdown', close);
  }, []);

  return (
    <details
      ref={details}
      className="relative"
      onKeyDown={(event) => {
        if (event.key === 'Escape' && details.current?.open) {
          details.current.open = false;
          details.current.querySelector('summary')?.focus();
        }
      }}
    >
      <summary
        className={cx(
          'inline-flex h-9 shrink-0 press cursor-pointer list-none items-center gap-1.5 rounded-md border px-3 text-[13px] font-medium [&::-webkit-details-marker]:hidden',
          count > 0
            ? 'border-accent-line bg-accent-soft text-ink'
            : 'border-field bg-surface text-ink-soft shadow-lift hover:bg-sunken hover:text-ink',
        )}
      >
        <FolderPlus aria-hidden="true" className="size-4" />
        <span>{count > 0 ? `${s.collections} (${count})` : s.addToCollection}</span>
      </summary>
      <div className="absolute right-0 z-30 mt-2 w-72 rounded-lg border border-line-strong bg-surface p-3 shadow-pop">
        {collections.length === 0 ? (
          <p className="text-[13px] leading-relaxed text-ink-soft">{s.noCollectionsYet}</p>
        ) : (
          <ul className="flex flex-col">
            {collections.map((collection) => {
              const inside = isFavorite(collection.tools, id);
              return (
                <li key={collection.id}>
                  <label className="flex min-h-9 cursor-pointer items-center gap-2.5 rounded-md px-1.5 text-sm text-ink hover:bg-sunken">
                    <input
                      type="checkbox"
                      checked={inside}
                      className="size-4 accent-(--accent)"
                      onChange={() => {
                        const added = toggleInCollection(collection.id, { id, title });
                        toast(
                          added
                            ? s.addedToCollection(collection.name)
                            : s.removedFromCollection(collection.name),
                          { tone: 'ok' },
                        );
                      }}
                    />
                    <span className="truncate">{collection.name}</span>
                    <span className="ml-auto text-xs text-ink-faint tabular">
                      {collection.tools.length}
                    </span>
                  </label>
                </li>
              );
            })}
          </ul>
        )}
        <form
          className="mt-3 flex gap-2 border-t border-line pt-3"
          onSubmit={(event) => {
            event.preventDefault();
            const made = createCollection(name, { id, title });
            if (made) {
              toast(s.addedToCollection(name.trim()), { tone: 'ok' });
              setName('');
            }
          }}
        >
          <label htmlFor={inputId} className="sr-only">
            {s.collectionName}
          </label>
          <input
            id={inputId}
            value={name}
            maxLength={40}
            placeholder={s.newCollection}
            onChange={(event) => setName(event.target.value)}
            className="h-9 min-w-0 flex-1 rounded-md border border-field bg-surface px-2.5 text-sm text-ink placeholder:text-ink-faint"
          />
          <button
            type="submit"
            disabled={name.trim() === ''}
            className="h-9 shrink-0 press rounded-md bg-accent px-3 text-[13px] font-semibold text-on-accent disabled:opacity-50"
          >
            {s.create}
          </button>
        </form>
      </div>
    </details>
  );
}
