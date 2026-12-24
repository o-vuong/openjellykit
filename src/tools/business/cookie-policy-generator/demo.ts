import { createDemo, demoBusiness, demoLongDate, demoValues, type Demo } from '@/engines/demo-data';
import { fields, type Options } from './options';
import { s } from './strings';

/** A complete, made-up cookie policy for an invented business at a `.example` address. */
export function demoAnswers(demo: Demo = createDemo()): Partial<Options> {
  const business = demoBusiness(demo, 'privacy');
  return demoValues(fields, demo, {
    orgName: business.name,
    website: business.website,
    contactEmail: business.email,
    effectiveDate: demoLongDate(demo.date(demo.int(0, 14))),
    cookieList: s.demoCookies(business.website),
    privacyUrl: s.demoPrivacyUrl(business.website),
  });
}
