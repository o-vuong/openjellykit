'use client';

import { Copy, FileInput } from 'lucide-react';
import { createElement, useState, type CSSProperties, type ReactNode } from 'react';
import { code } from '@/lib/strings';
import { VisualShell } from '@/shells';
import { Button, Card, Notice, TextArea, toast } from '@/ui';
import { copyFormatted } from './clipboard';
import { MAX_IMPORT, readSignature } from './import';
import { buildSignature, toHtml, toPlainText, type SigNode } from './logic';
import type { Options } from './options';
import { fields } from './options';
import { s } from './strings';

const REACT_ATTRIBUTES: Record<string, string> = {
  cellpadding: 'cellPadding',
  cellspacing: 'cellSpacing',
  colspan: 'colSpan',
};

function cssObject(style: Readonly<Record<string, string>> | undefined): CSSProperties {
  const result: Record<string, string> = {};
  for (const [property, value] of Object.entries(style ?? {}))
    result[property.replace(/-([a-z])/gu, (_, letter: string) => letter.toUpperCase())] = value;
  return result;
}

/** Renders the signature tree as React elements; text is escaped by React. */
function render(node: SigNode | string, key: number): ReactNode {
  if (typeof node === 'string') return node;
  const style = cssObject(node.style);
  if (node.tag === 'img') {
    // Images are hosted elsewhere and this page loads nothing from other sites,
    // so the preview shows where the image will sit.
    return (
      <span
        key={key}
        style={{
          ...style,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          backgroundColor: '#e4e7eb',
          color: '#52606d',
          fontSize: '11px',
          fontFamily: 'Arial, Helvetica, sans-serif',
        }}
      >
        {s.photoPlaceholder}
      </span>
    );
  }
  const props: Record<string, unknown> = { key, style };
  for (const [name, value] of Object.entries(node.attrs ?? {}))
    props[REACT_ATTRIBUTES[name] ?? name] = value;
  if (node.tag === 'a') {
    props.target = '_blank';
    props.rel = code`noopener noreferrer`;
  }
  if (node.tag === 'br') return createElement('br', { key });
  return createElement(
    node.tag,
    props,
    ...(node.children ?? []).map((child, index) => render(child, index)),
  );
}

function Footer({ values }: { values: Options }) {
  const signature = buildSignature(values);
  return (
    <div className="flex flex-col gap-3">
      <div className="flex flex-col gap-1.5">
        <div>
          <Button
            variant="primary"
            icon={<Copy aria-hidden="true" />}
            disabled={values.name.trim() === ''}
            onClick={() => {
              const html = toHtml(signature.root);
              const plain = toPlainText(signature.root);
              void copyFormatted(html, plain).then((ok) =>
                ok ? toast(s.copied, { tone: 'ok' }) : toast(s.copyFailed, { tone: 'danger' }),
              );
            }}
          >
            {s.copyRich}
          </Button>
        </div>
        <p className="text-sm text-ink-soft">{s.copyRichHelp}</p>
      </div>
      {signature.warnings.map((warning) => (
        <Notice key={warning} tone="warn">
          {warning}
        </Notice>
      ))}
      {signature.photo ? <Notice tone="info">{s.photoNotShown}</Notice> : null}
    </div>
  );
}

type Outcome = { tone: 'ok' | 'warn'; text: string };

/** Where someone who already has a signature pastes it, to edit it with the form. */
function ImportPanel({ onImport }: { onImport: (values: Partial<Options>) => void }) {
  const [html, setHtml] = useState('');
  const [outcome, setOutcome] = useState<Outcome | null>(null);
  const read = () => {
    if (html.length > MAX_IMPORT) {
      setOutcome({ tone: 'warn', text: s.importTooLong(MAX_IMPORT) });
      return;
    }
    const { values, found } = readSignature(html);
    if (found === 0) {
      setOutcome({ tone: 'warn', text: s.importNothing });
      return;
    }
    onImport(values);
    setOutcome({ tone: 'ok', text: s.importDone(found) });
  };
  return (
    <Card>
      <details>
        <summary className="cursor-pointer font-medium">{s.importTitle}</summary>
        <div className="mt-3 flex flex-col gap-3">
          <TextArea
            label={s.importLabel}
            hint={s.importHint}
            placeholder={s.importPlaceholder}
            value={html}
            onChange={setHtml}
            rows={6}
            spellCheck={false}
          />
          <div>
            <Button
              icon={<FileInput aria-hidden="true" />}
              disabled={html.trim() === ''}
              onClick={read}
            >
              {s.importButton}
            </Button>
          </div>
          {/* Always in the page, so that what appears in it is announced. */}
          <div role="status">
            {outcome ? (
              <Notice tone={outcome.tone === 'ok' ? 'info' : 'warn'}>{outcome.text}</Notice>
            ) : null}
          </div>
        </div>
      </details>
    </Card>
  );
}

export default function EmailSignatureGenerator() {
  // The form keeps its own answers, so a pasted signature starts it again from what was read.
  const [imported, setImported] = useState<{ round: number; values: Partial<Options> } | null>(
    null,
  );
  return (
    <div className="flex flex-col gap-4">
      <ImportPanel
        onImport={(values) => setImported((last) => ({ round: (last?.round ?? 0) + 1, values }))}
      />
      <Shell key={imported?.round ?? 0} {...(imported ? { initialValues: imported.values } : {})} />
    </div>
  );
}

function Shell({ initialValues }: { initialValues?: Partial<Options> }) {
  return (
    <VisualShell
      fields={fields}
      {...(initialValues ? { initialValues } : {})}
      // Names, phone numbers and addresses stay out of the address bar.
      persist="none"
      preview={(values) => {
        const { root } = buildSignature(values);
        const name = values.name.trim();
        return (
          // A signature is read on a white message body, so it is previewed on one.
          <div
            role="group"
            aria-label={name ? s.previewAlt(name) : s.previewAltEmpty}
            className="w-full overflow-x-auto rounded-md p-5"
            style={{ backgroundColor: '#ffffff' }}
          >
            {render(root, 0)}
          </div>
        );
      }}
      code={(values) => {
        const { root } = buildSignature(values);
        return [
          { label: s.htmlCode, text: toHtml(root), filename: 'email-signature.html' },
          { label: s.plainText, text: toPlainText(root), filename: 'email-signature.txt' },
        ];
      }}
      footer={(values) => <Footer values={values} />}
    />
  );
}
