import { defineStrings } from '@/lib/strings';

/**
 * The made-up people, firms and places that demo data is drawn from. Every list is one string with
 * `|` between entries, so a translation can swap the whole list for names that read naturally in
 * its language. Nothing here names a real person or business on purpose: first names and family
 * names are paired at random, firm names are invented, towns are invented, and the contact details
 * built from them use ranges reserved for examples (555-01xx telephone numbers, example.com).
 */
export const s = defineStrings('engines/demo-data', {
  firstNames:
    'Avery|Jordan|Morgan|Riley|Casey|Quinn|Harper|Rowan|Emerson|Sawyer|Elena|Marcus|Priya|Tomas|Naomi|Felix|Ingrid|Desmond|Lucia|Owen|Mira|Julian|Talia|Wesley|Noor|Gideon|Celeste|Rafael|Imogen|Dorian',
  lastNames:
    'Calloway|Whitford|Marchetti|Okafor|Lindqvist|Brennan|Castellano|Ashdown|Pemberton|Thornbury|Vasquez|Halvorsen|Kowalczyk|Delacroix|Fairbanks|Nakamura|Oyelaran|Rutherford|Sinclair|Tremaine|Abernathy|Beaumont|Galloway|Mercer|Penhallow|Quintero|Rosales|Stroud|Vance|Winslow',
  firmWords:
    'Juniper|Bramble|Copperline|Harborlight|Tallowmere|Bluefinch|Larkspur|Stonebridge|Windrow|Amberfield|Silverbirch|Kestrel|Riverbend|Foxglove|Ironwood|Meadowlark|Northgate|Quillstone|Saltmarsh|Thistledown',
  firmTrades:
    'Design|Supply|Logistics|Analytics|Studios|Builders|Consulting|Labs|Outfitters|Media|Systems|Partners|Works|Provisions|Renovations',
  firmSuffixes: 'LLC|Inc.|Co.|LLC|Inc.',
  streetNames:
    'Alder|Birchwood|Cobble|Dunmore|Elmstead|Fernhill|Greystone|Hawthorn|Ivybridge|Juniper|Kingsley|Lantern|Millbrook|Northcote|Orchard|Primrose|Quarry|Rosewood|Sparrow|Tamarack',
  streetKinds: 'Street|Avenue|Lane|Road|Court|Drive|Way|Place|Terrace|Row',
  units: 'Suite|Unit|Apt.',
  towns:
    'Fairhaven Crossing|Maple Hollow|Cedar Bluff|Brightwater|Ashford Glen|Willow Bend|Pine Harbor|Larkfield|Stonemere|Hollis Ridge|Clearbrook|Redfern|Oakvale|Silver Lake Mills|Thornwick',
  counties:
    'Marlow|Ashby|Penrith|Calder|Ellery|Hartwell|Kinross|Lockhart|Redmond Vale|Selwyn|Tavish|Wexley',
  titles:
    'Managing Member|President|Chief Executive Officer|Director of Operations|Owner|Treasurer|General Manager|Chief Financial Officer',
  signer: (name: string, title: string) => `${name}, ${title}`,
  countyName: (name: string) => `${name} County`,
  firmName: (word: string, trade: string, suffix: string) => `${word} ${trade} ${suffix}`,
  personName: (first: string, last: string) => `${first} ${last}`,
  street: (number: number, name: string, kind: string) => `${number} ${name} ${kind}`,
  streetWithUnit: (street: string, unit: string, number: number) => `${street}, ${unit} ${number}`,
  address: (street: string, town: string, state: string, zip: string) =>
    `${street}, ${town}, ${state} ${zip}`,
  phone: (area: number, line: number) => `(${area}) 555-01${String(line).padStart(2, '0')}`,
  // Reserved by RFC 2606 for examples: never a real mailbox.
  emailDomains: 'example.com|example.org|example.net',
});
