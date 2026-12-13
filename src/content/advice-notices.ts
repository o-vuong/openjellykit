/**
 * Which tools carry a "this is not professional advice" notice above them, and which kind.
 *
 * Legal: every document generator in the business "Contracts & legal" group. Financial: the
 * money groups (finance, pricing and tax, pay). Health: the few calculators whose results are
 * about the body. A preset route takes the notice of the tool it opens. Pure data, kept apart
 * from the tools so the list can be read and changed in one place.
 */
import { categoryGroups } from './category-groups';

export type AdviceKind = 'legal' | 'financial' | 'health';

const BY_GROUP: Readonly<Record<string, AdviceKind>> = {
  'business/legal': 'legal',
  'business/finance': 'financial',
  'business/pricing': 'financial',
  'business/work': 'financial',
};

const HEALTH_TOOLS: ReadonlySet<string> = new Set([
  'calc/bmi-calculator',
  'calc/calorie-calculator',
  'calc/body-fat-calculator',
  'calc/sleep-calculator',
  'calc/due-date-calculator',
]);

const kinds = new Map<string, AdviceKind>();
for (const [category, groups] of Object.entries(categoryGroups)) {
  for (const group of groups) {
    const kind = BY_GROUP[`${category}/${group.id}`];
    if (!kind) continue;
    for (const slug of group.tools) kinds.set(`${category}/${slug}`, kind);
  }
}
for (const id of HEALTH_TOOLS) kinds.set(id, 'health');

/** The notice a tool shows, by the id of the tool whose code runs (its host), or null. */
export function adviceKind(hostId: string): AdviceKind | null {
  return kinds.get(hostId) ?? null;
}
