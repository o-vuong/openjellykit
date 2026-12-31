// @vitest-environment jsdom
import { describe, expect, it } from 'vitest';
import { defaultValues } from '@/lib/fields';
import { MAX_IMPORT, readSignature } from './import';
import { buildSignature } from './logic';
import { fields, type Options } from './options';
import { toHtml } from './tree';

const defaults: Options = defaultValues(fields);
const full: Options = {
  ...defaults,
  name: 'Zoë O’Neil',
  jobTitle: 'Head of Partnerships',
  company: 'Harbourline Logistics',
  phone: '+44 20 7946 0958',
  mobile: '+44 7700 900123',
  email: 'zoe@example.com',
  website: 'example.com',
  address: '2 Quay Street, Bristol BS1 4DJ',
  photoUrl: 'https://example.com/zoe.png',
  photoShape: 'square',
  photoSize: 96,
  layout: 'stacked',
  linkedin: 'https://www.linkedin.com/in/zoe',
  github: 'https://github.com/zoe',
  accent: '#b4232a',
  font: 'serif',
  disclaimer: 'This message is confidential and intended only for the person it is addressed to.',
};

describe('readSignature', () => {
  it('tells its own signature image from the photo', () => {
    const signatureUrl = 'https://example.com/ink.png';
    const options = { ...full, signatureUrl, signatureWidth: 200 };
    expect(readSignature(toHtml(buildSignature(options).root)).values).toMatchObject({
      signatureUrl,
      signatureWidth: 200,
      photoUrl: full.photoUrl,
      logoUrl: '',
    });
  });

  it('reads back a signature this tool made', () => {
    const { values, found } = readSignature(toHtml(buildSignature(full).root));
    expect(values).toMatchObject({
      name: 'Zoë O’Neil',
      jobTitle: 'Head of Partnerships',
      company: 'Harbourline Logistics',
      phone: '+44 20 7946 0958',
      mobile: '+44 7700 900123',
      email: 'zoe@example.com',
      website: 'https://example.com/',
      address: '2 Quay Street, Bristol BS1 4DJ',
      photoUrl: 'https://example.com/zoe.png',
      photoShape: 'square',
      photoSize: 96,
      layout: 'stacked',
      linkedin: 'https://www.linkedin.com/in/zoe',
      github: 'https://github.com/zoe',
      x: '',
      socialStyle: 'badges',
      accent: '#b4232a',
      font: 'serif',
      disclaimer: full.disclaimer,
    });
    expect(found).toBe(12);
    // Rebuilding from what was read gives the same signature.
    const again = { ...defaults, ...values };
    expect(buildSignature(again).plain).toBe(buildSignature(full).plain);
  });

  it('reads the tool’s side layout, round image and text links', () => {
    const { values } = readSignature(
      toHtml(
        buildSignature({ ...full, layout: 'side', photoShape: 'circle', socialStyle: 'text' }).root,
      ),
    );
    expect(values).toMatchObject({ layout: 'side', photoShape: 'circle', socialStyle: 'text' });
  });

  it('reads a signature written by a mail app', () => {
    const { values } = readSignature(`
      <div style="font-family: Georgia, serif; color: rgb(51, 51, 51)">
        <p><b>Sam Lee</b><br>Senior Engineer, Acme Rockets<br>
        Tel: (512) 555-0100 | Cell: 512.555.0199 | Fax: 512-555-0111<br>
        <a href="mailto:sam.lee@acme.test?subject=Hi">Email me</a> ·
        <a href="http://www.acme.test/team">acme.test/team</a></p>
        <p>100 Launch Way, Austin, TX 78701</p>
        <a href="https://twitter.com/samlee"><img src="https://cdn.acme.test/x.png" width="16"></a>
        <a href="https://youtu.be/abc">YouTube</a>
        <img src="https://cdn.acme.test/logo.png" width="121" style="border-radius: 4px">
        <img src="http://tracker.test/p.gif" width="1">
        <font color="#06c">Think before you print.</font>
      </div>`);
    expect(values).toMatchObject({
      name: 'Sam Lee',
      jobTitle: 'Senior Engineer',
      company: 'Acme Rockets',
      phone: '(512) 555-0100',
      mobile: '512.555.0199',
      email: 'sam.lee@acme.test',
      website: 'http://www.acme.test/team',
      x: 'https://twitter.com/samlee',
      youtube: 'https://youtu.be/abc',
      socialStyle: 'text',
      photoUrl: 'https://cdn.acme.test/logo.png',
      photoSize: 120,
      photoShape: 'square',
      layout: 'stacked',
      accent: '#0066cc',
      font: 'serif',
    });
    expect(values.address).toBe('100 Launch Way, Austin, TX 78701');
  });

  it('skips sign-offs, pronouns, footers and separators around the details', () => {
    const { values } = readSignature(`<div>--</div><div>Best regards,</div>
      <div>John Smith<br>(he/him)<br>Vice President, Sales<br>Initech</div>
      <div>500 Howard Street<br>San Francisco, CA 94105</div>
      <div><a href="https://linkedin.com/in/js">LinkedIn</a> | <a href="https://x.com/js">Twitter</a></div>
      <div><a href="https://calendly.com/js">Book a meeting</a></div>
      <div>Sent from my iPhone</div>`);
    expect(values).toMatchObject({
      name: 'John Smith',
      jobTitle: 'Vice President, Sales',
      company: 'Initech',
      address: '500 Howard Street, San Francisco, CA 94105',
      linkedin: 'https://linkedin.com/in/js',
      x: 'https://x.com/js',
    });
  });

  it('reads a builder’s table with labelled rows, dial links and a department', () => {
    const { values } = readSignature(`<table><tr>
      <td><a href="https://acme.com/webinar?utm_campaign=q4"><img src="https://acme.com/banner.png" width="500" height="80"></a></td>
      <td><h2>Maria Chen</h2><p>VP of Marketing</p><p>Marketing | Brightwave</p>
      <p><img src="https://cdn.test/phone.png" height="16">P:&nbsp;<a href="tel:2125550111">212-555-0111</a>&nbsp; M:&nbsp;<a href="tel:9175550122">917-555-0122</a></p>
      <p>E-mail: maria@brightwave.test</p>
      <p>A: <a href="https://maps.google.com/?q=25+First+Street">25 First Street, Cambridge, MA 02141</a></p>
      <p><a href="https://nam02.safelinks.protection.outlook.com/?url=https%3A%2F%2Fwww.brightwave.test%2F&amp;data=05">www.brightwave.test</a></p>
      <p><a href="https://hubspot.test/sig">Create Your Own Free Signature</a></p></td></tr></table>`);
    expect(values).toMatchObject({
      name: 'Maria Chen',
      jobTitle: 'VP of Marketing, Marketing',
      company: 'Brightwave',
      phone: '212-555-0111',
      mobile: '917-555-0122',
      email: 'maria@brightwave.test',
      address: '25 First Street, Cambridge, MA 02141',
      website: 'https://www.brightwave.test/',
      photoUrl: '',
    });
  });

  it('reads numbers that are only links to dial, and never cuts a long address', () => {
    const long = `https://www.acme.test/people/jane?${'utm_source=email&'.repeat(8)}x=1`;
    const { values } = readSignature(
      `<p>Jane Doe</p><p><a href="tel:+15125550143">+1 512 555 0143</a> / <a href="tel:+15125550187">+1 512 555 0187</a></p>
       <p><a href="mailto:jane%40acme.test%3Fbcc%3Dx%2540evil.test">mail</a> <a href="${long}">Profile</a></p>`,
    );
    expect(values).toMatchObject({
      name: 'Jane Doe',
      phone: '+1 512 555 0143',
      mobile: '+1 512 555 0187',
      email: 'jane@acme.test',
      website: 'https://www.acme.test/people/jane',
      address: '',
    });
  });

  it('reads plain text with angle-bracket addresses and European labels', () => {
    const { values } = readSignature(
      'Jane Doe <jane@acme.test>\nHead of Sales\nAcme GmbH\nTel.: +49 30 1234567\nMobil: +49 170 1234567\nwww.acme.test<http://www.acme.test>\nLinkedIn: linkedin.com/in/janedoe\nAddress: Hauptstr. 5, 10115 Berlin\n',
    );
    expect(values).toMatchObject({
      name: 'Jane Doe',
      jobTitle: 'Head of Sales',
      company: 'Acme GmbH',
      email: 'jane@acme.test',
      phone: '+49 30 1234567',
      mobile: '+49 170 1234567',
      website: 'https://www.acme.test/',
      linkedin: 'https://linkedin.com/in/janedoe',
      address: 'Hauptstr. 5, 10115 Berlin',
    });
    expect(readSignature('Ann M. Lee\nCEO​\nPhone:​ 512‑555‑0143').values).toMatchObject({
      name: 'Ann M. Lee',
      jobTitle: 'CEO',
      phone: '512-555-0143',
    });
  });

  it('stays quick on long runs that could trip a pattern', () => {
    const started = performance.now();
    readSignature('<a'.repeat(100_000));
    readSignature(
      `<p style="color:rgb(1${' '.repeat(100_000)}x">A</p><img width="${' '.repeat(100_000)}x" src="https://a.test/a.png">`,
    );
    expect(performance.now() - started).toBeLessThan(2000);
  });

  it('reads plain text line by line', () => {
    const { values, found } = readSignature(
      'Ada Byron\nAnalyst at Engine Works\nada@engine.test\n+1 415 555 0100\nwww.engine.test\n',
    );
    expect(values).toMatchObject({
      name: 'Ada Byron',
      jobTitle: 'Analyst',
      company: 'Engine Works',
      email: 'ada@engine.test',
      phone: '+1 415 555 0100',
      website: 'https://www.engine.test/',
    });
    expect(found).toBe(6);
  });

  it('takes text and addresses only, never markup or unsafe links', () => {
    const { values } = readSignature(`
      <script>alert(1)</script><style>p{color:red}</style>
      <p onclick="alert(2)">Eve <b>Adams</b></p>
      <a href="javascript:alert(3)">site</a>
      <a href="data:text/html,x">other</a>
      <img src="javascript:alert(4)" width="80">
      <img src="http://plain.test/a.png" width="80">`);
    expect(values.name).toBe('Eve Adams');
    expect(values.website).toBe('');
    expect(values.photoUrl).toBe('');
    const html = toHtml(buildSignature({ ...defaults, ...values }).root);
    expect(html).not.toMatch(/script|javascript:|onclick|data:/iu);
  });

  it('leaves every text answer empty when nothing is found, and clips long ones', () => {
    expect(readSignature('<div><br></div>')).toMatchObject({ found: 0, values: { name: '' } });
    expect(readSignature('').found).toBe(0);
    const long = readSignature(`<p>${'n'.repeat(130)}</p><p>${'c'.repeat(700)}</p>`).values;
    expect(long.name).toHaveLength(120);
    expect(long.disclaimer).toHaveLength(600);
    expect(readSignature(`${'<p>x</p>'.repeat(MAX_IMPORT / 8)}<p>Late Name</p>`).values.name).toBe(
      'x',
    );
  });
});
