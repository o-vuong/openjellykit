'use client';

import { Copy, FileInput } from 'lucide-react';
import { useState } from 'react';
import { VisualShell } from '@/shells';
import { Button, Card, Notice, TextArea, toast } from '@/ui';
import { copyFormatted } from './clipboard';
import { demoAnswers } from './demo';
import { MAX_IMPORT, readSignature } from './import';
import type { Handwriting } from './handwriting';
import { HandwritingSlot, useHandwriting } from './HandwritingSlot';
import { buildSignature } from './logic';
import type { Options } from './options';
import { fields } from './options';
import { renderSignature } from './SignatureView';
import { s } from './strings';
import { TemplatePicker } from './TemplatePicker';
import { toHtml } from './tree';

function Footer({ values, ink }: { values: Options; ink: Handwriting | null }) {
  const signature = buildSignature(values, ink);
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
              void copyFormatted(html, signature.plain).then((ok) =>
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
      {signature.notes.map((note) => (
        <Notice key={note} tone="info">
          {note}
        </Notice>
      ))}
      {signature.pictures ? <Notice tone="info">{s.photoNotShown}</Notice> : null}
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
  // Held here, so that filling in the form from a pasted signature keeps the picture.
  const slot = useHandwriting();
  return (
    <div className="flex flex-col gap-4">
      <ImportPanel
        onImport={(values) => setImported((last) => ({ round: (last?.round ?? 0) + 1, values }))}
      />
      <Shell
        key={imported?.round ?? 0}
        slot={slot}
        {...(imported ? { initialValues: imported.values } : {})}
      />
    </div>
  );
}

function Shell({
  slot,
  initialValues,
}: {
  slot: ReturnType<typeof useHandwriting>;
  initialValues?: Partial<Options>;
}) {
  const ink = slot.picture;
  return (
    <VisualShell
      fields={fields}
      {...(initialValues ? { initialValues } : {})}
      // Names, phone numbers and addresses stay out of the address bar.
      persist="none"
      demo={demoAnswers}
      header={(values, patch) => (
        <div className="flex min-w-0 flex-col gap-4">
          <TemplatePicker
            value={values.layout}
            accent={values.accent}
            font={values.font}
            onChange={(layout) => patch({ layout })}
          />
          <HandwritingSlot slot={slot} values={values} patch={patch} />
        </div>
      )}
      preview={(values) => {
        const { root } = buildSignature(values, ink);
        const name = values.name.trim();
        return (
          // A signature is read on a white message body, so it is previewed on one.
          <div
            role="group"
            aria-label={name ? s.previewAlt(name) : s.previewAltEmpty}
            className="w-full overflow-x-auto rounded-md p-5"
            style={{ backgroundColor: '#ffffff' }}
          >
            {renderSignature(root)}
          </div>
        );
      }}
      code={(values) => {
        const { root, plain } = buildSignature(values, ink);
        return [
          { label: s.htmlCode, text: toHtml(root), filename: 'email-signature.html' },
          { label: s.plainText, text: plain, filename: 'email-signature.txt' },
        ];
      }}
      footer={(values) => <Footer values={values} ink={ink} />}
    />
  );
}
