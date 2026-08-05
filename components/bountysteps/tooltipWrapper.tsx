'use client'

import React from 'react'

interface TooltipWrapperProps {
  isDisabled: boolean
  children: React.ReactNode
  status?: string
}

const TooltipWrapper = ({ isDisabled, children, status }: TooltipWrapperProps) => {
  if (!isDisabled) return <>{children}</>

  return (
    <div className="relative group cursor-not-allowed">
      {children}
      <div className="absolute top-full left-0 mt-1 w-max bg-popover text-popover-foreground text-xs rounded-md p-2 opacity-0 group-hover:opacity-100 transition-opacity z-10 border border-border shadow-md">
        {status === 'approved'
          ? 'You cannot edit this field after bounty approval.'
          : status === 'funded'
            ? 'This milestone already holds joules, so it can no longer be changed.'
            : status === 'suspended'
              ? 'This bounty is suspended pending admin review — editing is paused until it resumes.'
              : 'You cannot edit this field after bounty expired.'}
      </div>
    </div>
  )
}

export default TooltipWrapper
