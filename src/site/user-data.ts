/**
 * What the site remembers about a visitor, all of it in their own
 * localStorage: favorites, recently used tools and display settings.
 */
import { createStore } from '@/lib/storage';
export {
  applySettings,
  settingsStore,
  type MotionChoice,
  type PageViewChoice,
  type Settings,
  type ThemeChoice,
} from './settings-store';

const TOOL_ID = /^[a-z]+\/[a-z0-9-]+$/;
const MAX_RECENTS = 24;
const MAX_FAVORITES = 200;

export type Pinned = {
  id: string;
  /** Kept so the home page can show the name before the search index loads. */
  title: string;
};

function pinnedList(value: unknown): Pinned[] {
  if (!Array.isArray(value)) return [];
  const seen = new Set<string>();
  const out: Pinned[] = [];
  for (const item of value) {
    if (typeof item !== 'object' || item === null) continue;
    const { id, title } = item as Record<string, unknown>;
    if (typeof id !== 'string' || typeof title !== 'string' || !TOOL_ID.test(id) || seen.has(id))
      continue;
    seen.add(id);
    out.push({ id, title: title.slice(0, 80) });
  }
  return out;
}

const NO_PINS: Pinned[] = [];

export const favoritesStore = createStore<Pinned[]>('favorites', NO_PINS, (value) =>
  pinnedList(value).slice(0, MAX_FAVORITES),
);

export const recentsStore = createStore<Pinned[]>('recents', NO_PINS, (value) =>
  pinnedList(value).slice(0, MAX_RECENTS),
);

export function isFavorite(list: readonly Pinned[], id: string): boolean {
  return list.some((item) => item.id === id);
}

export function toggleFavorite(tool: Pinned): boolean {
  let nowFavorite = false;
  favoritesStore.set((current) => {
    if (isFavorite(current, tool.id)) return current.filter((item) => item.id !== tool.id);
    nowFavorite = true;
    return [tool, ...current].slice(0, MAX_FAVORITES);
  });
  return nowFavorite;
}

export function recordVisit(tool: Pinned): void {
  recentsStore.set((current) => {
    if (current[0]?.id === tool.id && current[0].title === tool.title) return current;
    return [tool, ...current.filter((item) => item.id !== tool.id)].slice(0, MAX_RECENTS);
  });
}

/** A named set of tools the visitor made, such as "Photo prep for listings". */
export type Collection = {
  id: string;
  name: string;
  tools: Pinned[];
};

const COLLECTION_ID = /^c[a-z0-9]{1,20}$/;
const MAX_COLLECTIONS = 24;
const MAX_IN_COLLECTION = 60;
const MAX_COLLECTION_NAME = 40;
const NO_COLLECTIONS: Collection[] = [];

function collectionList(value: unknown): Collection[] {
  if (!Array.isArray(value)) return NO_COLLECTIONS;
  const seen = new Set<string>();
  const out: Collection[] = [];
  for (const item of value) {
    if (typeof item !== 'object' || item === null) continue;
    const { id, name, tools } = item as Record<string, unknown>;
    if (typeof id !== 'string' || !COLLECTION_ID.test(id) || seen.has(id)) continue;
    if (typeof name !== 'string' || name.trim() === '') continue;
    seen.add(id);
    out.push({
      id,
      name: name.trim().slice(0, MAX_COLLECTION_NAME),
      tools: pinnedList(tools).slice(0, MAX_IN_COLLECTION),
    });
    if (out.length === MAX_COLLECTIONS) break;
  }
  return out;
}

export const collectionsStore = createStore<Collection[]>(
  'collections',
  NO_COLLECTIONS,
  collectionList,
);

/** Makes a collection, optionally holding a first tool. Returns its id, or null when refused. */
export function createCollection(name: string, first?: Pinned): string | null {
  const trimmed = name.trim().slice(0, MAX_COLLECTION_NAME);
  if (trimmed === '' || collectionsStore.get().length >= MAX_COLLECTIONS) return null;
  const id = `c${Date.now().toString(36)}${Math.floor(Math.random() * 1296).toString(36)}`;
  collectionsStore.set((current) => [
    ...current,
    { id, name: trimmed, tools: first ? [first] : [] },
  ]);
  return id;
}

export function renameCollection(id: string, name: string): void {
  const trimmed = name.trim().slice(0, MAX_COLLECTION_NAME);
  if (trimmed === '') return;
  collectionsStore.set((current) =>
    current.map((item) => (item.id === id ? { ...item, name: trimmed } : item)),
  );
}

export function deleteCollection(id: string): void {
  collectionsStore.set((current) => current.filter((item) => item.id !== id));
}

/** Adds the tool to the collection, or takes it out if it is there. True when it is now in. */
export function toggleInCollection(id: string, tool: Pinned): boolean {
  let added = false;
  collectionsStore.set((current) =>
    current.map((item) => {
      if (item.id !== id) return item;
      if (isFavorite(item.tools, tool.id))
        return { ...item, tools: item.tools.filter((entry) => entry.id !== tool.id) };
      added = true;
      return { ...item, tools: [...item.tools, tool].slice(0, MAX_IN_COLLECTION) };
    }),
  );
  return added;
}
