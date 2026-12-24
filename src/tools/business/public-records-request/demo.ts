import { createDemo, demoValues, type Demo } from '@/engines/demo-data';
import { writtenDate } from '@/engines/agreement-document';
import { fields, type Options } from './options';
import { s } from './strings';

/** A complete, made-up request: a resident asking a town office for a set of records. */
export function demoAnswers(demo: Demo = createDemo()): Partial<Options> {
  const requester = demo.party(undefined, 0.2);
  const office = demo.place(requester.place.state);
  const topic = demo.int(0, s.demoRecords.split('|').length - 1);
  const from = demo.date(-demo.int(500, 800));
  return demoValues(fields, demo, {
    requester: requester.name,
    requesterAddress: requester.address,
    contact: demo.email(requester.contact),
    agency: s.demoAgencies(office.town).split('|')[topic],
    officer: s.officerPlaceholder,
    agencyAddress: office.address,
    letterDate: demo.today,
    law: s.lawPlaceholder,
    records: s.demoRecords.split('|')[topic],
    period: s.demoPeriod(writtenDate(from), writtenDate(demo.date(-demo.int(10, 60)))),
    feeLimit: demo.pick(s.demoFeeLimits.split('|')),
    purpose: s.demoPurposes.split('|')[topic],
  });
}
