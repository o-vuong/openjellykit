'use client';

import { Pencil, Trash2, X } from 'lucide-react';
import { useId, useState, type CSSProperties } from 'react';
import { toolPath } from '@/lib/tool-path';
import { Button } from '@/ui/Button';
import { useMounted, useStore } from '@/ui/store-hooks';
import { hueOf, type CategoryHues } from './category-hues';
import { Link } from './Link';
import {
  collectionsStore,
  deleteCollection,
  renameCollection,
  toggleInCollection,
  type Collection,
} from './user-data';
import { s } from '@/strings/site/pinned';

function RenameForm({ collection, onDone }: { collection: Collection; onDone: () => void }) {
  const [name, setName] = useState(collection.name);
  const id = useId();
  return (
    <form
      className="flex flex-1 flex-wrap items-center gap-2"
      onSubmit={(event) => {
        event.preventDefault();
        renameCollection(collection.id, name);
        onDone();
      }}
    >
      <label htmlFor={id} className="sr-only">
        {s.renameCollection(collection.name)}
      </label>
      <input
        id={id}
        value={name}
        maxLength={40}
        // The field is what the person just asked for.
        autoFocus
        onChange={(event) => setName(event.target.value)}
        className="h-9 min-w-0 flex-1 rounded-md border border-field bg-surface px-2.5 text-sm text-ink"
      />
      <Button size="sm" type="submit" disabled={name.trim() === ''}>
        {s.save}
      </Button>
      <Button size="sm" variant="ghost" type="button" onClick={onDone}>
        {s.cancel}
      </Button>
    </form>
  );
}

/** The visitor's collections on /favorites/: rename, delete, take tools out. */
export function CollectionsList({ hues }: { hues: CategoryHues }) {
  const mounted = useMounted();
  const collections = useStore(collectionsStore);
  const [renaming, setRenaming] = useState<string | null>(null);

  return (
    <section id="collections" aria-label={s.collections} className="mt-12 scroll-mt-6">
      <h2 className="text-xl font-bold tracking-tight text-ink">{s.collections}</h2>
      {!mounted ? (
        <div className="min-h-24" aria-busy="true" />
      ) : collections.length === 0 ? (
        <p className="mt-2 max-w-2xl text-[15px] leading-relaxed text-ink-soft">
          {s.noCollectionsYet}
        </p>
      ) : (
        <ul className="mt-4 flex flex-col gap-3">
          {collections.map((collection) => (
            <li
              key={collection.id}
              className="rounded-xl border border-line bg-surface p-4 shadow-lift sm:px-5"
            >
              <div className="flex flex-wrap items-center gap-2">
                {renaming === collection.id ? (
                  <RenameForm collection={collection} onDone={() => setRenaming(null)} />
                ) : (
                  <>
                    <h3 className="min-w-0 flex-1 truncate text-base font-bold text-ink">
                      {collection.name}
                      <span className="ml-2 text-xs font-normal text-ink-faint">
                        {s.toolCount(collection.tools.length)}
                      </span>
                    </h3>
                    <Button
                      size="sm"
                      variant="ghost"
                      aria-label={s.renameCollection(collection.name)}
                      onClick={() => setRenaming(collection.id)}
                    >
                      <Pencil aria-hidden="true" className="size-4" />
                      <span>{s.rename}</span>
                    </Button>
                    <Button
                      size="sm"
                      variant="ghost"
                      aria-label={s.deleteCollection(collection.name)}
                      onClick={() => deleteCollection(collection.id)}
                    >
                      <Trash2 aria-hidden="true" className="size-4" />
                    </Button>
                  </>
                )}
              </div>
              {collection.tools.length === 0 ? (
                <p className="mt-2 text-[13px] text-ink-soft">{s.emptyCollection}</p>
              ) : (
                <ul className="mt-3 flex flex-wrap gap-1.5">
                  {collection.tools.map((item) => (
                    <li
                      key={item.id}
                      style={{ '--hue': hueOf(hues, item.id) } as CSSProperties}
                      className="flex h-8 min-w-0 items-center overflow-hidden rounded-md border border-line bg-canvas text-[13px] font-medium text-ink-soft"
                    >
                      <Link
                        href={toolPath(item.id)}
                        className="flex h-full min-w-0 items-center gap-2 pr-1 pl-2.5 hover:text-ink hover:underline"
                      >
                        <span
                          aria-hidden="true"
                          className="cat-dot size-1.5 shrink-0 rounded-full"
                        />
                        <span className="truncate">{item.title}</span>
                      </Link>
                      <button
                        type="button"
                        aria-label={s.removeFromCollection(item.title, collection.name)}
                        onClick={() => toggleInCollection(collection.id, item)}
                        className="flex h-full w-7 shrink-0 items-center justify-center text-ink-faint hover:bg-sunken hover:text-ink"
                      >
                        <X aria-hidden="true" className="size-3.5" />
                      </button>
                    </li>
                  ))}
                </ul>
              )}
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
