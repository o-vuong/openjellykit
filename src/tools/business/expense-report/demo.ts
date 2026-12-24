import { createDemo, type Demo } from '@/engines/demo-data';
import type { Options } from './options';
import { s } from './strings';

/** One made-up expense line, in the `date|category|description|amount` form `sampleRows` reads. */
export type DemoExpenses = { values: Partial<Options>; rows: string };

/** A complete, made-up expense report: an employee's trip of a few days last month. */
export function demoExpenses(demo: Demo = createDemo()): DemoExpenses {
  const trip = demo.place();
  const start = demo.date(-demo.int(14, 40));
  const lines = demo.some(s.demoExpenses.split('|'), demo.int(4, 7)).map((entry) => {
    const [category = 'other', description = '', low = '10', high = '100'] = entry.split('~');
    const day = demo.dateFrom(start, demo.int(0, 3));
    return {
      day,
      line: `${day}|${category}|${description}|${demo.amount(Number(low), Number(high), 0.05).toFixed(2)}`,
    };
  });
  lines.sort((a, b) => a.day.localeCompare(b.day));
  return {
    values: {
      employee: demo.person(),
      team: demo.pick(s.demoTeams.split('|')),
      purpose: demo.pick(s.demoPurposes(trip.town).split('|')),
      currency: 'USD',
      notes: demo.pick(s.demoNotes.split('|')),
    },
    rows: lines.map((entry) => entry.line).join('\n'),
  };
}
