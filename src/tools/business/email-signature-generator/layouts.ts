/**
 * The templates, and which pictures each has a place for. The keys are values of the `layout`
 * field; `side` and `stacked` are also what a pasted signature is read as.
 */
export const LAYOUT_SLOTS = {
  side: { photo: true, logo: false },
  columns: { photo: true, logo: false },
  corporate: { photo: false, logo: true },
  dual: { photo: true, logo: true },
  panel: { photo: true, logo: false },
  band: { photo: true, logo: false },
  centered: { photo: true, logo: false },
  stacked: { photo: true, logo: false },
  rule: { photo: false, logo: true },
  details: { photo: false, logo: true },
  text: { photo: false, logo: false },
} as const;

export type LayoutKey = keyof typeof LAYOUT_SLOTS;
export const LAYOUT_KEYS = Object.keys(LAYOUT_SLOTS) as LayoutKey[];
