import * as React from "react"
import { cn } from "@/lib/utils"

// Main Heading Component
interface HeadingProps extends React.HTMLAttributes<HTMLHeadingElement> {
  level?: 1 | 2 | 3 | 4 | 5 | 6
  variant?: "default" | "gradient" | "muted" | "accent"
  withBorder?: boolean
  children: React.ReactNode
}

const Heading = React.forwardRef<HTMLHeadingElement, HeadingProps>(
  ({ className, level = 1, variant = "default", withBorder = false, children, ...props }, ref) => {
    const baseStyles = {
      1: "text-3xl md:text-4xl lg:text-5xl font-bold tracking-tight",
      2: "text-2xl md:text-3xl lg:text-4xl font-bold tracking-tight",
      3: "text-xl md:text-2xl lg:text-3xl font-semibold tracking-tight",
      4: "text-lg md:text-xl font-semibold tracking-tight",
      5: "text-base md:text-lg font-medium tracking-normal",
      6: "text-sm md:text-base font-medium tracking-normal"
    } as const

    const variantStyles = {
      default: "text-secondary-foreground",
      gradient: "bg-gradient-to-r from-amber-500 to-pink-500 bg-clip-text text-transparent",
      muted: "text-muted-foreground",
      accent: "text-primary"
    } as const

    const borderStyles = withBorder ? "heading-with-border" : ""

    // Pre-calculate styles to avoid complex union types
    const letterSpacing = level <= 2 ? "calc(var(--tracking-normal) - 0.02em)" : "var(--tracking-normal)"
    const lineHeight = level === 1 ? "1.1" : level === 2 ? "1.15" : level === 3 ? "1.2" : level <= 4 ? "1.25" : "1.3"

    const combinedClassName = cn(
      baseStyles[level],
      variantStyles[variant],
      borderStyles,
      "leading-tight",
      className
    )

    const combinedStyle = {
      letterSpacing,
      lineHeight
    }

    // Use explicit component rendering to avoid complex union types
    if (level === 1) {
      return (
        <h1 ref={ref} className={combinedClassName} style={combinedStyle} {...props}>
          {children}
        </h1>
      )
    }
    if (level === 2) {
      return (
        <h2 ref={ref} className={combinedClassName} style={combinedStyle} {...props}>
          {children}
        </h2>
      )
    }
    if (level === 3) {
      return (
        <h3 ref={ref} className={combinedClassName} style={combinedStyle} {...props}>
          {children}
        </h3>
      )
    }
    if (level === 4) {
      return (
        <h4 ref={ref} className={combinedClassName} style={combinedStyle} {...props}>
          {children}
        </h4>
      )
    }
    if (level === 5) {
      return (
        <h5 ref={ref} className={combinedClassName} style={combinedStyle} {...props}>
          {children}
        </h5>
      )
    }
    return (
      <h6 ref={ref} className={combinedClassName} style={combinedStyle} {...props}>
        {children}
      </h6>
    )
  }
)
Heading.displayName = "Heading"

// Subheading Component
interface SubheadingProps extends React.HTMLAttributes<HTMLParagraphElement> {
  size?: "default" | "large"
  variant?: "default" | "muted" | "accent"
  children: React.ReactNode
}

const Subheading = React.forwardRef<HTMLParagraphElement, SubheadingProps>(
  ({ className, size = "default", variant = "muted", children, ...props }, ref) => {
    const sizeStyles = {
      default: "text-sm md:text-base",
      large: "text-base md:text-lg"
    }

    const variantStyles = {
      default: "text-foreground",
      muted: "text-muted-foreground",
      accent: "text-primary"
    }

    return (
      <p
        ref={ref}
        className={cn(
          sizeStyles[size],
          variantStyles[variant],
          "leading-relaxed mt-2",
          className
        )}
        style={{
          letterSpacing: "var(--tracking-normal)",
          lineHeight: size === "large" ? "1.4" : "1.5"
        }}
        {...props}
      >
        {children}
      </p>
    )
  }
)
Subheading.displayName = "Subheading"

// Section Divider Component
interface SectionDividerProps extends React.HTMLAttributes<HTMLDivElement> {
  variant?: "default" | "subtle"
  spacing?: "default" | "compact" | "spacious"
}

const SectionDivider = React.forwardRef<HTMLDivElement, SectionDividerProps>(
  ({ className, variant = "default", spacing = "default", ...props }, ref) => {
    const variantStyles = {
      default: "border-t border-border",
      subtle: "border-t border-border/50"
    }

    const spacingStyles = {
      compact: "my-4 pt-3",
      default: "my-6 pt-4", 
      spacious: "my-8 pt-6"
    }

    return (
      <div
        ref={ref}
        className={cn(
          variantStyles[variant],
          spacingStyles[spacing],
          className
        )}
        {...props}
      />
    )
  }
)
SectionDivider.displayName = "SectionDivider"

// Page Header Component (combines heading + subheading)
interface PageHeaderProps {
  title: string
  subtitle?: string
  titleLevel?: 1 | 2 | 3
  titleVariant?: "default" | "gradient" | "muted" | "accent"
  withBorder?: boolean
  className?: string
  action?: React.ReactNode
}

const PageHeader = React.forwardRef<HTMLDivElement, PageHeaderProps>(
  ({ title, subtitle, titleLevel = 1, titleVariant = "default", withBorder = false, className, action, ...props }, ref) => {
    return (
      <div ref={ref} className={cn("space-y-2", className)} {...props}>
        <div className="flex items-center justify-between gap-4">
          <div className="min-w-0 flex-1">
            <Heading
              level={titleLevel}
              variant={titleVariant}
              withBorder={withBorder}
            >
              {title}
            </Heading>
          </div>
          {action && <div className="flex-shrink-0">{action}</div>}
        </div>
        {subtitle && (
          <Subheading>
            {subtitle}
          </Subheading>
        )}
      </div>
    )
  }
)
PageHeader.displayName = "PageHeader"

// Card Header Component (for card titles and descriptions)
interface CardHeaderTypographyProps {
  title: string
  subtitle?: string
  titleClassName?: string
  subtitleClassName?: string
  className?: string
}

const CardHeaderTypography = React.forwardRef<HTMLDivElement, CardHeaderTypographyProps>(
  ({ title, subtitle, titleClassName, subtitleClassName, className, ...props }, ref) => {
    return (
      <div ref={ref} className={cn("space-y-1", className)} {...props}>
        <h3 className={cn("card-title", titleClassName)}>
          {title}
        </h3>
        {subtitle && (
          <p className={cn("card-subtitle", subtitleClassName)}>
            {subtitle}
          </p>
        )}
      </div>
    )
  }
)
CardHeaderTypography.displayName = "CardHeaderTypography"

export { 
  Heading, 
  Subheading, 
  SectionDivider, 
  PageHeader, 
  CardHeaderTypography 
}
