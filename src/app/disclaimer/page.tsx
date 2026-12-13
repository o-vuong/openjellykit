import type { Metadata } from 'next';
import { siteConfig } from '@/site.config';
import { JsonLd } from '@/site/JsonLd';
import { Link } from '@/site/Link';
import { PageHeader } from '@/site/PageHeader';
import { staticPageBreadcrumb, staticPageMetadata } from '@/site/static-pages';

export const metadata: Metadata = staticPageMetadata('disclaimer');

/** Change this date whenever the text below changes. */
const LAST_UPDATED = { iso: '2026-12-13', text: '13 December 2026' };

/*
 * A plain-language draft, not reviewed by a lawyer. The "not uploaded" paragraph describes what
 * the site's code does: if page-view counting or error reports are ever switched on, change it
 * the same day. The in-tool notices live in src/content/advice-notices.ts.
 */
export default function DisclaimerPage() {
  const name = siteConfig.name;
  const licenseUrl = siteConfig.repoUrl ? `${siteConfig.repoUrl}/blob/main/LICENSE` : undefined;
  return (
    <div className="mx-auto max-w-[84rem] px-4 pt-8 sm:px-6">
      <PageHeader eyebrow="Use at your own risk" title="Disclaimer">
        {name} is a set of general-purpose tools. It does not give professional advice, and what it
        produces is yours to check.
      </PageHeader>

      <div className="prose-site">
        <p>
          Last updated <time dateTime={LAST_UPDATED.iso}>{LAST_UPDATED.text}</time>. This page is a
          plain-language draft and has not been reviewed by a lawyer.
        </p>

        <h2>Use at your own risk</h2>
        <p>
          {name} is a free collection of tools that run in your web browser. You use the site and
          anything you make with it at your own risk. You are responsible for checking results
          before you rely on them.
        </p>

        <h2>No professional advice</h2>
        <p>
          Nothing on this site is legal, financial, investment, tax, accounting, medical, health or
          other professional advice, and it is no substitute for it. The tools apply general
          templates and formulas to what you enter. They do not know your circumstances and cannot
          judge what is right for you. For decisions that matter, consult a qualified professional
          licensed where you live.
        </p>

        <h2>No attorney-client or other professional relationship</h2>
        <p>
          Using the site, generating a document, or contacting us does not create an
          attorney-client, adviser-client, doctor-patient or any other professional relationship. We
          are not a law firm, and the site does not offer legal services.
        </p>

        <h2>Legal documents and state rules</h2>
        <p>
          The document generators fill in templates. State-specific clauses, notices and forms were
          assembled from public sources and have not been reviewed by a lawyer. Laws change, they
          vary by state and locality, and courts interpret them differently. A generated document
          may be incomplete, unenforceable, or wrong for your situation or state. Have a lawyer
          licensed in the relevant state review any document before it is signed, filed or relied
          on.
        </p>

        <h2>Financial and health results are estimates</h2>
        <p>
          Calculators give estimates from your inputs and general formulas. They may not reflect
          current rates, tax rules, medical guidance or your individual situation.
        </p>

        <h2>Provided as is, without warranties</h2>
        <p>
          <strong>
            The site and every tool are provided &ldquo;as is&rdquo; and &ldquo;as available&rdquo;,
            without warranties of any kind, express or implied.
          </strong>{' '}
          That includes any warranty of accuracy, completeness, merchantability, fitness for a
          particular purpose, non-infringement, or that the site will be available, secure or free
          of errors.
        </p>

        <h2>Limitation of liability</h2>
        <p>
          <strong>
            As far as the law allows, the {name} open-source project and its contributors are not
            liable for any loss or damage arising from your use of the site or its results, or from
            being unable to use them.
          </strong>{' '}
          That includes direct, indirect, incidental, consequential and special damages, lost data,
          lost profits, and losses from relying on a generated document or a calculated figure. Some
          places do not allow certain warranties or liabilities to be excluded, so parts of this
          section may not apply to you. Nothing here limits a liability that the law does not allow
          to be limited.
        </p>

        <h2>Your data stays on your device</h2>
        <p>
          The tools run in your browser. Files and text you put into a tool are processed on your
          device and are not uploaded to us or anyone else. Favorites, recent tools and settings are
          kept in your browser&rsquo;s storage on this device. See the{' '}
          <Link href="/privacy/">privacy page</Link> for the full list, and the{' '}
          <Link href="/verify/">verify page</Link> to check the limits your browser enforces.
        </p>

        <h2>Open-source software</h2>
        <p>
          {name} is an open-source project run by its contributors, not by a company. Its code is
          released under the{' '}
          {licenseUrl ? (
            <a href={licenseUrl} target="_blank" rel="noopener noreferrer">
              MIT License
            </a>
          ) : (
            'MIT License'
          )}
          , which also provides the software &ldquo;as is&rdquo;, without warranty, and limits
          contributors&rsquo; liability. Third-party components are listed with their licences on
          the <Link href="/licenses/">licenses page</Link>.
        </p>

        <h2>Changes</h2>
        <p>
          Tools and this disclaimer may change at any time. The date at the top shows the last
          change. The <Link href="/terms/">terms of use</Link> and the{' '}
          <Link href="/privacy/">privacy page</Link> say the rest.
        </p>
      </div>
      <JsonLd data={staticPageBreadcrumb('disclaimer')} />
    </div>
  );
}
