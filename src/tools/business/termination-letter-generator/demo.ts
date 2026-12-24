import { createDemo, demoValues, type Demo } from '@/engines/demo-data';
import { writtenDate } from '@/engines/agreement-document';
import { fields, type Options } from './options';
import { s } from './strings';

/** A complete, made-up termination: a firm ending a job with a last day a few weeks out. */
export function demoAnswers(demo: Demo = createDemo()): Partial<Options> {
  const employer = demo.party(undefined, 1);
  const employee = demo.party(employer.place.state, 0);
  const lastDay = demo.date(demo.int(14, 30));
  const benefitsEnd = demo.monthStart(1);
  const hr = demo.person();
  return demoValues(fields, demo, {
    employer: employer.name,
    employerAddress: employer.address,
    employee: employee.name,
    employeeAddress: employee.address,
    jobTitle: demo.pick(s.demoJobs.split('|')),
    letterDate: demo.today,
    lastDay,
    // The details name written warnings, which fit these two reasons.
    reason: demo.pick(['performance', 'probation'] as const),
    details: s.demoDetails(
      writtenDate(demo.date(-demo.int(60, 90))),
      writtenDate(demo.date(-demo.int(10, 40))),
    ),
    finalPayDate: demo.dateFrom(lastDay, demo.pick([0, 5, 7])),
    severance: demo.pick(s.demoSeverance.split('|')),
    benefitsEnd: s.demoBenefitsEnd(writtenDate(benefitsEnd)),
    property: demo.pick(s.demoProperty.split('|')),
    contact: s.demoContact(hr, demo.email(hr, demo.website(employer.name))),
    signer: employer.signer,
  });
}
