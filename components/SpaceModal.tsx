"use client";

import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { X } from "lucide-react";

interface ModalProps {
  title?: string;
  description?: string;
  isOpen: boolean;
  onClose: () => void;
  children?: React.ReactNode;
  component?: string;
}

export const SpaceModal: React.FC<ModalProps> = ({
  title,
  description,
  isOpen,
  onClose,
  children,
  component,
}) => {
  // Check if this is the UserJourney component - prevent closing on outside click
  const isUserJourney = component === "UserJourney";

  const onChange = (open: boolean) => {
    // For UserJourney, ignore close attempts from outside clicks
    if (!open && isUserJourney) {
      return; // Do nothing - don't close
    }
    if (!open) {
      onClose();
    }
  };

  return (
    <div>
      <Dialog open={isOpen} onOpenChange={onChange}>
        <DialogContent
          onInteractOutside={isUserJourney ? (e) => e.preventDefault() : undefined}
          onPointerDownOutside={isUserJourney ? (e) => e.preventDefault() : undefined}
          onEscapeKeyDown={isUserJourney ? (e) => e.preventDefault() : undefined}
        >
          <DialogHeader>
            <DialogTitle>{title}</DialogTitle>
            <DialogDescription>{description}</DialogDescription>
            {component !== "UserJourney" ? (
              <button
                onClick={() => onChange(false)}
                className="absolute right-4 top-4 rounded-sm opacity-70 ring-offset-background transition-opacity"
              >
                <X size={15} />
              </button>
            ) : (
              ""
            )}
          </DialogHeader>
          <div className="first-letter:uppercase">{children}</div>
        </DialogContent>
      </Dialog>
    </div>
  );
};

