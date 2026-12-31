import { createDemo, demoValues, type Demo } from '@/engines/demo-data';
import { code } from '@/lib/strings';
import { fields, type Options } from './options';
import { s } from './strings';

/**
 * A complete, made-up signature. The template, color and font stay as chosen, and so do the image
 * addresses: there is no made-up picture for a mail app to load.
 */
export function demoAnswers(demo: Demo = createDemo()): Partial<Options> {
  const company = demo.company();
  const website = demo.website(company);
  const name = demo.person();
  const { street, town, state, zip } = demo.place();
  const [jobTitle = '', detail = '', buttonText = ''] = demo
    .pick(s.demoRoles.split('|'))
    .split(';');
  return demoValues(
    fields,
    demo,
    {
      name,
      jobTitle,
      company,
      detail,
      phone: demo.phone(),
      mobile: demo.phone(),
      email: demo.email(name, website),
      website,
      address: `${street}, ${town}, ${state} ${zip}`,
      linkedin: s.sampleLinkedin,
      x: s.sampleX,
      buttonText,
      buttonUrl: code`https://${website}/`,
      disclaimer: demo.pick(s.demoNotes.split('|')),
    },
    {
      keep: [
        'layout',
        'accent',
        'font',
        'socialStyle',
        'monogram',
        'photoUrl',
        'photoShape',
        'photoSize',
        'logoUrl',
        'logoWidth',
        'signatureUrl',
        'signatureWidth',
        'bannerUrl',
        'bannerLink',
        'bannerAlt',
      ],
    },
  );
}
