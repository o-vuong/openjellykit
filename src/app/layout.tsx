import { GeistMono } from 'geist/font/mono';
import { GeistSans } from 'geist/font/sans';
import type { Metadata, Viewport } from 'next';
import { FolderClosed, House, Settings } from 'lucide-react';
import { ViewTransition, type ReactNode } from 'react';
import { categories } from '@/content/categories';
import { groupTools } from '@/content/category-groups';
import { PAGE_MOVE } from '@/lib/motion';
import { siteConfig } from '@/site.config';
import { BootScript } from '@/site/BootScript';
import { FileEntrySurface } from '@/site/FileEntry';
import { FileLayer } from '@/site/FileLayer';
import { GitHubMark, History, Search, Star, X } from '@/site/icons';
import { rootMetadata } from '@/site/metadata';
import { PALETTE_LOOK } from '@/site/palette-look';
import { PaletteMount } from '@/site/PaletteMount';
import { primaryToolsInCategory, toolsInCategory } from '@/site/registry';
import { SideNav, type SideNavCategory } from '@/site/SideNav';
import { SiteFooter } from '@/site/SiteFooter';
import { SiteHeader } from '@/site/SiteHeader';
import { StarPromptMount, ThemeSync } from '@/site/ThemeControls';
import { THEME_COLORS } from '@/site/theme-color';
import { Toaster } from '@/ui/toast';
import './globals.css';
import { s as header } from '@/strings/site/header';
import { s as starPrompt } from '@/strings/site/star-prompt';
import { s as storage } from '@/strings/ui/storage';
import { s } from '@/strings/site/pages';

/*
 * Page-view counting is imported only in builds that have it switched on, so
 * that every other build ships no analytics code at all. The condition is
 * written against process.env directly (not siteConfig.analytics) because the
 * bundler can only drop the import when it sees a compile-time constant here.
 */
const SiteAnalytics =
  process.env.NEXT_PUBLIC_ANALYTICS === 'true'
    ? (await import('@/site/SiteAnalytics')).SiteAnalytics
    : null;

export const metadata: Metadata = rootMetadata;

/** Every category with its subcategories (task groups) and their sizes, for the side menu. */
const SIDE_NAV_CATEGORIES: SideNavCategory[] = categories.map((category) => ({
  id: category.id,
  name: category.name,
  count: toolsInCategory(category.id).length,
  groups: groupTools(category.id, primaryToolsInCategory(category.id)).map((group) => ({
    id: group.id,
    label: group.label,
    count: group.tools.length,
  })),
}));

export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
  colorScheme: 'light dark',
  themeColor: [
    { media: '(prefers-color-scheme: light)', color: THEME_COLORS.light },
    { media: '(prefers-color-scheme: dark)', color: THEME_COLORS.dark },
  ],
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    // The boot script sets data-theme before hydration, hence the suppression.
    <html
      lang={siteConfig.locale}
      className={`${GeistSans.variable} ${GeistMono.variable}`}
      suppressHydrationWarning
    >
      <head>
        <BootScript />
      </head>
      <body>
        <a
          href="#main"
          className="sr-only focus-visible:not-sr-only focus-visible:fixed focus-visible:top-3 focus-visible:left-3 focus-visible:z-50 focus-visible:rounded-md focus-visible:bg-surface focus-visible:px-3 focus-visible:py-2 focus-visible:text-sm focus-visible:font-medium focus-visible:shadow-pop"
        >
          {s.skipToContent}
        </a>
        <SiteHeader />
        <div className="lg:flex">
          <SideNav
            categories={SIDE_NAV_CATEGORIES}
            links={[
              { href: '/', label: header.homeLink, icon: <House aria-hidden="true" /> },
              { href: '/favorites/', label: header.pinned, icon: <Star aria-hidden="true" /> },
              { href: '/recent/', label: header.recent, icon: <History aria-hidden="true" /> },
              {
                href: '/favorites/#collections',
                label: header.collections,
                icon: <FolderClosed aria-hidden="true" />,
              },
            ]}
            settings={{
              href: '/settings/',
              label: header.settings,
              icon: <Settings aria-hidden="true" />,
            }}
            words={{
              label: header.sideNav,
              categories: header.categories,
              allIn: header.allInCategory,
              settings: header.settings,
            }}
          />
          <div className="min-w-0 flex-1">
            {/* Moving between pages: a link marks its navigation as a page move
                (src/site/Link.tsx) and the page cross-fades. Any other update in
                here, such as a tool redrawing itself, is left alone. */}
            <ViewTransition default="none" update={{ [PAGE_MOVE]: PAGE_MOVE, default: 'none' }}>
              <main id="main" tabIndex={-1} className="focus-visible:outline-none">
                {children}
              </main>
            </ViewTransition>
            <SiteFooter />
          </div>
        </div>
        <Toaster notSaved={storage.notSaved} />
        {siteConfig.repoUrl ? (
          <StarPromptMount
            repoUrl={siteConfig.repoUrl}
            githubIcon={<GitHubMark aria-hidden="true" />}
            starIcon={<Star aria-hidden="true" />}
            closeIcon={<X aria-hidden="true" />}
            words={{
              regionLabel: starPrompt.regionLabel(siteConfig.name),
              badge: starPrompt.badge,
              title: starPrompt.title(siteConfig.name),
              body: starPrompt.body,
              starOnGitHub: starPrompt.starOnGitHub,
              starTitle: starPrompt.starTitle(siteConfig.name),
              dismiss: starPrompt.dismiss,
            }}
          />
        ) : null}
        <PaletteMount
          searchIcon={<Search aria-hidden="true" />}
          closeIcon={<X aria-hidden="true" />}
          look={PALETTE_LOOK}
          words={{
            label: header.searchLabel,
            placeholder: header.paletteSearchPlaceholder,
            close: header.closeSearch,
            esc: header.esc,
            couldNotLoad: header.searchCouldNotLoad,
          }}
        />
        <FileEntrySurface />
        <FileLayer />
        <ThemeSync />
        {SiteAnalytics ? <SiteAnalytics /> : null}
      </body>
    </html>
  );
}
