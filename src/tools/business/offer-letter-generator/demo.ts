import { createDemo, demoValues, type Demo } from '@/engines/demo-data';
import { fields, type Options } from './options';
import { s } from './strings';

/** A complete, made-up offer: a firm, a candidate, a role starting in a few weeks. */
export function demoAnswers(demo: Demo = createDemo()): Partial<Options> {
  const employer = demo.party(undefined, 1);
  const candidate = demo.party(employer.place.state, 0);
  const role = demo.int(0, s.demoJobs.split('|').length - 1);
  return demoValues(fields, demo, {
    employer: employer.name,
    employerAddress: employer.address,
    candidate: candidate.name,
    candidateAddress: candidate.address,
    letterDate: demo.today,
    jobTitle: s.demoJobs.split('|')[role],
    startDate: demo.date(demo.int(21, 45)),
    manager: s.demoManagers.split('|')[role],
    location: s.demoLocation(employer.place.town),
    pay: s.demoPay(demo.amount(52_000, 140_000, 500).toLocaleString('en-US')),
    bonus: demo.pick(s.demoBonuses.split('|')),
    leave: demo.pick(s.demoLeave.split('|')),
    benefits: demo.pick(s.demoBenefits.split('|')),
    probationMonths: demo.pick([0, 3, 6]),
    acceptBy: demo.date(demo.int(5, 10)),
    signer: employer.signer,
  });
}
