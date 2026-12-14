import { createDemo, demoValues, type Demo } from '@/engines/demo-data';
import { demoStateAnswers, stateName } from '@/engines/us-contract';
import { fields, type Options } from './options';
import { s } from './strings';

/** A complete, made-up hire: a firm and an employee in one state, a role, pay and terms. */
export function demoAnswers(demo: Demo = createDemo()): Partial<Options> {
  const state = demoStateAnswers(demo);
  const employer = demo.party(state.usState, 1);
  const employee = demo.party(state.usState, 0);
  const startDate = demo.date(demo.int(14, 45));
  return demoValues(fields, demo, {
    ...state,
    employer: employer.name,
    employerAddress: employer.address,
    employee: employee.name,
    employeeAddress: employee.address,
    startDate,
    // Most hires have no end date; a blank one means the job continues until ended.
    endDate: demo.chance(0.2) ? demo.addMonths(startDate, 12) : '',
    jobTitle: demo.pick(s.demoJobs.split('|')),
    duties: s.demoDuties,
    location: s.demoLocation(employer.place.town),
    hoursPerWeek: demo.pick([35, 37, 40, 40]),
    pay: s.demoPay(demo.amount(52_000, 140_000, 500).toLocaleString('en-US')),
    bonus: demo.pick(s.demoBonuses.split('|')),
    equity: demo.pick(s.demoEquity.split('|')),
    leave: demo.pick(s.demoLeave.split('|')),
    benefits: demo.pick(s.demoBenefits.split('|')),
    probationMonths: demo.pick([0, 3, 3, 6]),
    noticeWeeks: demo.pick([2, 4, 4, 8]),
    nonCompeteMonths: demo.pick([6, 12]),
    nonCompeteArea: s.demoArea(employer.place.town, stateName(state.usState)),
    signer: employer.signer,
  });
}
