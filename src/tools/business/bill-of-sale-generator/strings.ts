import { defineStrings } from '@/lib/strings';

export const s = defineStrings('business/bill-of-sale-generator', {
  // Controls
  seller: 'Seller',
  personPlaceholder: 'Name or company',
  sellerAddress: 'Seller’s address',
  addressPlaceholder: 'Street, city, postcode',
  buyer: 'Buyer',
  buyerAddress: 'Buyer’s address',
  saleDate: 'Date of sale',
  datePlaceholder: 'YYYY-MM-DD',
  dateHelp: 'Leave empty to fill it in by hand.',
  kind: 'What is sold',
  kindItem: 'Goods',
  kindVehicle: 'A vehicle',
  description: 'Description',
  descriptionPlaceholder:
    'Trek Domane AL 2 road bike, 56 cm, blue, serial WTU123A4567\nPump and two spare tubes',
  descriptionHelp:
    'One item per line, with serial numbers where there are any. For a vehicle, use this for extras sold with it.',
  vehicle: 'Year, make and model',
  vehiclePlaceholder: '2019 Honda Civic EX, silver',
  vehicleOnly: 'Only used for a vehicle.',
  vin: 'VIN or registration',
  vinPlaceholder: '2HGFC2F69KH500000',
  odometer: 'Odometer reading',
  odometerPlaceholder: '48,200 miles',
  price: 'Price',
  pricePlaceholder: 'USD 950',
  priceHelp: 'The amount with its currency.',
  payment: 'Paid by',
  payCash: 'Cash',
  payTransfer: 'Bank transfer',
  payCheck: 'Cheque',
  payOther: 'Another agreed method',
  condition: 'Sold',
  asIs: 'As is',
  withWarranty: 'With a warranty',
  warranty: 'Warranty',
  warrantyPlaceholder:
    'the engine and gearbox are free of defects for 30 days from the date of sale',
  warrantyHelp: 'Completes “The Seller warrants that…”. Only used with a warranty.',
  governingLaw: 'Governing law',
  lawPlaceholder: 'the State of New York',
  lawHelp: 'The country, state or province whose law applies.',
  witness: 'Add a witness line',
  witnessHelp: 'Some places ask for a witness or a notary for vehicle sales.',
  pageSize: 'PDF page size',
  letter: 'Letter',
  a4: 'A4',
  previewLabel: 'Bill of sale preview',
  notAdvice:
    'This is a general template, not legal advice. Vehicles, boats and firearms usually need official transfer forms as well, and some places require a notarised bill of sale or a set odometer statement. Consumer law may also limit “as is” sales by a business. Check the rules where the sale takes place.',

  // The document
  title: 'Bill of Sale',
  titleVehicle: 'Vehicle Bill of Sale',
  opening: (date: string, seller: string, buyer: string) =>
    `This Bill of Sale is made on ${date} between ${seller} (the “Seller”) and ${buyer} (the “Buyer”).`,
  goodsHeading: 'Property Sold',
  goodsLead: 'The Seller sells and transfers to the Buyer the following (the “Property”):',
  goodsBlank:
    'The Seller sells and transfers to the Buyer the following (the “Property”): ____________________',
  vehicleText: (vehicle: string, vin: string, odometer: string) =>
    `The Seller sells and transfers to the Buyer the following vehicle (the “Property”): ${vehicle}, vehicle identification or registration number ${vin}, with an odometer reading of ${odometer} at the time of sale.`,
  extrasHeading: 'Included with the Vehicle',
  vehicleExtras: 'The following are sold with the vehicle and form part of the Property:',
  odometerHeading: 'Odometer Statement',
  odometerStatement:
    'The Seller states that, to the best of the Seller’s knowledge, the odometer reading above is the actual distance the vehicle has travelled, unless the Seller has told the Buyer otherwise in writing.',
  priceHeading: 'Price and Payment',
  priceText: (price: string, method: string) =>
    `The Buyer pays the Seller ${price} for the Property, ${method}. The Seller acknowledges receipt of payment in full.`,
  methodCash: 'in cash',
  methodTransfer: 'by bank transfer',
  methodCheck: 'by cheque',
  methodOther: 'by the method the Parties have agreed',
  titleHeading: 'Ownership',
  ownership:
    'The Seller confirms that the Seller owns the Property and has the right to sell it, and that it is free of any loan, lien or other claim. Ownership and risk pass to the Buyer when this Bill of Sale is signed and the price is paid.',
  conditionHeading: 'Condition',
  asIsText:
    'The Property is sold as is, in its present condition. The Buyer has had the chance to inspect it. Apart from the confirmation of ownership above, the Seller gives no warranty about its condition or fitness for any purpose, as far as the law allows.',
  warrantyText: (warranty: string) =>
    `The Seller warrants that ${warranty}. Apart from this and the confirmation of ownership above, the Property is sold as is and the Seller gives no other warranty, as far as the law allows.`,
  transferHeading: 'Transfer Documents',
  transferVehicle:
    'The Seller shall hand over the keys and the title or registration document, and each Party shall complete any official form needed to record the change of owner. The Buyer is responsible for registration, tax and insurance from the date of sale.',
  lawHeading: 'Governing Law',
  law: (place: string) => `This Bill of Sale is governed by the laws of ${place}.`,
  signatureLead: 'Signed by the Parties on the dates below.',
  sellerRole: 'Seller',
  buyerRole: 'Buyer',
  witnessRole: 'Witness',
});
