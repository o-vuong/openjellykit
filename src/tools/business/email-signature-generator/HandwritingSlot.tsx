import { Download, X } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { downloadBlob } from '@/lib/download';
import { code } from '@/lib/strings';
import {
  Button,
  Card,
  Dropzone,
  ErrorNotice,
  Slider,
  TextInput,
  Toggle,
  useInputLimits,
} from '@/ui';
import type { Handwriting } from './handwriting';
import { fields, type Options } from './options';
import { s } from './strings';

const ACCEPT = ['image/*', '.heic', '.heif'] as const;

/** Holds the chosen picture and reads it again when the paper setting changes. */
export function useHandwriting() {
  const { checkFile } = useInputLimits();
  const [picture, setPicture] = useState<Handwriting | null>(null);
  const [clearPaper, setClearPaper] = useState(true);
  const [file, setFile] = useState<File | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<unknown>(null);
  // Only the newest reading counts: a slow one must not replace what was chosen after it.
  const latest = useRef(0);
  useEffect(
    () => () => {
      latest.current += 1;
    },
    [],
  );

  async function read(next: File, clear: boolean) {
    const turn = (latest.current += 1);
    setFile(next);
    setClearPaper(clear);
    setPicture(null);
    setError(null);
    const tooLarge = checkFile(next);
    if (tooLarge) {
      setError(tooLarge);
      setFile(null);
      return;
    }
    setBusy(true);
    try {
      const { readHandwriting } = await import('./handwriting');
      const result = await readHandwriting(next, clear);
      if (turn === latest.current) setPicture(result);
    } catch (problem) {
      if (turn === latest.current) setError(problem);
    } finally {
      if (turn === latest.current) setBusy(false);
    }
  }

  return {
    picture,
    clearPaper,
    file,
    busy,
    error,
    choose: (next: File) => void read(next, clearPaper),
    setClearPaper: (clear: boolean) => {
      if (file) void read(file, clear);
      else setClearPaper(clear);
    },
    remove: () => {
      latest.current += 1;
      setFile(null);
      setPicture(null);
      setError(null);
      setBusy(false);
    },
  };
}

/** Where a picture of a handwritten signature goes in, and how it is shown. */
export function HandwritingSlot({
  slot,
  values,
  patch,
}: {
  slot: ReturnType<typeof useHandwriting>;
  values: Options;
  patch: (values: Partial<Options>) => void;
}) {
  const { picture, file } = slot;
  const hosted = values.signatureUrl.trim() !== '';
  const { min = 80, max = 280, step } = fields.signatureWidth;
  return (
    <Card>
      <div role="group" aria-label={s.handwriting} className="flex min-w-0 flex-col gap-3">
        <div>
          <p className="text-[13px] font-medium text-ink">{s.handwriting}</p>
          <p className="text-sm text-ink-soft">{s.handwritingHelp}</p>
        </div>
        {file ? (
          <div className="flex flex-wrap items-center gap-3">
            {picture ? (
              // Ink is seen as it will be read: on the white of a message.
              <img
                src={picture.src}
                alt={s.handwritingChosen}
                className="h-14 max-w-48 rounded-md border border-line object-contain p-1.5"
                style={{ backgroundColor: '#ffffff' }}
              />
            ) : null}
            <p role="status" className="min-w-0 flex-1 truncate text-sm text-ink-soft">
              {slot.busy ? s.handwritingReading : file.name}
            </p>
            <div className="flex flex-wrap gap-2 max-sm:w-full">
              {picture ? (
                <Button
                  icon={<Download aria-hidden="true" />}
                  onClick={() =>
                    downloadBlob(
                      picture.blob,
                      picture.blob.type === 'image/png' ? code`signature.png` : code`signature.jpg`,
                    )
                  }
                >
                  {s.handwritingSave}
                </Button>
              ) : null}
              <Button icon={<X aria-hidden="true" />} onClick={slot.remove}>
                {s.handwritingRemove}
              </Button>
            </div>
          </div>
        ) : (
          <Dropzone
            accept={ACCEPT}
            multiple={false}
            compact
            // A paste from Word or Outlook carries a picture of itself, and the box for an existing
            // signature on this page is where such pastes go.
            paste={false}
            title={s.handwritingDrop}
            onFiles={([next]) => {
              if (next) slot.choose(next);
            }}
          />
        )}
        {slot.error ? <ErrorNotice error={slot.error} /> : null}
        {file ? (
          <Toggle
            label={s.clearPaper}
            hint={s.clearPaperHelp}
            checked={slot.clearPaper}
            onChange={slot.setClearPaper}
          />
        ) : null}
        {picture || hosted ? (
          <Slider
            label={s.handwritingWidth}
            value={values.signatureWidth}
            onChange={(signatureWidth) => patch({ signatureWidth })}
            min={min}
            max={max}
            step={step}
            unit={s.px}
          />
        ) : null}
        <TextInput
          label={s.signatureUrl}
          hint={s.signatureUrlHelp}
          value={values.signatureUrl}
          onChange={(signatureUrl) => patch({ signatureUrl })}
          inputMode="url"
          placeholder={code`https://`}
          maxLength={500}
        />
      </div>
    </Card>
  );
}
