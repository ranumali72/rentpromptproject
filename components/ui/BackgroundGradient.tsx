import type { ReactNode } from "react"

interface BackgroundGradientProps {
  children: ReactNode
}

export default function BackgroundGradient({ children }: BackgroundGradientProps) {
  return (
    <section className="relative min-h-[35vh] max-h-[30vh] md:max-h-[40vh] w-full overflow-hidden">
      {/* Distinct Dark Gradient - Different from main background */}
      <div
        className="absolute inset-0"
        style={{
          background: `
            linear-gradient(135deg, 
              #1a1a2e 0%,
              #16213e 25%,
              #0f3460 50%,
              #1a1a2e 75%,
              #16213e 100%
            ),
            radial-gradient(ellipse at top left, #16213e 0%, transparent 70%),
            radial-gradient(ellipse at bottom right, #0f3460 0%, transparent 70%),
            linear-gradient(45deg, rgba(26, 26, 46, 0.8) 0%, rgba(15, 52, 96, 0.6) 50%, rgba(22, 33, 62, 0.8) 100%)
          `,
        }}
      />

      {/* Subtle border/separation effect */}
      <div className="absolute bottom-0 left-0 right-0 h-1 bg-gradient-to-r from-transparent via-[#AF9CE5]/30 to-transparent" />

      {/* Animated elements for visual interest */}
      <div className="absolute inset-0 opacity-20">
        <div
          className="absolute top-1/4 left-1/5 w-40 h-40 md:w-56 md:h-56 rounded-full blur-3xl animate-pulse"
          style={{
            backgroundColor: "#16213e",
            animationDuration: "5s",
          }}
        />
        <div
          className="absolute bottom-1/3 right-1/4 w-32 h-32 md:w-44 md:h-44 rounded-full blur-2xl animate-pulse"
          style={{
            backgroundColor: "#0f3460",
            animationDelay: "2.5s",
            animationDuration: "7s",
          }}
        />
      </div>

      {/* Content Container */}
      <div className="relative z-10 container mx-auto px-4 sm:px-6 lg:px-12 h-full  max-h-[30vh] md:max-h-[40vh] flex items-center py-10">
        <div className="w-full">{children}</div>
      </div>

      {/* Smooth transition to main background */}
      <div className="absolute bottom-0 left-0 right-0 h-20 bg-gradient-to-t from-[#070010] via-[#070010]/80 to-transparent" />
    </section>
  )
}