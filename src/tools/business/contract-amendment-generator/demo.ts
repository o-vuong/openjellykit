import { createDemo, demoValues, type Demo } from '@/engines/demo-data';
import { fields, type Options } from './options';
import { s } from './strings';

/** A complete, made-up amendment: the original agreement a while ago, the changes from now on. */
export function demoAnswers(demo: Demo = createDemo()): Partial<Options> {
  const first = demo.party(undefined, 1);
  const second = demo.party(undefined, 0.5);
  const change = demo.int(0, s.demoChanges.split('|').length - 1);
  const effectiveDate = demo.date(demo.int(0, 10));
  return demoValues(fields, demo, {
    firstParty: first.name,
    secondParty: second.name,
    agreementName: demo.pick(s.demoAgreements.split('|')),
    agreementDate: demo.date(-demo.int(120, 900)),
    effectiveDate,
    changesEffective: demo.dateFrom(effectiveDate, demo.pick([0, 0, 15, 30])),
    changes: s.demoChanges.split('|')[change],
    reason: s.demoReasons.split('|')[change],
    firstSigner: first.signer,
    secondSigner: second.signer,
  });
}
