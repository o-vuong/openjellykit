import { exposeWorker, transfer } from '@/lib/worker';
import type { StatementView } from './logic';
import { buildStatementPdf } from './pdf';

const api = {
  async build(view: StatementView): Promise<Uint8Array> {
    const bytes = await buildStatementPdf(view);
    return transfer(bytes, [bytes.buffer]);
  },
};
export type PdfWorkerApi = typeof api;
exposeWorker(api);
