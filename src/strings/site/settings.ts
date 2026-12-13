import { pluralize } from '@/lib/format';
import { defineStrings } from '@/lib/strings';

export const s = defineStrings('site/settings', {
  matchSystem: 'Match system',
  light: 'Light',
  dark: 'Dark',
  appearance: 'Appearance',
  theme: 'Theme',
  lightDarkOrWhatever: 'Light, dark, or whatever your device is set to.',
  reduceMotion: 'Reduce motion',
  turnsOffTransitionsAnd:
    'Turns off transitions and animations here, even if your system allows them.',
  pageViewCounting: 'Page-view counting',
  countMyPageViews: 'Count my page views',
  letsTheSiteCount:
    'Lets the site count which pages are opened, without cookies. Nothing you type or open in a tool is ever included. Off means this browser sends nothing.',
  errorReports: 'Error reports',
  sendErrorReports: 'Send error reports',
  whenSomethingBreaks:
    "When something on a page breaks, sends a short technical report so it can be fixed: the error, where in the site's code it happened, the page's address and your browser. Nothing you type or open in a tool is ever included. Off means this browser sends none.",
  dataStoredInThisBrowser: 'Data stored in this browser',
  favorites: 'Favorites',
  starred: (tools: string) => `${tools} starred.`,
  toolCount: (count: number) => pluralize(count, 'tool'),
  favoritesRemoved: 'Favorites removed',
  removeAll: 'Remove all',
  recentlyUsed: 'Recently used',
  remembered: (tools: string) => `${tools} remembered.`,
  recentToolsCleared: 'Recent tools cleared',
  clear: 'Clear',
  offlineCopies: 'Offline copies',
  savedSoTheyWork: (pages: string) =>
    `${pages} saved so they work without a connection, with the code and engines they use. These are copies of the site, not of anything you entered.`,
  pageCount: (count: number) => pluralize(count, 'page'),
  offlineCopiesRemoved: 'Offline copies removed',
  remove: 'Remove',
  rememberToolSettings: 'Remember tool settings',
  rememberToolSettingsHelp:
    'Tools open with the options you chose last time, such as sizes, formats and quality. Never text you typed or files. Calculators and business tools are not remembered.',
  savedToolSettings: 'Saved tool settings',
  savedFor: (tools: string) => `Saved for ${tools}.`,
  toolSettingsCleared: 'Tool settings cleared',
  collections: 'Collections',
  collectionCount: (count: number) => `${pluralize(count, 'collection')}.`,
  collectionsRemoved: 'Collections removed',
  backUp: 'Back up and restore',
  backUpHelp:
    'Save your favorites, collections, recent tools and settings as one file, then load it here or in another browser. Clearing site data in the browser deletes them otherwise.',
  saveBackup: 'Save backup',
  restoreBackup: 'Restore',
  restored: (count: number) => `Restored ${pluralize(count, 'item')}`,
  notABackup: 'That file is not a backup from this site.',
  everything: 'Everything',
  favoritesRecentToolsThese:
    'Favorites, collections, recent tools, these settings, saved tool settings and all offline copies.',
  allLocalDataErased: 'All local data erased',
  yesEraseIt: 'Yes, erase it',
  keep: 'Keep',
  eraseLocalData: 'Erase local data',
  thisIsTheComplete:
    'This is the complete list of what the site keeps. Files and text you put into a tool are held in memory only while the tab is open and are never written to storage.',
  settings: 'Settings',
  preferencesApplyToThis:
    'Preferences apply to this browser only. There is no account for them to sync to.',
});
