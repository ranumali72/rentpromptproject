'use client'
import { Suspense, useEffect } from 'react'
import { Loader2 } from 'lucide-react'
import TopHeader from '@/components/ui/topheader'
import CreateAiAppForm from './CreateAiAppForm'
import { useUser } from '@/app/context/UserContext'
import { track } from '@/lib/analytics'

export default function CreateAiAppFormWrapper() {
  const { user } = useUser() ?? {}

  // Creator opened the AI-app builder — top of the AIF creation funnel.
  useEffect(() => { track('AI_APP_CREATE_STARTED', { source_page: '/dashboard/create/ai-app' }) }, [])

  // Hide footer as soon as this route mounts — before even the skeleton renders
  useEffect(() => {
    const container = document.getElementById('dashboard-scroll-container')
    if (!container) return
    let footer: HTMLElement | null = null
    if (container.children.length > 1) {
      footer = container.lastElementChild as HTMLElement | null
      if (footer) footer.style.display = 'none'
    }
    container.style.overflow = 'hidden'
    const childDiv = container.firstElementChild as HTMLElement | null
    if (childDiv) { 
      childDiv.style.flex = '1'
      childDiv.style.height = '100%' 
      childDiv.style.display = 'flex'
    }
    return () => {
      if (footer) footer.style.display = ''
      container.style.overflow = ''
      if (childDiv) { childDiv.style.flex = ''; childDiv.style.height = ''; childDiv.style.display = '' }
    }
  }, [])

  return (
    <div className="flex-1 h-full flex flex-col overflow-hidden">
      {/* No buttonLink — avoids the hardcoded "Create +" button appearing on a create page */}
      <TopHeader user={user ?? null} />
      <Suspense fallback={
        <div className="flex-1 flex items-center justify-center">
          <Loader2 className="h-8 w-8 animate-spin text-primary" />
        </div>
      }>
        <CreateAiAppForm />
      </Suspense>
    </div>
  )
}
