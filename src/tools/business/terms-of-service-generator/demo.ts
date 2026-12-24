import { createDemo, demoBusiness, demoLongDate, demoValues, type Demo } from '@/engines/demo-data';
import { fields, type Options } from './options';
import { s } from './strings';

/** Complete, made-up terms of service for an invented business at a `.example` address. */
export function demoAnswers(demo: Demo = createDemo()): Partial<Options> {
  const business = demoBusiness(demo, 'hello');
  return demoValues(fields, demo, {
    orgName: business.name,
    website: business.website,
    contactEmail: business.email,
    effectiveDate: demoLongDate(demo.date(demo.int(0, 14))),
    minAge: demo.pick([13, 16, 18]),
    governingLaw: demo.pick(s.demoLaws.split('|')),
    noticeDays: demo.pick([14, 30]),
  });
}
