import { cn } from "@/lib/utils"

function Skeleton({
  className,
  ...props
}: React.HTMLAttributes<HTMLDivElement>) {
  // `.skeleton` (globals.css): a muted-foreground fill — bg-muted would be invisible, the
  // dark theme sets --muted to the same value as --card and --background — plus a light
  // sweep, the one placeholder look used across the app.
  return (
    <div
      className={cn("skeleton rounded-md", className)}
      {...props}
    />
  )
}

export { Skeleton }
