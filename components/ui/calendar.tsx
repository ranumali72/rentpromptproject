"use client"

import * as React from "react"
import { ChevronLeft, ChevronRight } from "lucide-react"
import {
  DayPicker,
  getDefaultClassNames,
  type DayButton,
} from "react-day-picker"

import { cn } from "@/lib/utils"
import { buttonVariants } from "@/components/ui/button"

export type CalendarProps = React.ComponentProps<typeof DayPicker>

// Structure follows shadcn's current (react-day-picker v9+) calendar; the Tailwind
// classes are the ones this app used with react-day-picker v8, so it looks the same.
function Calendar({
  className,
  classNames,
  showOutsideDays = true,
  components,
  ...props
}: CalendarProps) {
  const defaultClassNames = getDefaultClassNames()

  return (
    <DayPicker
      showOutsideDays={showOutsideDays}
      className={cn("p-3", className)}
      classNames={{
        root: defaultClassNames.root,
        months: cn(
          "relative flex flex-col gap-4 sm:flex-row",
          defaultClassNames.months
        ),
        month: cn("space-y-4", defaultClassNames.month),
        month_caption: cn(
          "flex justify-center pt-1 relative items-center",
          defaultClassNames.month_caption
        ),
        caption_label: cn("text-sm font-medium", defaultClassNames.caption_label),
        nav: cn(
          "pointer-events-none absolute inset-x-0 top-0 z-10 flex h-7 items-center",
          defaultClassNames.nav
        ),
        button_previous: cn(
          buttonVariants({ variant: "outline" }),
          "pointer-events-auto absolute left-1 h-7 w-7 bg-transparent p-0 opacity-50 hover:opacity-100",
          defaultClassNames.button_previous
        ),
        button_next: cn(
          buttonVariants({ variant: "outline" }),
          "pointer-events-auto absolute right-1 h-7 w-7 bg-transparent p-0 opacity-50 hover:opacity-100",
          defaultClassNames.button_next
        ),
        month_grid: cn("w-full border-collapse space-y-1", defaultClassNames.month_grid),
        weekdays: cn("flex", defaultClassNames.weekdays),
        weekday: cn(
          "text-muted-foreground rounded-md w-9 font-normal text-[0.8rem]",
          defaultClassNames.weekday
        ),
        week: cn("flex w-full mt-2", defaultClassNames.week),
        // the grid cell (<td>); it carries aria-selected and the modifier classes
        day: cn(
          "h-9 w-9 text-center text-sm p-0 relative [&[aria-selected].day-range-end]:rounded-r-md [&[aria-selected].day-outside]:bg-accent/50 [&[aria-selected]]:bg-accent first:[&[aria-selected]]:rounded-l-md last:[&[aria-selected]]:rounded-r-md focus-within:relative focus-within:z-20",
          defaultClassNames.day
        ),
        range_end: cn("day-range-end", defaultClassNames.range_end),
        outside: cn("day-outside", defaultClassNames.outside),
        hidden: cn("invisible", defaultClassNames.hidden),
        ...classNames,
      }}
      components={{
        Chevron: ({ className, orientation }) => {
          const Icon = orientation === "left" ? ChevronLeft : ChevronRight
          return <Icon className={cn("h-4 w-4", className)} />
        },
        DayButton: CalendarDayButton,
        ...components,
      }}
      {...props}
    />
  )
}
Calendar.displayName = "Calendar"

// Day button styles per modifier (applied to the button, as with react-day-picker v8)
const dayModifierClassNames: Record<string, string> = {
  selected:
    "bg-primary text-primary-foreground hover:bg-primary hover:text-primary-foreground focus:bg-primary focus:text-primary-foreground",
  today: "bg-accent text-accent-foreground",
  outside:
    "day-outside text-muted-foreground opacity-50 data-[selected=true]:bg-accent/50 data-[selected=true]:text-muted-foreground data-[selected=true]:opacity-30",
  disabled: "text-muted-foreground opacity-50",
  range_middle:
    "data-[selected=true]:bg-accent data-[selected=true]:text-accent-foreground",
  range_end: "day-range-end",
  hidden: "invisible",
}

function CalendarDayButton({
  className,
  day,
  modifiers,
  ...props
}: React.ComponentProps<typeof DayButton>) {
  const ref = React.useRef<HTMLButtonElement>(null)
  React.useEffect(() => {
    if (modifiers.focused) ref.current?.focus()
  }, [modifiers.focused])

  return (
    <button
      ref={ref}
      data-selected={modifiers.selected || undefined}
      className={[
        cn(
          buttonVariants({ variant: "ghost" }),
          "h-9 w-9 p-0 font-normal data-[selected=true]:opacity-100"
        ),
        ...Object.keys(dayModifierClassNames)
          .filter((m) => modifiers[m])
          .map((m) => dayModifierClassNames[m]),
        className,
      ]
        .filter(Boolean)
        .join(" ")}
      {...props}
    />
  )
}

export { Calendar, CalendarDayButton }
