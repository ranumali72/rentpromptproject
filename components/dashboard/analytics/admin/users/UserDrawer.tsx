'use client'
import { useMemo, useState } from 'react'
import { X } from 'lucide-react'
import { useUrlParams } from '@/app/hooks/use-analytics'
import { useAdminUser } from '@/app/hooks/use-admin-users'
import { Sheet, SheetClose, SheetContent, SheetDescription, SheetTitle } from '@/components/ui/sheet'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { apiErrorMessage } from '../models/useAdminModels'
import { ErrorState } from '../tableParts'
import { DrawerSkeleton } from './DrawerSkeleton'
import { RevealDialog } from './RevealDialog'
import { ActivityTab } from './drawer/ActivityTab'
import { CreationsTab } from './drawer/CreationsTab'
import { DrawerHeader } from './drawer/DrawerHeader'
import { OverviewTab } from './drawer/OverviewTab'
import { PurchasesTab } from './drawer/PurchasesTab'
import { UsageTab } from './drawer/UsageTab'
import { drawerTabsFor, parseDrawerUrl, type DrawerTab } from './usersTable'

const TAB_LABEL: Record<DrawerTab, string> = { overview: 'Overview', activity: 'Activity', usage: 'Usage', purchases: 'Purchases', creations: 'Creations' }
const SCROLL = 'mt-0 min-h-0 flex-1 overflow-y-auto overscroll-contain px-4 py-4 outline-none sm:px-6'

/**
 * Right-side drawer for one user or guest. It is driven by the URL (?user=…&utab=…), so it opens on
 * load, survives refresh and can be shared; closing clears both keys.
 */
export function UserDrawer() {
  const { params, setParams } = useUrlParams()
  const { user, tab } = useMemo(() => parseDrawerUrl(params), [params])
  return (
    <Sheet open={!!user} onOpenChange={(open) => !open && setParams({ user: null, utab: null })}>
      <SheetContent
        side="right"
        className="flex h-dvh max-h-dvh w-full flex-col gap-0 overflow-hidden p-0 sm:max-w-[760px] lg:max-w-[900px] motion-reduce:transition-none motion-reduce:data-[state=closed]:animate-none motion-reduce:data-[state=open]:animate-none"
      >
        {user && <DrawerBody key={user} userRef={user} tab={tab} onTab={(t) => setParams({ utab: t === 'overview' ? null : t })} />}
      </SheetContent>
    </Sheet>
  )
}

function DrawerBody({ userRef, tab, onTab }: { userRef: string; tab: DrawerTab; onTab: (t: DrawerTab) => void }) {
  const { data, error, isPending, refetch } = useAdminUser(userRef)
  const [revealOpen, setRevealOpen] = useState(false)
  // Set by a drop-off reason's "View event": the Activity tab scrolls to and highlights that event.
  const [focusEventId, setFocusEventId] = useState<string | null>(null)
  const tabs = drawerTabsFor(userRef)

  const close = (
    <SheetClose className="absolute right-4 top-4 rounded-sm p-1 opacity-70 transition-opacity hover:opacity-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring" aria-label="Close">
      <X className="h-4 w-4" />
    </SheetClose>
  )

  if (!data) {
    return (
      <>
        <SheetTitle className="sr-only">User details</SheetTitle>
        <SheetDescription className="sr-only">Profile and activity of the selected user.</SheetDescription>
        {close}
        {isPending ? <DrawerSkeleton /> : <ErrorState message={apiErrorMessage(error)} onRetry={() => refetch()} />}
      </>
    )
  }

  return (
    <>
      {close}
      <Tabs value={tab} onValueChange={(v) => onTab(v as DrawerTab)} className="flex min-h-0 flex-1 flex-col">
        <div className="shrink-0 bg-card">
          <DrawerHeader detail={data} onReveal={() => setRevealOpen(true)} />
          <div className="overflow-x-auto border-b px-4 py-2 [&::-webkit-scrollbar]:hidden [-ms-overflow-style:none] [scrollbar-width:none] sm:px-6">
            <TabsList className="inline-flex h-9 w-max gap-1 bg-muted/60">
              {tabs.map((t) => (
                <TabsTrigger key={t} value={t} className="px-3 text-sm">
                  {TAB_LABEL[t]}
                </TabsTrigger>
              ))}
            </TabsList>
          </div>
        </div>
        {/* Inactive tabs are unmounted, so each one only fetches its own data once it is opened. */}
        <TabsContent value="overview" className={SCROLL}>
          <OverviewTab detail={data} onViewEvent={(id) => { setFocusEventId(id); onTab('activity') }} />
        </TabsContent>
        <TabsContent value="activity" className={SCROLL}>
          <ActivityTab userRef={userRef} detail={data} focusEventId={focusEventId} onFocusDone={() => setFocusEventId(null)} />
        </TabsContent>
        <TabsContent value="usage" className={SCROLL}>
          <UsageTab userRef={userRef} />
        </TabsContent>
        <TabsContent value="purchases" className={SCROLL}>
          <PurchasesTab userRef={userRef} />
        </TabsContent>
        <TabsContent value="creations" className={SCROLL}>
          <CreationsTab userRef={userRef} />
        </TabsContent>
      </Tabs>
      {data.actorType === 'user' && <RevealDialog userRef={userRef} open={revealOpen} onOpenChange={setRevealOpen} hasPhone={data.profile.hasPhone} />}
    </>
  )
}
