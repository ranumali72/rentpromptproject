"use client";

import Link, { LinkProps } from "next/link";
import React, { useState, useEffect, createContext, useContext } from "react";
import { AnimatePresence, motion, type MotionProps } from "framer-motion";
import { IconMenu2, IconX } from "@tabler/icons-react";
import { cn } from "@/lib/utils";
import { Icons } from "../../Icons";
import {
  Home,
  BarChart3,
  FolderOpen,
  Sparkles,
  ShoppingCart,
  LogOut,
} from "lucide-react";
import { usePathname } from "next/navigation";
import { useSidebarStore } from "@/lib/store/sidebarStore";

// Define types for components with motion props
type MotionDivProps = MotionProps & React.HTMLAttributes<HTMLDivElement>;
type MotionSpanProps = MotionProps & React.HTMLAttributes<HTMLSpanElement>;

const MotionDiv = motion.div as React.FC<MotionDivProps>;
const MotionSpan = motion.span as React.FC<MotionSpanProps>;

interface Links {
  label: string | React.JSX.Element;
  href: string;
  icon: React.JSX.Element | React.ReactNode;
  target?: string; // Add optional target property
  rel?: string; // Add optional rel property for security
}

interface SidebarContextProps {
  open: boolean;
  setOpen: React.Dispatch<React.SetStateAction<boolean>>;
  animate: boolean;
}

const SidebarContext = createContext<SidebarContextProps | undefined>(
  undefined
);

export const useSidebar = () => {
  const context = useContext(SidebarContext);
  if (!context) {
    throw new Error("useSidebar must be used within a SidebarProvider");
  }
  return context;
};

export const SidebarProvider = ({
  children,
  open: openProp,
  setOpen: setOpenProp,
  animate = true,
}: {
  children: React.ReactNode;
  open?: boolean;
  setOpen?: React.Dispatch<React.SetStateAction<boolean>>;
  animate?: boolean;
}) => {
  const [openState, setOpenState] = useState(false);

  const open = openProp !== undefined ? openProp : openState;
  const setOpen = setOpenProp !== undefined ? setOpenProp : setOpenState;

  return (
    <SidebarContext.Provider value={{ open, setOpen, animate: animate }}>
      {children}
    </SidebarContext.Provider>
  );
};

export const Sidebar = ({
  children,
  open,
  setOpen,
  animate,
}: {
  children: React.ReactNode;
  open?: boolean;
  setOpen?: React.Dispatch<React.SetStateAction<boolean>>;
  animate?: boolean;
}) => {
  return (
    <SidebarProvider open={open} setOpen={setOpen} animate={animate}>
      {children}
    </SidebarProvider>
  );
};

export const SidebarBody = (props: MotionDivProps) => {
  return (
    <>
      <DesktopSidebar {...props} />
      <MobileSidebar {...(props as React.ComponentProps<"div">)} />
    </>
  );
};

export const DesktopSidebar = ({
  className,
  children,
  ...props
}: MotionDivProps) => {
  const { open, setOpen, animate } = useSidebar();
  const pathname = usePathname?.() as string | undefined;
  const isDashboard = pathname ? pathname.startsWith("/dashboard") : false;
  const expandedMax = isDashboard ? "380px" : "180px";
  const openRightPad = isDashboard ? "28px" : "12px";
  const shouldAnimate = animate ?? true;
  const collapsedWidth = "0px";
  const expandedMin = "160px";
  return (
    <MotionDiv
      className={cn(
        "hidden lg:flex py-6 flex-col bg-sidebar flex-shrink-0 h-screen sticky top-0 left-0 z-40 shadow-lg overflow-hidden sidebar-scroll-container w-fit",
        className
      )}
      style={{
        // --rp-announcement-h is the announcement bar's height (0px when none). The dashboard frame
        // already starts below the bar, so its sidebar only gives up the height, not the offset.
        top: isDashboard ? "0px" : "calc(80px + var(--rp-announcement-h, 0px))",
        height: isDashboard
          ? "calc(100vh - var(--rp-announcement-h, 0px))"
          : "calc(100vh - 80px - var(--rp-announcement-h, 0px))",
      }}
      initial={false}
      animate={{
        width:
          isDashboard && animate
            ? open
              ? "fit-content"
              : "60px"
            : "fit-content",
        minWidth: isDashboard && animate ? (open ? "180px" : "60px") : "180px",
        maxWidth:
          isDashboard && animate ? (open ? expandedMax : "60px") : expandedMax,
        paddingLeft: isDashboard && animate ? (open ? "12px" : "8px") : "12px",
        paddingRight:
          isDashboard && animate ? (open ? openRightPad : "8px") : openRightPad,
      }}
      transition={{
        duration: 0.3,
        ease: "easeInOut",
      }}
      {...props}
      onMouseEnter={isDashboard ? () => setOpen(true) : undefined}
      onMouseLeave={isDashboard ? () => setOpen(false) : undefined}
    >
      {children}
    </MotionDiv>
  );
};

export const MobileSidebar = ({
  className,
  children,
  ...props
}: React.HTMLAttributes<HTMLDivElement>) => {
  const { open, setOpen } = useSidebar();

  const [mounted, setMounted] = useState(false);
  useEffect(() => setMounted(true), []);
  return (
    <div
      className={cn(
        "h-16 px-4 sm:px-8 py-4 flex flex-row lg:hidden items-center justify-between bg-black/[0.4] backdrop-blur-md w-full z-50",
        className
      )}
      {...props}
    >
      <div className="flex justify-between items-center z-20 w-full">
        <Link prefetch={true} href="/" className="flex">
          <Icons.betalogo className="h-8 w-auto fill-primary" />
          {/* <h1 className="text-xl ml-2 italic font-semibold">
                        RENTPROMPTS
                      </h1> */}
        </Link>
        <IconMenu2
          className="text-white dark:text-neutral-200"
          onClick={() => setOpen(!open)}
        />
      </div>
      <AnimatePresence>
        {mounted && open && (
          <MotionDiv
            initial={{ x: "-100%", opacity: 0 }}
            animate={{ x: 0, opacity: 1 }}
            exit={{ x: "-100%", opacity: 0 }}
            transition={{
              duration: 0.3,
              ease: "easeInOut",
            }}
            // Positioned against the mobile bar (its backdrop-blur makes it the containing
            // block), which already sits below any announcement bar — so it gives up that height.
            className={cn(
              "fixed h-[calc(100vh-var(--rp-announcement-h,0px))] w-full inset-0 bg-[hsl(var(--card))] text-[hsl(var(--foreground))] z-50 overflow-y-auto py-2 whitespace-nowrap no-scrollbar flex flex-col justify-between"
            )}
          >
            <div
              className="absolute right-3 top-4 z-50 text-white dark:text-neutral-200"
              onClick={() => setOpen(!open)}
            >
              <IconX />
            </div>
            {children}
          </MotionDiv>
        )}
      </AnimatePresence>
    </div>
  );
};

export const SidebarLink = ({
  link,
  className,
  onLogoutClick,
  ...props
}: {
  link: Links;
  className?: string;
  props?: LinkProps;
  onLogoutClick?: () => void;
}) => {
  const { setSidebar } = useSidebarStore();
  const { open, animate } = useSidebar();
  const pathname = usePathname();

  const isExternal = link.target === "_blank";
  
  // Check if this link is active (exact match only)
  const isActive = pathname === link.href;

  // Define the common class names for both link types
  const commonClasses = cn(
    "flex items-center justify-start gap-3 group/sidebar py-2.5 px-3 rounded-lg relative transition-colors duration-200 w-fit md:w-auto",
    isActive 
      ? "text-secondary-foreground font-medium bg-sidebar-primary/10 rounded-md font-semibold" 
      : "text-white hover:text-sidebar-primary hover:bg-muted/50",
    className
  );

  // Define the visual content of the link
  const linkContent = (
    <>
      <motion.div
        className="flex-shrink-0"
        whileHover={{ scale: 1.1 }}
        transition={{ duration: 0.2, ease: "easeOut" }}
      >
        {link.icon}
      </motion.div>
      <MotionSpan
        initial={false}
        animate={{
          opacity: animate ? (open ? 1 : 0) : 1,
          width: animate ? (open ? "auto" : "0px") : "auto",
        }}
        transition={{
          duration: 0.2,
          ease: "easeInOut",
        }}
        className=" text-sm font-medium whitespace-nowrap overflow-hidden "
        style={{
          display: animate ? (open ? "inline-block" : "none") : "inline-block",
        }}
      >
        <motion.span
          whileHover={{
            scale: 1.02,
            transition: { duration: 0.2, ease: "easeOut" },
          }}
          className="inline-block"
        >
          {link.label}
        </motion.span>
      </MotionSpan>
    </>
  );

  return (
    <motion.div
      whileHover={{ x: 4 }}
      transition={{ duration: 0.2, ease: "easeOut" }}
      className="w-full"
    >
      {isExternal ? (
        // Use a standard <a> tag for external links
        <a
          href={link.href}
          target={link.target}
          rel={link.rel}
          className={commonClasses}
          onClick={() => setSidebar(false)}
        >
          {linkContent}
        </a>
      ) : (
        // Use Next.js <Link> for internal navigation
        <Link
          href={link.href}
          prefetch={true}
          className={commonClasses}
          onClick={(e) => {
            setSidebar(false);
            if (onLogoutClick) {
              e.preventDefault();
              onLogoutClick();
            }
          }}
          {...props}
        >
          {linkContent}
        </Link>
      )}
    </motion.div>
  );
};
