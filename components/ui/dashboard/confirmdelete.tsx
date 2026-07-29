import React, { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { Button } from "../button";

interface ConfirmationModalProps {
  component?: string;
  isOpen: boolean;
  onConfirm: (e: any) => void;
  onCancel: () => void;
  title?: string;
  message?: string;
  loading?: boolean;
}

const ConfirmationModal: React.FC<ConfirmationModalProps> = ({
  component,
  isOpen,
  onConfirm,
  onCancel,
  loading,
  title = "Confirm Action",
  message = "Are you sure you want to proceed?",
}) => {
  const modalRef = useRef<HTMLDivElement>(null);
  // Portal needs the DOM — only mount it on the client.
  const [mounted, setMounted] = useState(false);
  useEffect(() => setMounted(true), []);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (
        modalRef.current &&
        !modalRef.current.contains(event.target as Node)
      ) {
        onCancel(); // Close the modal if clicked outside
      }
    };

    if (isOpen) {
      document.addEventListener("mousedown", handleClickOutside);
    }

    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, [isOpen, onCancel]);
  if (!isOpen || !mounted) return null;

  // Portal to <body> + an explicit pointer-events-auto and a z-index above the
  // app-wide Radix auth dialog overlay (z-[199]). Without this, when any Radix
  // dialog is/was active it covers this modal (or leaves pointer-events:none on
  // <body>), which silently kills the Confirm/Cancel buttons.
  return createPortal(
    <div
      className={`fixed inset-0 bg-muted/80 ${
        component === "pro1st" ||
        "pro2nd" ||
        "pro3rd" ||
        "bountyForm" ||
        "blogForm"
          ? "bg-opacity-85"
          : "bg-opacity-50"
      } flex items-center justify-center z-[1000] p-4 pointer-events-auto`}
    >
      <div
        className="bg-card p-6 rounded-md shadow-lg max-w-sm mx-auto w-full border-2 border-border/80 whitespace-normal"
        ref={modalRef}
      >
        <h2 className="text-lg font-semibold mb-4 text-secondary-foreground">
          {title}
        </h2>
        <p className="text-sm text-muted-foreground mb-6 break-words">{message}</p>
        <div className="flex justify-end space-x-3">
          <Button
            type="button"
            variant="secondary"
            onClick={(e) => {
              e.stopPropagation();
              e.preventDefault();
              onCancel();
            }}
          >
            Cancel
          </Button>
          <Button
            type="button"
            variant="default"
            onClick={(e) => {
              e.stopPropagation();
              e.preventDefault();
              onConfirm(e);
            }}
            className=" bg-red-500 hover:bg-red-600"
          >
            {loading ? "Deleting..." : "Confirm"}
          </Button>
        </div>
      </div>
    </div>,
    document.body
  );
};

export default ConfirmationModal;
