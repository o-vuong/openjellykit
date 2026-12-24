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
  payCheck: 'Check',
  payOther: 'Another agreed method',
  condition: 'Sold',
  asIs: 'As is',
  withWarranty: 'With a warranty',
  warranty: 'Warranty',
  warrantyPlaceholder:
    'the engine and gearbox are free of defects for 30 days from the date of sale',
  warrantyHelp: 'Completes “The Seller warrants that…”. Only used with a warranty.',
  odometerStatus: 'The odometer reading is',
  odometerActual: 'The actual mileage',
  odometerExceeds: 'Past the odometer’s limit',
  odometerNotActual: 'Not the actual mileage',
  lienHolder: 'Loan to be paid off',
  lienHolderPlaceholder: 'First National Bank',
  lienHolderHelp: 'The lender that holds a lien on the property. Leave empty if there is none.',
  governingLaw: 'Governing law',
  lawPlaceholder: 'the State of New York',
  lawHelp: 'The country, state or province whose law applies.',
  witness: 'Add a witness line',
  witnessHelp: 'Some places ask for a witness or a notary for vehicle sales.',
  notarize: 'Valid only when notarized',
  notarizeHelp:
    'Adds a clause that makes notarization a condition, and a certificate for the notary to complete. Some places require the notary’s own certificate wording instead.',
  notaryState: 'Notarized in (state or country)',
  notaryStatePlaceholder: 'Texas',
  notaryCounty: 'County or city',
  notaryCountyPlaceholder: 'Travis County',
  notaryOnly: 'Only used when notarization is switched on.',
  pageSize: 'PDF page size',
  letter: 'Letter',
  a4: 'A4',
  previewLabel: 'Bill of sale preview',
  notAdvice:
    'This is a general template, not legal advice. Vehicles, boats and firearms usually need official transfer forms as well, and some places require a notarized bill of sale or a set odometer statement. Consumer law may also limit “as is” sales by a business. Check the rules where the sale takes place.',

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
    'The Seller states that, to the best of the Seller’s knowledge, the odometer reading above is the actual distance the vehicle has traveled, unless the Seller has told the Buyer otherwise in writing.',
  odometerFederal:
    'Federal law (and State law, if applicable) requires that you state the mileage upon transfer of ownership. Failure to complete or providing a false statement may result in fines and/or imprisonment.',
  odometerCertifyActual:
    'The Seller certifies that, to the best of the Seller’s knowledge, the odometer reading stated above reflects the actual mileage of the vehicle.',
  odometerCertifyExceeds:
    'The Seller certifies that, to the best of the Seller’s knowledge, the odometer reading stated above reflects the amount of mileage in excess of the odometer’s mechanical limits.',
  odometerCertifyNotActual:
    'The Seller certifies that the odometer reading stated above is NOT the actual mileage of the vehicle. WARNING – ODOMETER DISCREPANCY.',
  odometerBuyer:
    'By signing below, the Buyer acknowledges the Seller’s odometer statement. The names and addresses of the Seller and the Buyer, the description of the vehicle and the date of transfer are stated above.',
  claimsNone: 'free of any loan, lien or other claim',
  claimsLien: (holder: string) =>
    `free of any loan, lien or other claim except the lien of ${holder}, which the Seller shall pay off in full out of the price and have released within 10 business days of the sale`,
  taxesHeading: 'Taxes and Fees',
  taxes:
    'The Buyer shall pay any sales, use or transfer tax on this sale and any fee for titling or registering the Property in the Buyer’s name.',
  asIsUs:
    'THE PROPERTY IS SOLD “AS IS” AND “WITH ALL FAULTS”, IN ITS PRESENT CONDITION. EXCEPT FOR THE CONFIRMATION OF OWNERSHIP ABOVE, THE SELLER MAKES NO WARRANTY OF ANY KIND, EXPRESS OR IMPLIED, INCLUDING ANY IMPLIED WARRANTY OF MERCHANTABILITY OR OF FITNESS FOR A PARTICULAR PURPOSE, TO THE EXTENT THE LAW ALLOWS. The Buyer has had the chance to inspect the Property and relies on that inspection and not on anything the Seller has said about its condition.',
  billName: 'this Bill of Sale',
  priceHeading: 'Price and Payment',
  priceText: (price: string, method: string) =>
    `The Buyer pays the Seller ${price} for the Property, ${method}. The Seller acknowledges receipt of payment in full.`,
  priceCheck: (price: string) =>
    `The Buyer pays the Seller ${price} for the Property by check. The Seller acknowledges receipt of the check.`,
  methodCash: 'in cash',
  methodTransfer: 'by bank transfer',
  methodCheck: 'by check',
  methodOther: 'by the method the Parties have agreed',
  titleHeading: 'Ownership',
  ownership: (claims: string) =>
    `The Seller confirms that the Seller owns the Property and has the right to sell it, and that it is ${claims}. The Seller shall defend the Buyer against any claim that someone else owned the Property or held a lien on it before the sale, and shall make good the Buyer’s loss if such a claim succeeds. Ownership and risk pass to the Buyer when this Bill of Sale is signed and the price is paid.`,
  ownershipCheck: (claims: string) =>
    `The Seller confirms that the Seller owns the Property and has the right to sell it, and that it is ${claims}. The Seller shall defend the Buyer against any claim that someone else owned the Property or held a lien on it before the sale, and shall make good the Buyer’s loss if such a claim succeeds. Ownership passes to the Buyer when this Bill of Sale is signed and the bank has paid the check. Risk passes to the Buyer when the Buyer takes the Property.`,
  conditionHeading: 'Condition',
  asIsText:
    'The Property is sold as is, in its present condition. The Buyer has had the chance to inspect it. Apart from the confirmation of ownership above, the Seller gives no warranty about its condition or fitness for any purpose, as far as the law allows.',
  warrantyText: (warranty: string) =>
    `The Seller warrants that ${warranty}. Apart from this and the confirmation of ownership above, the Property is sold as is and the Seller gives no other warranty, as far as the law allows.`,
  transferHeading: 'Transfer Documents',
  transferVehicle:
    'The Seller shall hand over the keys and the title or registration document, and each Party shall complete any official form needed to record the change of owner. The Buyer is responsible for registration, tax and insurance from the date of sale.',
  notaryDocument: 'This Bill of Sale',
  signatureLead: 'Signed by the Parties on the dates below.',
  sellerRole: 'Seller',
  buyerRole: 'Buyer',
  witnessRole: 'Witness',
  // Demo answers: made-up examples, `|` between entries.
  demoItems:
    'Specialized Allez road bike, 54 cm, red, serial WSBC604123456\nSaddle bag, pump and two spare tubes|Yamaha U1 upright piano, black polished finish, serial 5123456\nMatching bench|Canon EOS R6 camera body, serial 012345678901\n24-105 mm lens, two batteries and charger|Walnut dining table seating eight\nSix matching chairs|Husqvarna riding lawn mower, model TS 142\nGrass catcher attachment',
  demoVehicleExtras:
    'Two keys and the owner’s manual|Roof rack and a set of winter tires|Floor mats and a cargo cover|Spare tire, jack and tow hitch',
  demoVehicles:
    '2018 Toyota RAV4 XLE, blue|2016 Ford F-150 XLT, white|2020 Honda Accord LX, gray|2017 Subaru Forester Premium, green|2015 Jeep Wrangler Sport, black',
  demoWarranties:
    'the item is free of defects in materials for 30 days from the date of sale|the engine and transmission are free of defects for 30 days from the date of sale|the item works as described for 14 days from the date of sale',
  demoLienHolders: 'Harborlight Credit Union|Stonebridge Auto Finance|Kestrel Community Bank',
  demoMiles: (miles: string) => `${miles} miles`,
});
