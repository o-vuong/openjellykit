import { field, type Fields, type FieldValues } from '@/lib/fields';
import { s } from './strings';

export const fields = {
  orgName: field.text(s.orgName, s.sampleOrg, { maxLength: 120 }),
  website: field.text(s.website, s.sampleWebsite, { maxLength: 200, inputMode: 'url' }),
  contactEmail: field.text(s.contactEmail, s.sampleEmail, { maxLength: 200, inputMode: 'email' }),
  effectiveDate: field.text(s.effectiveDate, '', { maxLength: 60, help: s.effectiveDateHelp }),
  sells: field.select(
    s.sells,
    {
      goods: s.sellsGoods,
      digital: s.sellsDigital,
      services: s.sellsServices,
      subscriptions: s.sellsSubscriptions,
    },
    'goods',
  ),
  returnDays: field.number(s.returnDays, 30, {
    min: 0,
    max: 365,
    step: 1,
    unit: s.days,
    help: s.returnDaysHelp,
  }),
  condition: field.select(
    s.condition,
    { unused: s.conditionUnused, any: s.conditionAny },
    'unused',
    { help: s.goodsOnly },
  ),
  refundTo: field.select(
    s.refundTo,
    { original: s.refundOriginal, credit: s.refundCredit, either: s.refundEither },
    'original',
  ),
  processingDays: field.number(s.processingDays, 10, { min: 1, max: 60, step: 1, unit: s.days }),
  returnShipping: field.select(
    s.returnShipping,
    { customer: s.shippingCustomer, business: s.shippingBusiness },
    'customer',
    { help: s.goodsOnly },
  ),
  restockingPercent: field.number(s.restocking, 0, {
    min: 0,
    max: 50,
    step: 1,
    unit: s.percent,
    help: s.goodsOnly,
  }),
  exchanges: field.toggle(s.exchanges, true, { help: s.goodsOnly }),
  nonReturnable: field.text(s.nonReturnable, '', {
    multiline: true,
    maxLength: 1500,
    placeholder: s.nonReturnablePlaceholder,
    help: s.nonReturnableHelp,
  }),
} satisfies Fields;

export type Options = FieldValues<typeof fields>;
