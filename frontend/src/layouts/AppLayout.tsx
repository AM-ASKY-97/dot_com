import { useState } from 'react'
import { Outlet, ScrollRestoration, useLocation } from 'react-router'
import { MobileMenu } from './MobileMenu'
import { SidebarNav } from './SidebarNav'
import { TopBar } from './TopBar'

export function AppLayout() {
  const { key } = useLocation()
  // Remembering where the menu was opened closes it on every navigation, including the back button.
  const [menuOpenedAt, setMenuOpenedAt] = useState<string | null>(null)

  return (
    <>
      <a
        href="#content"
        className="sr-only z-20 rounded-md bg-surface px-4 py-3 font-medium text-brand focus:not-sr-only focus:fixed focus:top-2 focus:left-2"
      >
        Skip to content
      </a>
      <TopBar onOpenMenu={() => setMenuOpenedAt(key)} />
      {menuOpenedAt === key && <MobileMenu onClose={() => setMenuOpenedAt(null)} />}

      <div className="lg:grid lg:grid-cols-[15rem_minmax(0,1fr)]">
        <aside className="sticky top-16 hidden h-[calc(100dvh-4rem)] border-r border-line bg-surface lg:flex">
          <SidebarNav />
        </aside>
        <main id="content" tabIndex={-1} className="mx-auto w-full max-w-6xl px-5 py-8 outline-none sm:px-8">
          <Outlet />
        </main>
      </div>
      <ScrollRestoration />
    </>
  )
}
