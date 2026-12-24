import { createDemo, demoMoney, demoValues, type Demo } from '@/engines/demo-data';
import { demoStateAnswers } from '@/engines/us-contract';
import { fields, type Options } from './options';
import { s } from './strings';

/** VIN letters: every capital but I, O and Q, which a VIN never uses. */
const VIN_CHARACTERS = 'ABCDEFGHJKLMNPRSTUVWXYZ0123456789';

/** A complete, made-up sale: a seller and buyer in one state, an item or a vehicle, a price. */
export function demoAnswers(demo: Demo = createDemo()): Partial<Options> {
  const state = demoStateAnswers(demo);
  const seller = demo.party(state.usState, 0.2);
  const buyer = demo.party(state.usState, 0.2);
  const kind = demo.chance(0.5) ? 'vehicle' : 'item';
  const condition = demo.chance(0.7) ? 'asIs' : 'warranty';
  const vin = Array.from({ length: 17 }, () => demo.pick([...VIN_CHARACTERS])).join('');
  return demoValues(fields, demo, {
    ...state,
    seller: seller.name,
    sellerAddress: seller.address,
    buyer: buyer.name,
    buyerAddress: buyer.address,
    saleDate: demo.date(demo.int(0, 7)),
    kind,
    // For a vehicle the description lists what goes with it; for an item, the item itself.
    description: demo.pick((kind === 'vehicle' ? s.demoVehicleExtras : s.demoItems).split('|')),
    vehicle: demo.pick(s.demoVehicles.split('|')),
    vin,
    odometer: s.demoMiles(demo.amount(18_000, 120_000, 100).toLocaleString('en-US')),
    odometerStatus: 'actual',
    price: demoMoney(
      kind === 'vehicle' ? demo.amount(6_000, 28_000, 250) : demo.amount(150, 4_500, 25),
    ),
    // Most things sold privately are owned outright: blank means no lien.
    lienHolder: demo.chance(0.25) ? demo.pick(s.demoLienHolders.split('|')) : '',
    condition,
    warranty: demo.pick(s.demoWarranties.split('|')),
  });
}
