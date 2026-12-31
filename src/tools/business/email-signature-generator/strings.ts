import { formatNumber } from '@/lib/format';
import { defineStrings } from '@/lib/strings';

/** Every word this tool shows. Use them as s.<key>; lint rejects text written anywhere else. */
export const s = defineStrings('business/email-signature-generator', {
  groupDetails: 'Details',
  name: 'Full name',
  jobTitle: 'Job title',
  company: 'Company',
  phone: 'Phone',
  mobile: 'Mobile',
  email: 'Email',
  website: 'Website',
  address: 'Address',
  detail: 'Line under your title',
  detailHelp: 'Optional: department, pronouns, a license number or a qualification.',
  photoUrl: 'Photo address (https)',
  photoUrlHelp:
    'Mail clients load the image from where you host it, so it must be a public https link. Leave empty for no image.',
  monogram: 'Show initials when there is no photo',
  monogramHelp: 'A block of your accent color with your initials. It needs no hosted image.',
  photoShape: 'Photo shape',
  circle: 'Round',
  square: 'Square',
  photoSize: 'Photo size',
  px: 'px',
  logoUrl: 'Logo address (https)',
  logoUrlHelp: 'A wide or square logo, best as a PNG with a clear background for dark mode.',
  logoWidth: 'Logo width',
  handwriting: 'Handwritten signature',
  handwritingHelp:
    'Optional: a photo, a scan or a PNG of your signature, shown above your name. It is not uploaded.',
  handwritingDrop: 'Add an image of your signature',
  handwritingChosen: 'Your signature image',
  handwritingReading: 'Reading the image…',
  handwritingSave: 'Save image',
  handwritingRemove: 'Remove',
  clearPaper: 'Remove the paper',
  clearPaperHelp: 'Keeps only the ink, on a clear background. Turn off to use the image as it is.',
  handwritingWidth: 'Signature width',
  signatureUrl: 'Or its address (https)',
  signatureUrlHelp:
    'If the image is on the web, its public address works in more mail apps than a file does. It is used in place of the file.',
  noInk: 'No signature could be found in this image.',
  noInkDetail:
    'Use dark ink on light paper that fills most of the picture, or turn off “Remove the paper” to use the image as it is.',
  handwritingEmbedded:
    'Your signature image is inside the copied signature. Gmail on the web does not show images sent this way. If it is missing after you paste, or in a test message, press Save image and add that file with the picture button of your mail app’s signature editor, or host it and enter its https address.',
  handwritingTooLong: (length: number, limit: number) =>
    `With your signature image inside it, this signature is ${formatNumber(length, 0)} characters of code, and Gmail saves up to ${formatNumber(limit, 0)}. For Gmail, enter an https address for the image instead of a file.`,
  linkedin: 'LinkedIn profile',
  x: 'X profile',
  github: 'GitHub profile',
  instagram: 'Instagram profile',
  facebook: 'Facebook page',
  youtube: 'YouTube channel',
  socialStyle: 'Social links',
  badges: 'Badges',
  textLinks: 'Text',
  buttonText: 'Button',
  buttonPlaceholder: 'Book a meeting',
  buttonHelp: 'Optional: one action, such as booking a call or seeing your listings.',
  buttonUrl: 'Button link',
  bannerUrl: 'Banner image address (https)',
  bannerHelp: 'Optional: a wide picture under the details, shown 420 px wide.',
  bannerLink: 'Banner link',
  bannerAlt: 'Banner description',
  bannerAltHelp: 'Read out by screen readers, and shown when images are blocked.',

  layout: 'Template',
  layoutSide: 'Photo and divider',
  layoutColumns: 'Two columns',
  layoutCorporate: 'Corporate',
  layoutDual: 'Photo and logo',
  layoutPanel: 'Color panel',
  layoutBand: 'Color header',
  layoutCentered: 'Centered',
  layoutStacked: 'Single column',
  layoutRule: 'Executive line',
  layoutDetails: 'Labeled details',
  layoutText: 'Text only',
  accent: 'Accent color',
  font: 'Font',
  sans: 'Arial',
  verdana: 'Verdana',
  trebuchet: 'Trebuchet',
  serif: 'Georgia (serif)',
  disclaimer: 'Closing note',
  disclaimerHelp: 'Optional: a confidentiality notice or a line about your hours.',

  sampleName: 'Jordan Okafor',
  sampleTitle: 'Head of Partnerships',
  sampleCompany: 'Harbourline Logistics',
  samplePhone: '+44 20 7946 0958',
  sampleEmail: 'jordan.okafor@example.com',
  sampleWebsite: 'example.com',
  sampleLinkedin: 'https://www.linkedin.com/in/example',

  sampleX: 'https://x.com/example',
  /** Job title; line under it; button. */
  demoRoles:
    'Account Executive;Enterprise Sales;Book a demo|Attorney;Commercial Litigation;Schedule a consultation|Real Estate Agent;License no. 00000000;View current listings|Senior Consultant;Operations Practice;Book a meeting|Product Designer;she/her;See my portfolio|Clinic Manager;Family Medicine;Request an appointment',
  demoNotes:
    'This message may contain confidential information. If it was not meant for you, please delete it and let me know.|My working hours may not be yours. Please reply when it suits you.',

  networkLinkedin: 'LinkedIn',
  networkX: 'X',
  networkGithub: 'GitHub',
  networkInstagram: 'Instagram',
  networkFacebook: 'Facebook',
  networkYoutube: 'YouTube',
  phoneLabel: 'T',
  mobileLabel: 'M',
  emailLabel: 'E',
  websiteLabel: 'W',

  photoPlaceholder: 'Photo',
  logoPlaceholder: 'Logo',
  bannerPlaceholder: 'Banner',
  signaturePlaceholder: 'Signature',
  thumbImage: 'https://example.com/image.png',
  thumbName: 'Alex Morgan',
  thumbEmail: 'alex@example.com',
  thumbTitle: 'Account Director',
  thumbCompany: 'Northfield Group',
  previewAlt: (name: string) => `Preview of the email signature for ${name}`,
  previewAltEmpty: 'Preview of an empty email signature',
  photoNotShown:
    'The preview shows a placeholder where each image goes: this page does not load images from other sites. The copied signature links to your images.',
  photoUnused:
    'This template has no place for your photo, so it is left out. Choose one with a photo to show it.',
  logoUnused:
    'This template has no place for your logo, so it is left out. Choose another template to show it.',
  buttonNeedsUrl: 'Add a link for the button. Without one, the button is left out.',
  tooLong: (length: number, limit: number) =>
    `This signature is ${formatNumber(length, 0)} characters of code. Gmail saves up to ${formatNumber(limit, 0)}, so shorten the closing note or remove some links.`,
  badPhotoUrl: (value: string) =>
    `“${value}” is not an https address, so the image was left out. Mail clients only show images from a public https link.`,
  badLink: (label: string, value: string) =>
    `${label}: “${value}” is not a web address, so it was left out.`,
  badEmail: (value: string) =>
    `“${value}” does not look like an email address, so it is shown without a link.`,
  emptyWarning: 'Fill in at least your name to build a signature.',

  copyRich: 'Copy signature',
  copyRichHelp:
    'Copies the formatted signature. Paste it into the signature box in Gmail, Outlook or Apple Mail settings.',
  copied: 'Signature copied. Paste it into your mail app’s signature settings.',
  copyFailed:
    'This browser would not copy formatted text. Select the preview and copy it, or paste the HTML code instead.',
  importTitle: 'Already have a signature? Edit it here',
  importLabel: 'Your signature’s HTML',
  importHint:
    'Paste the HTML code of the signature you use now, or its plain text. It is read in this page: nothing in it is run or loaded, and nothing is sent anywhere.',
  importPlaceholder: '<table><tr><td>Jordan Okafor</td></tr>…</table>',
  importButton: 'Fill in the form',
  importDone: (count: number) =>
    `Filled in ${count} ${count === 1 ? 'detail' : 'details'} from your signature. It is rebuilt in this tool’s layout, so check each field below.`,
  importNothing:
    'No name, email, phone number or link could be found in that. Check that you pasted the whole signature.',
  importTooLong: (limit: number) =>
    `That is longer than ${formatNumber(limit, 0)} characters, which is more than a signature needs. Paste only the signature.`,
  htmlCode: 'HTML',
  plainText: 'Plain text',
});
