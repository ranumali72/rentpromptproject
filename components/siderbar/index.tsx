"use client";

import Link, { LinkProps } from "next/link";
import React, { useState, createContext, useContext } from "react";
import { AnimatePresence, motion, type MotionProps } from "framer-motion";
import { IconMenu2, IconX } from "@tabler/icons-react";
import { cn } from "@/lib/utils";
import { Icons } from "../Icons";



// Define types for components with motion props
type MotionDivProps = MotionProps & React.HTMLAttributes<HTMLDivElement>;
type MotionSpanProps = MotionProps & React.HTMLAttributes<HTMLSpanElement>;

const MotionDiv = motion.div as React.FC<MotionDivProps>
const MotionSpan = motion.span as React.FC<MotionSpanProps>

interface Links {
  label: string | React.JSX.Element;
  href: string;
  icon: React.JSX.Element | React.ReactNode;
}

interface SidebarContextProps {
  open: boolean;
  setOpen: React.Dispatch<React.SetStateAction<boolean>>;
  animate: boolean;
}

const SidebarContext = createContext<SidebarContextProps | undefined>(undefined);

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
  return (
    <MotionDiv
      className={cn(
        "py-6 flex flex-col bg-sidebar border-r border-sidebar-border flex-shrink-0 h-screen sticky top-0 left-0 z-40 shadow-lg overflow-hidden sidebar-scroll-container w-fit",
        className
      )}
      animate={{
        width: animate ? (open ? "fit-content" : "60px") : "fit-content",
        minWidth: animate ? (open ? "180px" : "60px") : "180px",
        maxWidth: animate ? (open ? "220px" : "60px") : "220px",
        paddingLeft: animate ? (open ? "12px" : "8px") : "12px",
        paddingRight: animate ? (open ? "12px" : "8px") : "12px",
      }}
      transition={{
        duration: 0.3,
        ease: "easeInOut",
      }}

      {...props}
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
  return (
    <div
      className={cn(
        "h-16 px-4 py-3 flex flex-row lg:hidden items-center justify-between bg-sidebar/95 backdrop-blur-md w-full z-50 border-b border-sidebar-border sticky top-0 left-0",
        className
      )}
      {...props}
    >
      <div className="flex justify-between items-center z-20 w-full">
        <Link prefetch={true} href="/" className="flex items-center">
          <Icons.betalogo className="h-8 w-auto fill-sidebar-primary" />
        </Link>
        <button
          onClick={() => setOpen(!open)}
          className="p-2 rounded-lg hover:bg-sidebar-accent transition-colors"
        >
          <IconMenu2 className="text-sidebar-foreground h-6 w-6" />
        </button>
      </div>
      <AnimatePresence>
        {open && (
          <MotionDiv
            initial={{ x: "-100%", opacity: 0 }}
            animate={{ x: 0, opacity: 1 }}
            exit={{ x: "-100%", opacity: 0 }}
            transition={{
              duration: 0.3,
              ease: "easeInOut",
            }}
            className={cn(
              "fixed h-screen w-full inset-0 bg-sidebar p-6 z-[100] flex flex-col justify-between overflow-y-auto sidebar-scroll-container",
              className
            )}

          >
            <div
              className="absolute right-6 top-6 z-50 p-2 hover:bg-sidebar-accent rounded-lg transition-colors cursor-pointer"
              onClick={() => setOpen(!open)}
            >
              <IconX className="text-sidebar-foreground h-6 w-6" />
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
  // Event handler for logout link, optional
}: {
  link: Links;
  className?: string;
  props?: LinkProps;
  onLogoutClick?: () => void; // Event handler for logout link, optional
}) => {
  const { open, setOpen, animate } = useSidebar();

  const handleClick = (e: React.MouseEvent<HTMLAnchorElement, MouseEvent>) => {

    if (onLogoutClick) {
      e.preventDefault(); // Prevent default navigation for logout links
      onLogoutClick();
    }
    // Only close the sidebar on mobile screens
    if (window.innerWidth < 1024) { // `lg` breakpoint is 1024px in Tailwind
      setOpen(false);
    }
  };

  return (
    <motion.div
      whileHover={{ x: 4 }}
      transition={{ duration: 0.2, ease: "easeOut" }}
      className="w-full"
    >
      <Link prefetch={true}
        href={link.href}
        className={cn(
          "flex items-center justify-start gap-3 group/sidebar py-2.5 px-3 rounded-lg relative",
          className
        )}
        onClick={handleClick}
        {...props}
      >
        <motion.div
          className="flex-shrink-0"
          whileHover={{ scale: 1.1 }}
          transition={{ duration: 0.2, ease: "easeOut" }}
        >
          {link.icon}
        </motion.div>
        <MotionSpan
          animate={{
            opacity: animate ? (open ? 1 : 0) : 1,
            width: animate ? (open ? "auto" : "0px") : "auto",
          }}
          transition={{
            duration: 0.2,
            ease: "easeInOut",
          }}
          className="text-sidebar-foreground text-sm font-medium whitespace-nowrap overflow-hidden"
          style={{
            display: animate ? (open ? "inline-block" : "none") : "inline-block",
          }}
        >
          <motion.span
            whileHover={{
              scale: 1.02,
              transition: { duration: 0.2, ease: "easeOut" }
            }}
            className="inline-block"
          >
            {link.label}
          </motion.span>
        </MotionSpan>
      </Link>
    </motion.div>
  );
};

