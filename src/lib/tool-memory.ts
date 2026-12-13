/**
 * Each tool's last settings, remembered in this browser so the tool opens the way it was left.
 *
 * Only option fields are kept (toggles, menus, numbers, colours): never text fields, which can
 * hold what a person typed, and never files. A tool's entry is the same query string a shared
 * link would carry (`serializeValues`), so it is checked field by field on the way back in by
 * `parseValues`, exactly as a hand-edited address would be. A short summary in words is kept
 * beside it for the home page, which has no field definitions to read.
 */
import { serializeValues, type Field, type FieldValue, type Fields } from './fields';
import { createStore } from './storage';
import { s as pinnedWords } from '@/strings/site/pinned';

export type RememberedSettings = {
  /** What differs from the tool's starting values, as URL query parameters. */
  query: string;
  /** Up to three changed settings in words: "Format WebP, Quality 80". */
  summary: string;
  /** When the settings last changed, in milliseconds since 1970. */
  at: number;
};

export type ToolMemory = Readonly<Record<string, RememberedSettings>>;

const TOOL_ID = /^[a-z]+\/[a-z0-9-]+$/;
const MAX_TOOLS = 80;
const MAX_QUERY = 600;
const MAX_SUMMARY = 120;
const NONE: ToolMemory = {};

function toolMemory(value: unknown): ToolMemory {
  if (typeof value !== 'object' || value === null || Array.isArray(value)) return NONE;
  const out: Record<string, RememberedSettings> = {};
  for (const [id, entry] of Object.entries(value as Record<string, unknown>)) {
    if (!TOOL_ID.test(id) || typeof entry !== 'object' || entry === null) continue;
    const { query, summary, at } = entry as Record<string, unknown>;
    if (typeof query !== 'string' || query.length === 0 || query.length > MAX_QUERY) continue;
    if (typeof at !== 'number' || !Number.isFinite(at)) continue;
    out[id] = {
      query,
      summary: typeof summary === 'string' ? summary.slice(0, MAX_SUMMARY) : '',
      at,
    };
  }
  return out;
}

export const toolMemoryStore = createStore<ToolMemory>('tool-settings', NONE, toolMemory);

/** Whether tools remember their settings at all. On unless the person switched it off. */
export const rememberSettingsStore = createStore<boolean>(
  'remember-settings',
  true,
  (value) => value !== false,
);

function describe(definition: Field, value: FieldValue): string | null {
  switch (definition.kind) {
    case 'toggle':
      return value === true ? definition.label : pinnedWords.settingOff(definition.label);
    case 'select': {
      const option = definition.options.find((item) => item.value === value);
      return option ? `${definition.label} ${option.label}` : null;
    }
    case 'number':
      return `${definition.label} ${String(value)}${definition.unit ? ` ${definition.unit}` : ''}`;
    case 'color':
      return `${definition.label} ${String(value)}`;
    default:
      return null;
  }
}

/**
 * The settings worth remembering: what differs from `base`, text fields left out.
 * Returns the query and its summary, or null when nothing differs.
 */
export function settingsToRemember<F extends Fields>(
  fields: F,
  values: Record<keyof F, FieldValue>,
  base: Record<keyof F, FieldValue>,
): { query: string; summary: string } | null {
  const params = serializeValues(fields, values as never, base as never);
  const parts: string[] = [];
  for (const key of [...params.keys()]) {
    const definition = fields[key];
    if (!definition || definition.kind === 'text') {
      params.delete(key);
      continue;
    }
    if (parts.length < 3) {
      const words = describe(definition, values[key as keyof F]);
      if (words) parts.push(words);
    }
  }
  const query = params.toString();
  if (query === '' || query.length > MAX_QUERY) return null;
  return { query, summary: parts.join(', ').slice(0, MAX_SUMMARY) };
}

/** Saves, or forgets when `settings` is null, one tool's settings. Keeps the newest 80 tools. */
export function rememberSettings(
  id: string,
  settings: { query: string; summary: string } | null,
): void {
  if (!TOOL_ID.test(id) || (settings && !rememberSettingsStore.get())) return;
  toolMemoryStore.set((current) => {
    if (!settings) {
      if (!(id in current)) return current;
      const { [id]: _dropped, ...rest } = current;
      return rest;
    }
    const existing = current[id];
    if (existing && existing.query === settings.query && existing.summary === settings.summary)
      return current;
    const next: Record<string, RememberedSettings> = {
      ...current,
      [id]: { ...settings, at: Date.now() },
    };
    const ids = Object.keys(next);
    if (ids.length > MAX_TOOLS) {
      ids
        .sort((a, b) => (next[a]?.at ?? 0) - (next[b]?.at ?? 0))
        .slice(0, ids.length - MAX_TOOLS)
        .forEach((old) => delete next[old]);
    }
    return next;
  });
}

/** The remembered query for a tool, when remembering is on and there is one. */
export function rememberedQuery(id: string): string | null {
  if (!rememberSettingsStore.get()) return null;
  return toolMemoryStore.get()[id]?.query ?? null;
}
