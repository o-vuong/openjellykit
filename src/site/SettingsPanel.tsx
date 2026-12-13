'use client';

import { useEffect, useRef, useState, type ReactNode } from 'react';
import { clearAllSiteStorage, exportSiteStorage, importSiteStorage } from '@/lib/storage';
import { rememberSettingsStore, toolMemoryStore } from '@/lib/tool-memory';
import { siteConfig } from '@/site.config';
import { Button } from '@/ui/Button';
import { Segmented, Toggle } from '@/ui/controls';
import { useMounted, useStore } from '@/ui/store-hooks';
import { toast } from '@/ui/toast';
import { offlineSupported, useOfflineState } from './offline-client';
import { forgetSavedPages, listSavedPages } from './offline-manage';
import { ErrorReportSettings } from './ErrorReportSettings';
import {
  collectionsStore,
  favoritesStore,
  recentsStore,
  settingsStore,
  type ThemeChoice,
} from './user-data';
import { s } from '@/strings/site/settings';

const THEMES: readonly { value: ThemeChoice; label: string }[] = [
  { value: 'system', label: s.matchSystem },
  { value: 'light', label: s.light },
  { value: 'dark', label: s.dark },
];

function Row({
  title,
  description,
  children,
}: {
  title: string;
  description: string;
  children: ReactNode;
}) {
  return (
    <div className="flex flex-col gap-3 px-5 py-4 sm:flex-row sm:items-center sm:justify-between sm:gap-8">
      <div className="min-w-0">
        <h3 className="text-sm font-semibold text-ink">{title}</h3>
        <p className="mt-0.5 text-[13px] leading-relaxed text-ink-soft">{description}</p>
      </div>
      <div className="shrink-0">{children}</div>
    </div>
  );
}

export function SettingsPanel() {
  const mounted = useMounted();
  const settings = useStore(settingsStore);
  const favorites = useStore(favoritesStore);
  const recents = useStore(recentsStore);
  const collections = useStore(collectionsStore);
  const remember = useStore(rememberSettingsStore);
  const toolMemory = useStore(toolMemoryStore);
  const rememberedTools = Object.keys(toolMemory).length;
  const restoreInput = useRef<HTMLInputElement>(null);
  const [confirming, setConfirming] = useState(false);
  const { revision } = useOfflineState();
  const [savedCount, setSavedCount] = useState<number | null>(null);

  useEffect(() => {
    let current = true;
    if (offlineSupported()) {
      void listSavedPages().then((pages) => current && setSavedCount(pages.length));
    }
    return () => {
      current = false;
    };
  }, [revision]);

  // Settings come from localStorage, which the server cannot see.
  if (!mounted) return <div className="min-h-96" aria-busy="true" />;

  return (
    <div className="flex max-w-3xl flex-col gap-8">
      <section aria-labelledby="appearance-heading">
        <h2 id="appearance-heading" className="label-caps mb-2">
          {s.appearance}
        </h2>
        <div className="divide-y divide-line rounded-lg border border-line bg-surface">
          <Row title={s.theme} description={s.lightDarkOrWhatever}>
            <Segmented
              label={s.theme}
              hideLabel
              value={settings.theme}
              options={THEMES}
              onChange={(theme) => settingsStore.set((current) => ({ ...current, theme }))}
            />
          </Row>
          <Row title={s.rememberToolSettings} description={s.rememberToolSettingsHelp}>
            <Toggle
              label={s.rememberToolSettings}
              checked={remember}
              onChange={(on) => rememberSettingsStore.set(on)}
            />
          </Row>
          <Row title={s.reduceMotion} description={s.turnsOffTransitionsAnd}>
            <Toggle
              label={s.reduceMotion}
              checked={settings.motion === 'reduce'}
              onChange={(reduce) =>
                settingsStore.set((current) => ({
                  ...current,
                  motion: reduce ? 'reduce' : 'system',
                }))
              }
            />
          </Row>
        </div>
      </section>

      {siteConfig.analytics ? (
        <section aria-labelledby="counting-heading">
          <h2 id="counting-heading" className="label-caps mb-2">
            {s.pageViewCounting}
          </h2>
          <div className="divide-y divide-line rounded-lg border border-line bg-surface">
            <Row title={s.countMyPageViews} description={s.letsTheSiteCount}>
              <Toggle
                label={s.countMyPageViews}
                checked={settings.pageViews === 'count'}
                onChange={(count) =>
                  settingsStore.set((current) => ({
                    ...current,
                    pageViews: count ? 'count' : 'off',
                  }))
                }
              />
            </Row>
          </div>
        </section>
      ) : null}

      {/* Compiled in only in builds that report errors (see errorReportsFlag). */}
      {process.env.NEXT_PUBLIC_ERROR_REPORTS === 'true' ? <ErrorReportSettings Row={Row} /> : null}

      <section aria-labelledby="data-heading">
        <h2 id="data-heading" className="label-caps mb-2">
          {s.dataStoredInThisBrowser}
        </h2>
        <div className="divide-y divide-line rounded-lg border border-line bg-surface">
          <Row title={s.favorites} description={s.starred(s.toolCount(favorites.length))}>
            <Button
              disabled={favorites.length === 0}
              onClick={() => {
                favoritesStore.clear();
                toast(s.favoritesRemoved, { tone: 'ok' });
              }}
            >
              {s.removeAll}
            </Button>
          </Row>
          <Row title={s.recentlyUsed} description={s.remembered(s.toolCount(recents.length))}>
            <Button
              disabled={recents.length === 0}
              onClick={() => {
                recentsStore.clear();
                toast(s.recentToolsCleared, { tone: 'ok' });
              }}
            >
              {s.clear}
            </Button>
          </Row>
          <Row title={s.savedToolSettings} description={s.savedFor(s.toolCount(rememberedTools))}>
            <Button
              disabled={rememberedTools === 0}
              onClick={() => {
                toolMemoryStore.clear();
                toast(s.toolSettingsCleared, { tone: 'ok' });
              }}
            >
              {s.clear}
            </Button>
          </Row>
          <Row title={s.collections} description={s.collectionCount(collections.length)}>
            <Button
              disabled={collections.length === 0}
              onClick={() => {
                collectionsStore.clear();
                toast(s.collectionsRemoved, { tone: 'ok' });
              }}
            >
              {s.removeAll}
            </Button>
          </Row>
          <Row title={s.backUp} description={s.backUpHelp}>
            <div className="flex gap-2">
              <Button
                onClick={() => {
                  const backup = exportSiteStorage();
                  const blob = new Blob([JSON.stringify(backup, null, 2)], {
                    type: 'application/json',
                  });
                  const url = URL.createObjectURL(blob);
                  const link = document.createElement('a');
                  link.href = url;
                  link.download = `${siteConfig.name.toLowerCase().replace(/[^a-z0-9]+/g, '-')}-backup-${backup.savedAt.slice(0, 10)}.json`;
                  link.click();
                  setTimeout(() => URL.revokeObjectURL(url), 1000);
                }}
              >
                {s.saveBackup}
              </Button>
              <Button onClick={() => restoreInput.current?.click()}>{s.restoreBackup}</Button>
              <input
                ref={restoreInput}
                type="file"
                accept="application/json,.json"
                className="hidden"
                aria-label={s.restoreBackup}
                onChange={(event) => {
                  const file = event.target.files?.[0];
                  event.target.value = '';
                  if (!file) return;
                  void file.text().then((text) => {
                    const restored = importSiteStorage(text);
                    if (restored === null) toast(s.notABackup, { tone: 'danger' });
                    else toast(s.restored(restored), { tone: 'ok' });
                  });
                }}
              />
            </div>
          </Row>
          {savedCount !== null ? (
            <Row title={s.offlineCopies} description={s.savedSoTheyWork(s.pageCount(savedCount))}>
              <Button
                disabled={savedCount === 0}
                onClick={() => {
                  void forgetSavedPages().then(() => toast(s.offlineCopiesRemoved, { tone: 'ok' }));
                }}
              >
                {s.remove}
              </Button>
            </Row>
          ) : null}
          <Row title={s.everything} description={s.favoritesRecentToolsThese}>
            {confirming ? (
              <div className="flex gap-2">
                <Button
                  variant="danger"
                  onClick={() => {
                    clearAllSiteStorage();
                    void forgetSavedPages();
                    setConfirming(false);
                    toast(s.allLocalDataErased, { tone: 'ok' });
                  }}
                >
                  {s.yesEraseIt}
                </Button>
                <Button variant="ghost" onClick={() => setConfirming(false)}>
                  {s.keep}
                </Button>
              </div>
            ) : (
              <Button variant="danger" onClick={() => setConfirming(true)}>
                {s.eraseLocalData}
              </Button>
            )}
          </Row>
        </div>
        <p className="mt-3 text-[13px] leading-relaxed text-ink-faint">{s.thisIsTheComplete}</p>
      </section>
    </div>
  );
}
