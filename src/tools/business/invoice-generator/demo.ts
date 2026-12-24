import { emptyLine, type DocumentDraft, type DocumentKind } from '@/engines/business-docs';
import { createDemo, type Demo } from '@/engines/demo-data';
import { s } from './strings';

/** The letters each kind's number starts with: codes, not words. */
const PREFIX: Record<DocumentKind, string> = {
  invoice: 'INV',
  proforma: 'PF',
  quote: 'QT',
  receipt: 'RC',
  bill: 'BL',
  'credit-note': 'CN',
  'purchase-order': 'PO',
  'packing-slip': 'PS',
};

/** Days from the issue date to the second date: due, valid until or delivery, by kind. */
const SECOND_DATE: Partial<Record<DocumentKind, number>> = {
  invoice: 30,
  proforma: 14,
  quote: 30,
  bill: 15,
  'purchase-order': 21,
  'packing-slip': 3,
};

/**
 * A complete, made-up document of `kind`: two invented firms, three to five lines from a small
 * catalogue with prices that vary each time, and the details every kind can show.
 */
export function demoDraft(kind: DocumentKind, demo: Demo = createDemo()): DocumentDraft {
  const seller = demo.party(undefined, 1);
  const buyer = demo.party(undefined, 1);
  const town = (place: typeof seller.place) => s.demoTown(place.town, place.state, place.zip);
  const lines = demo.some(s.demoItems.split('|'), demo.int(3, 5)).map((entry) => {
    const [description = '', sku = '', low = '10', high = '100'] = entry.split('~');
    const discounted = demo.chance(0.2);
    return {
      ...emptyLine(),
      description,
      sku,
      quantity: String(demo.pick([1, 1, 1, 2, 3, 5])),
      unitPrice: demo.amount(Number(low), Number(high), 5).toFixed(2),
      discountPercent: discounted ? String(demo.pick([5, 10, 15])) : '',
      taxPercent: '',
    };
  });
  const tax = demo.pick(['6', '7.25', '8.25', '8.875']);
  for (const line of lines) line.taxPercent = tax;
  const issueDate = demo.today;
  const days = SECOND_DATE[kind];
  return {
    number: `${PREFIX[kind]}-${demo.today.slice(0, 4)}-${String(demo.int(1, 240)).padStart(3, '0')}`,
    issueDate,
    secondDate: days === undefined ? '' : demo.dateFrom(issueDate, days),
    // A credit note names the invoice it corrects; a purchase order the quote it accepts; the
    // rest the buyer's purchase order.
    reference:
      kind === 'credit-note'
        ? `INV-${demo.today.slice(0, 4)}-${String(demo.int(1, 240)).padStart(3, '0')}`
        : `${kind === 'purchase-order' ? 'QT' : 'PO'}-${demo.int(1000, 9999)}`,
    from: s.demoFrom(
      seller.name,
      seller.place.street,
      town(seller.place),
      demo.email('billing', demo.website(seller.name)),
    ),
    to: s.demoTo(buyer.name, buyer.place.street, town(buyer.place)),
    shipTo: s.demoShipTo(buyer.name, demo.place(buyer.place.state).street, town(buyer.place)),
    paymentMethod: demo.pick(s.demoMethods.split('|')),
    paymentTerms: demo.pick(s.demoTerms.split('|')),
    incoterms: `DAP ${buyer.place.town}`,
    shippingMethod: demo.pick(s.demoShipping.split('|')),
    reason: demo.pick(s.demoReasons.split('|')),
    notes: demo.pick(s.demoNotes.split('|')),
    amountPaid: '',
    lines,
  };
}
