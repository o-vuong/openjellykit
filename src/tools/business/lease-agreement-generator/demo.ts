import { createDemo, demoMoney, demoValues, type Demo } from '@/engines/demo-data';
import { demoStateAnswers } from '@/engines/us-contract';
import { fields, type Options } from './options';
import { s } from './strings';

/** A complete, made-up lease: a landlord, two tenants, a home in one state, rent and terms. */
export function demoAnswers(demo: Demo = createDemo()): Partial<Options> {
  const state = demoStateAnswers(demo);
  const landlord = demo.party(state.usState, 0.6);
  const first = demo.person();
  const second = demo.person();
  const tenants = s.demoTenants(first, second);
  const home = demo.place(state.usState);
  const startDate = demo.monthStart(demo.int(0, 1));
  const rent = demo.amount(900, 3_800, 25);
  const children = demo.pick(s.demoChildren.split('|'));
  return demoValues(fields, demo, {
    ...state,
    landlord: landlord.name,
    landlordAddress: landlord.address,
    tenant: tenants,
    property: home.address,
    occupants: s.demoOccupants(tenants, children),
    parking: demo.pick(s.demoParking.split('|')),
    term: demo.chance(0.75) ? 'fixed' : 'monthly',
    startDate,
    endDate: demo.dateFrom(demo.addMonths(startDate, 12), -1),
    noticeDays: demo.pick([30, 30, 60]),
    rent: demoMoney(rent),
    dueDay: 1,
    lateFee: demoMoney(demo.pick([25, 50, 75, 100])),
    deposit: demoMoney(rent),
    includedUtilities: demo.pick(s.demoIncluded.split('|')),
    earlyFee: demo.pick(s.demoEarlyFees.split('|')),
    insuranceAmount: demo.pick(s.demoInsurance.split('|')),
    guarantorName: demo.person(),
    repairCap: s.repairCapDefault,
  });
}
