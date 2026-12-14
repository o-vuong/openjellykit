import { createDemo, type Demo } from '@/engines/demo-data';
import type { Options } from './options';
import { s } from './strings';

/**
 * A complete, made-up timesheet invoice: a freelancer, a client firm, and five to nine working
 * days of entries from the last few weeks, in the tab-separated layout the box reads.
 */
export function demoTimesheet(demo: Demo = createDemo()): {
  values: Partial<Options>;
  entries: string;
} {
  const freelancer = demo.party(undefined, 0);
  const client = demo.party(undefined, 1);
  const town = (place: typeof client.place) => s.demoTown(place.town, place.state, place.zip);
  const tasks = s.demoTasks.split('|');
  const start = demo.date(-demo.int(21, 35));
  const rows = [s.demoHeader];
  let day = start;
  for (let i = demo.int(5, 9); i > 0; i--) {
    day = demo.dateFrom(day, demo.int(1, 3));
    const hours = demo.amount(1, 7, 0.25);
    rows.push(`${day}\t${demo.pick(tasks)}\t${hours}`);
  }
  return {
    values: {
      from: s.demoFrom(
        freelancer.name,
        freelancer.place.street,
        town(freelancer.place),
        demo.email(freelancer.name),
      ),
      billTo: s.demoBillTo(client.name, client.place.street, town(client.place)),
      invoiceNumber: `INV-${demo.today.slice(0, 4)}-${String(demo.int(1, 240)).padStart(3, '0')}`,
      issueDate: demo.today,
      dueDays: demo.pick([14, 15, 30]),
      currency: 'USD',
      rate: demo.amount(65, 160, 5).toFixed(2),
      dateOrder: 'ymd',
      taxRate: demo.pick(['0', '6', '8.25']),
      taxLabel: s.demoSalesTax,
      notes: s.demoNotes(freelancer.name),
    },
    entries: rows.join('\n'),
  };
}
