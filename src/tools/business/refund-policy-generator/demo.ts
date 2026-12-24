import { createDemo, demoBusiness, demoLongDate, demoValues, type Demo } from '@/engines/demo-data';
import { fields, type Options } from './options';
import { s } from './strings';

/** A complete, made-up refund policy for an invented business at a `.example` address. */
export function demoAnswers(demo: Demo = createDemo()): Partial<Options> {
  const business = demoBusiness(demo, 'support');
  return demoValues(fields, demo, {
    orgName: business.name,
    website: business.website,
    contactEmail: business.email,
    effectiveDate: demoLongDate(demo.date(demo.int(0, 14))),
    returnDays: demo.pick([14, 30, 30, 60]),
    processingDays: demo.pick([5, 7, 10]),
    restockingPercent: demo.pick([0, 0, 10, 15]),
    nonReturnable: demo.pick(s.demoNonReturnable.split('|')),
  });
}
