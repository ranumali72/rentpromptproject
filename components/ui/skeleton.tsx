import { cn } from "@/lib/utils"

function Skeleton({
  className,
  ...props
}: React.HTMLAttributes<HTMLDivElement>) {
  // bg-muted-foreground/15, not bg-muted: the active (dark) theme in
  // globals.css sets --muted to the exact same value as --card and
  // --background, so bg-muted renders literally invisible on every card —
  // every skeleton in the app pulses against a color identical to its own
  // backdrop. muted-foreground at low opacity stays visible regardless of
  // which of those tokens happens to collide.
  return (
    <div
      className={cn("animate-pulse rounded-md bg-muted-foreground/15", className)}
      {...props}
    />
  )
}

export { Skeleton }
