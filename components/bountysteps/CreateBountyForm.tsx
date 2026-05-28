'use client'
import React from 'react'
import DynamicSquareBackground from '@/components/landingWiget'
import { useRouter } from 'next/navigation'
import { useAuthModal } from '@/components/Auth/AuthModal'
import { useAuth } from '@/app/context/AuthContext'

const CreateBountyForm = () => {
  const router = useRouter()
  const { openModal } = useAuthModal()
  const { user } = useAuth()

  const handleCreateBounty = () => {
    if (!user) {
      openModal()
      return
    }
    router.push('/dashboard/bounty/create')
  }

  return (
    <div className="w-full mx-auto">
      <DynamicSquareBackground
        buttonHref="https://discord.gg/kPkYbzMvN3"
        buttonHref1="/dashboard/bounty/create"
        buttonText="JOIN DISCORD"
        buttonText1="CREATE BOUNTY"
        onButtonClick1={handleCreateBounty}
        description="Post Your Challenges and Needs, Set Bounties, and Crowdsource AI-Driven Solutions From Global Community of AI Experts!"
        tag="Bounty"
        title="Unlock AI Innovation with RentPrompt's Bounty program"
        image={`${process.env.NEXT_PUBLIC_CLOUDFLARE_PUBLIC_R2}/bounty.webp`}
        image1=""
      />
    </div>
  )
}

export default CreateBountyForm
