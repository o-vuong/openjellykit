import { stateField } from '@/engines/us-contract';
import { field, type Fields, type FieldValues } from '@/lib/fields';
import { s } from './strings';

export const MAX_NAME = 200;
export const MAX_TEXT = 1200;

const name = (label: string, placeholder: string, help?: string) =>
  field.text(label, '', { placeholder, maxLength: MAX_NAME, ...(help ? { help } : {}) });

export const fields = {
  seller: name(s.seller, s.personPlaceholder),
  sellerAddress: name(s.sellerAddress, s.addressPlaceholder),
  buyer: name(s.buyer, s.personPlaceholder),
  buyerAddress: name(s.buyerAddress, s.addressPlaceholder),
  saleDate: field.text(s.saleDate, '', {
    placeholder: s.datePlaceholder,
    maxLength: 20,
    help: s.dateHelp,
  }),
  kind: field.segmented(s.kind, { item: s.kindItem, vehicle: s.kindVehicle }, 'item'),
  description: field.text(s.description, '', {
    multiline: true,
    maxLength: MAX_TEXT,
    placeholder: s.descriptionPlaceholder,
    help: s.descriptionHelp,
  }),
  vehicle: name(s.vehicle, s.vehiclePlaceholder, s.vehicleOnly),
  vin: name(s.vin, s.vinPlaceholder, s.vehicleOnly),
  odometer: name(s.odometer, s.odometerPlaceholder, s.vehicleOnly),
  odometerStatus: field.select(
    s.odometerStatus,
    { actual: s.odometerActual, exceeds: s.odometerExceeds, notActual: s.odometerNotActual },
    'actual',
    { help: s.vehicleOnly, when: (values) => values.kind === 'vehicle' },
  ),
  price: name(s.price, s.pricePlaceholder, s.priceHelp),
  lienHolder: name(s.lienHolder, s.lienHolderPlaceholder, s.lienHolderHelp),
  payment: field.select(
    s.payment,
    { cash: s.payCash, transfer: s.payTransfer, check: s.payCheck, other: s.payOther },
    'cash',
  ),
  condition: field.segmented(s.condition, { asIs: s.asIs, warranty: s.withWarranty }, 'asIs'),
  warranty: name(s.warranty, s.warrantyPlaceholder, s.warrantyHelp),
  usState: stateField(),
  governingLaw: field.text(s.governingLaw, '', {
    placeholder: s.lawPlaceholder,
    maxLength: MAX_NAME,
    help: s.lawHelp,
    when: (values) => values.usState === 'none',
  }),
  witness: field.toggle(s.witness, false, { help: s.witnessHelp }),
  notarize: field.toggle(s.notarize, false, { help: s.notarizeHelp }),
  notaryState: field.text(s.notaryState, '', {
    placeholder: s.notaryStatePlaceholder,
    maxLength: MAX_NAME,
    help: s.notaryOnly,
    when: (values) => values.notarize === true && values.usState === 'none',
  }),
  notaryCounty: field.text(s.notaryCounty, '', {
    placeholder: s.notaryCountyPlaceholder,
    maxLength: MAX_NAME,
    when: (values) => values.notarize === true,
  }),
  pageSize: field.segmented(s.pageSize, { letter: s.letter, a4: s.a4, legal: s.legal }, 'letter', {
    help: s.pageSizeHelp,
  }),
} satisfies Fields;

export type Options = FieldValues<typeof fields>;
