import { cn } from "@/lib/utils";
import { AnimatePresence, motion } from "framer-motion";
import { useState } from "react";

import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogTitle,
} from "@/components/ui/dialog";
import { X } from "lucide-react";

type HoverItem = {
  title: string;
  description: string;
  content: string;
};

export const HoverEffect = ({
  items,
  className,
}: {
  items: HoverItem[];
  className?: string;
}) => {
  const [hoveredIndex, setHoveredIndex] = useState<number | null>(null);
  const [activeIndex, setActiveIndex] = useState<number | null>(null);
  const [isDialogOpen, setIsDialogOpen] = useState(false);

  const handleOpenDialog = (index: number) => {
    setActiveIndex(index);
    setIsDialogOpen(true);
  };

  const handleDialogChange = (open: boolean) => {
    setIsDialogOpen(open);
    if (!open) {
      setActiveIndex(null);
    }
  };

  const activeItem = activeIndex !== null ? items[activeIndex] : null;

  return (
    <Dialog open={isDialogOpen} onOpenChange={handleDialogChange}>
      <div
        className={cn(
          "grid w-full grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 sm:gap-5 lg:gap-6",
          className
        )}
      >
        {items.map((item, idx) => (
          <HoverCard
            key={item.title + idx}
            item={item}
            isActive={hoveredIndex === idx}
            onHover={(state) => setHoveredIndex(state ? idx : null)}
            onOpen={() => handleOpenDialog(idx)}
          />
        ))}
      </div>

      {activeItem && (
        <DialogContent className="space-y-4">
          <div className="flex items-center justify-between gap-4">
            <DialogTitle className="text-xl font-semibold text-foreground flex-1 pr-6">
              {activeItem.title}
            </DialogTitle>
            <button
              type="button"
              onClick={() => handleDialogChange(false)}
              className="flex-shrink-0 rounded-sm p-1 opacity-70 transition-opacity hover:opacity-100 focus:outline-none"
            >
              <X size={16} />
            </button>
          </div>
          <DialogDescription className="text-base leading-relaxed text-muted-foreground">
            {activeItem.content}
          </DialogDescription>
        </DialogContent>
      )}
    </Dialog>
  );
};

const HoverCard = ({
  item,
  isActive,
  onHover,
  onOpen,
}: {
  item: HoverItem;
  isActive: boolean;
  onHover: (state: boolean) => void;
  onOpen: () => void;
}) => {
  return (
    <div
      className="group relative block h-full w-full p-2 sm:p-3"
      onMouseEnter={() => onHover(true)}
      onMouseLeave={() => onHover(false)}
    >
      {/* === HOVER LAYER === */}
      {/* Desktop: Only when isActive (hover) */}
      {/* Mobile: Always visible */}
      <AnimatePresence>
        {isActive && (
          <motion.span
            className="pointer-events-none absolute inset-0 h-full w-full rounded-3xl border border-[hsl(var(--border))] bg-[hsl(var(--card))]"
            layoutId="hoverBackground"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1, transition: { duration: 0.15 } }}
            exit={{ opacity: 0, transition: { duration: 0.15, delay: 0.2 } }}
          />
        )}
      </AnimatePresence>

      {/* === MOBILE: Always Show Hover Layer (Static) === */}
      <div className="md:hidden pointer-events-none absolute inset-0 h-full w-full rounded-3xl border border-[hsl(var(--border))] bg-[hsl(var(--card))]" />

      {/* === DESKTOP: Original Small Card === */}
      <button
        type="button"
        onClick={onOpen}
        className="hidden md:block relative z-10 w-full rounded-3xl focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[hsl(var(--primary))] focus-visible:ring-offset-2 focus-visible:ring-offset-background"
      >
        <Card className="min-h-[9.5rem] sm:min-h-[11rem]">
          <CardTitle>{item.title}</CardTitle>
          <CardDescription>{item.description}</CardDescription>
        </Card>
      </button>

      {/* === MOBILE: Content on Hover Layer === */}
      <button
        type="button"
        onClick={onOpen}
        className="md:hidden relative z-10 w-full h-full flex flex-col justify-center rounded-3xl p-4 sm:p-5 text-left"
      >
        <CardTitle className="text-lg sm:text-xl">{item.title}</CardTitle>
        <CardDescription className="text-sm sm:text-base">{item.description}</CardDescription>
      </button>
    </div>
  );
};
export const Card = ({
  className,
  children,
}: {
  className?: string;
  children: React.ReactNode;
}) => {
  return (
    <div
      className={cn(
        "relative z-10 h-full w-full rounded-2xl border border-[hsl(var(--border))] bg-[hsl(var(--card))] p-4 sm:p-5 text-foreground shadow-lg ",
        className
      )}
    >
      <div className="space-y-3 text-left">{children}</div>
    </div>
  );
};

export const CardTitle = ({
  className,
  children,
}: {
  className?: string;
  children: React.ReactNode;
}) => {
  return (
    <h4
      className={cn(
        "text-left text-lg font-semibold tracking-wide text-secondary-foreground sm:text-xl",
        className
      )}
    >
      {children}
    </h4>
  );
};

export const CardDescription = ({
  className,
  children,
}: {
  className?: string;
  children: React.ReactNode;
}) => {
  return (
    <p
      className={cn(
        "text-left text-sm leading-relaxed tracking-wide text-[hsl(var(--muted-foreground))] sm:text-base",
        className
      )}
    >
      {children}
    </p>
  );
};
