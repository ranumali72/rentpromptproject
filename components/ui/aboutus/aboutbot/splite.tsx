'use client'

import Spline from '@splinetool/react-spline';

interface SplineSceneProps {
  scene: string
  className?: string
}

export function SplineScene({ scene, className }: SplineSceneProps) {
  return (
    
      <Spline
        scene={"https://prod.spline.design/kZDDjO5HuC9GJUM2/scene.splinecode"}
        className={className}
      />
  
  )
}