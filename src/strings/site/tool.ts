import { defineStrings } from '@/lib/strings';

export const s = defineStrings('site/tool', {
  loadingTool: 'Loading tool',
  thisToolDidNotFinish: 'This tool did not finish loading',
  thisToolRanIntoA: 'This tool ran into a problem',
  tryAgain: 'Try again',
  reloadPage: 'Reload page',
  checkYourConnectionAnd:
    'Check your connection and try again. Nothing you entered has left this device.',
  reloadingItUsuallyHelps: 'Reloading it usually helps. Nothing you entered has left this device.',
  thisToolIsNotAvailable: 'This tool is not available',
  notRegistered: (id: string) => `No tool is registered as ${id}.`,
  addedToFavorites: 'Added to favorites',
  removedFromFavorites: 'Removed from favorites',
  favorited: 'Favorited',
  favorite: 'Favorite',
  collections: 'Collections',
  addToCollection: 'Add to a collection',
  newCollection: 'New collection',
  collectionName: 'Collection name',
  create: 'Create',
  addedToCollection: (name: string) => `Added to ${name}`,
  removedFromCollection: (name: string) => `Removed from ${name}`,
  noCollectionsYet: 'Make a collection to group tools you use together.',
  availableOffline: 'Available offline',
  noticeLegalTitle: 'Not legal advice.',
  noticeLegal:
    'This tool fills in a template from your answers. It is not a substitute for the advice of an attorney, and using it does not create an attorney-client relationship. State-specific rules and forms here were assembled from public sources. No lawyer has reviewed them, and they may be incomplete, wrong or out of date. Have a lawyer licensed in your state review the document before anyone signs it.',
  noticeFinancialTitle: 'Not financial or tax advice.',
  noticeFinancial:
    'Results are estimates from the figures you enter and general formulas. They leave out your full situation and may not match current rates or rules. Check important decisions with a qualified financial adviser or tax professional.',
  noticeHealthTitle: 'Not medical advice.',
  noticeHealth:
    'Results are general estimates for information only. They are not a diagnosis or treatment. Talk to a doctor or other qualified health professional about your health. In an emergency, call your local emergency number.',
  readDisclaimer: 'Read the disclaimer',
  offlineAfterFirstRun: 'Offline after first run',
});
