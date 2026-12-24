import { createDemo, demoBusiness, demoLongDate, demoValues, type Demo } from '@/engines/demo-data';
import { fields, type Options } from './options';
import { s } from './strings';

/** A complete, made-up privacy policy for an invented business at a `.example` address. */
export function demoAnswers(demo: Demo = createDemo()): Partial<Options> {
  const business = demoBusiness(demo, 'privacy');
  return demoValues(fields, demo, {
    orgName: business.name,
    website: business.website,
    contactEmail: business.email,
    address: business.address,
    effectiveDate: demoLongDate(demo.date(demo.int(0, 14))),
    namedProcessors: s.demoProcessors(demo.company(), demo.company()),
    retentionMonths: demo.pick([12, 24, 36]),
  });
}
