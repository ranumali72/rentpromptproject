"use client";

import React, { useState, useRef, useEffect, useCallback } from "react";
import { createPortal } from "react-dom";
import { Ban } from "lucide-react";

// ─── Types ───────────────────────────────────────────────────────────────────

interface QuillColorPickerProps {
  /** "color" applies text-color, "background" applies highlight */
  type: "color" | "background";
  /** Icon element rendered on the toolbar button */
  icon: React.ReactNode;
  /** Ref to the div wrapping the ReactQuill instance */
  containerRef: React.RefObject<HTMLDivElement>;
}

// ─── Presets ─────────────────────────────────────────────────────────────────

const PRESETS = [
  { label: "Default", value: false, preview: "transparent", isReset: true },
  {
    label: "Primary",
    value: "hsl(var(--primary))",
    preview: "hsl(var(--primary))",
  },
  {
    label: "Secondary",
    value: "hsl(var(--secondary-foreground))",
    preview: "hsl(var(--secondary-foreground))",
  },
  { label: "Emerald 400", value: "#34d399", preview: "#34d399" },
];

const SWATCH_SIZE = 22;
const GAP = 8;
// Total width: 4 swatches + 3 gaps + 24px padding (12 each side)
const PICKER_WIDTH = SWATCH_SIZE * 4 + GAP * 3 + 24;

// ─── Main Component ───────────────────────────────────────────────────────────

const QuillColorPicker: React.FC<QuillColorPickerProps> = ({
  type,
  icon,
  containerRef,
}) => {
  const [open, setOpen] = useState(false);
  const [currentColor, setCurrentColor] = useState<string | false>(false);
  const [savedRange, setSavedRange] = useState<any>(null);
  const [panelPos, setPanelPos] = useState({ top: 0, left: 0 });
  const [mounted, setMounted] = useState(false);
  const pickerId = useRef(
    `qcp-${type}-${Math.random().toString(36).substr(2, 9)}`,
  );

  const buttonRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    setMounted(true);
  }, []);

  const getQuillInstance = useCallback(() => {
    const container = containerRef.current;
    if (!container) return null;
    const qlContainer = container.querySelector(".ql-container") as any;
    return qlContainer?.__quill ?? null;
  }, [containerRef]);

  // ── Compute panel position anchored to the button ─────────────────────────
  const computePanelPos = useCallback(() => {
    if (!buttonRef.current) return;
    const rect = buttonRef.current.getBoundingClientRect();
    const panelH = 46; // estimated panel height (swatches + padding)
    const margin = 6;

    let top = rect.bottom + margin + window.scrollY;
    let left = rect.left + window.scrollX;

    // Clamp right edge
    if (left + PICKER_WIDTH > window.innerWidth - 8) {
      left = window.innerWidth - 8 - PICKER_WIDTH;
    }
    // If panel overflows viewport bottom, open upward
    if (rect.bottom + margin + panelH > window.innerHeight) {
      top = rect.top - margin - panelH + window.scrollY;
    }

    setPanelPos({ top, left });
  }, []);

  const handleToggle = () => {
    if (!open) {
      const quill = getQuillInstance();
      if (quill) setSavedRange(quill.getSelection());
      computePanelPos();
    }
    setOpen((prev) => !prev);
  };

  const applyColor = useCallback(
    (color: string | false) => {
      const quill = getQuillInstance();
      if (!quill) return;
      if (savedRange && savedRange.length > 0) {
        quill.setSelection(savedRange.index, savedRange.length);
        quill.format(type, color);
      } else {
        quill.format(type, color);
      }
      setCurrentColor(color);
      setOpen(false);
    },
    [getQuillInstance, savedRange, type],
  );

  // ── Close on outside click ────────────────────────────────────────────────
  useEffect(() => {
    if (!open) return;
    const handler = (e: MouseEvent) => {
      const target = e.target as Node;
      const panel = document.getElementById(pickerId.current);
      if (
        buttonRef.current &&
        !buttonRef.current.contains(target) &&
        panel &&
        !panel.contains(target)
      ) {
        setOpen(false);
      }
    };
    document.addEventListener("mousedown", handler);
    return () => document.removeEventListener("mousedown", handler);
  }, [open]);

  // ── Picker panel — always portal, always button-anchored ──────────────────
  const pickerPanel = (
    <div
      id={pickerId.current}
      onMouseDown={(e) => e.stopPropagation()}
      style={{
        position: "absolute",
        top: panelPos.top,
        left: panelPos.left,
        zIndex: 99999,
        width: PICKER_WIDTH,
        boxSizing: "border-box",
      }}
    >
      <div
        style={{
          background: "#1e1e2e",
          borderRadius: 8,
          boxShadow: "0 8px 32px rgba(0,0,0,0.75)",
          padding: "10px 12px",
          fontFamily: "Inter, system-ui, sans-serif",
          userSelect: "none",
          width: "100%",
          boxSizing: "border-box",
          display: "flex",
          flexDirection: "row",
          flexWrap: "nowrap",
          gap: GAP,
          alignItems: "center",
          justifyContent: "center",
        }}
      >
        {PRESETS.map((preset) => {
          const isActive = currentColor === preset.value;
          return (
            <button
              key={String(preset.value)}
              type="button"
              title={preset.label}
              onMouseDown={(e) => {
                e.preventDefault();
                applyColor(preset.value as string | false);
              }}
              style={{
                width: SWATCH_SIZE,
                height: SWATCH_SIZE,
                minWidth: SWATCH_SIZE,
                minHeight: SWATCH_SIZE,
                maxWidth: SWATCH_SIZE,
                maxHeight: SWATCH_SIZE,
                flexShrink: 0,
                flexGrow: 0,
                borderRadius: "50%",
                background: preset.preview,
                padding: 0,
                cursor: "pointer",
                border: isActive
                  ? "2.5px solid #fff"
                  : "1.5px solid rgba(255,255,255,0.25)",
                boxShadow: isActive ? "0 0 0 1.5px rgba(0,0,0,0.4)" : "none",
                transition: "box-shadow 0.12s, border-color 0.12s, opacity 0.12s",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                color: isActive ? "#fff" : "rgba(255,255,255,0.65)",
                opacity: 1,
                boxSizing: "border-box",
                lineHeight: 1,
              }}
              onMouseEnter={(e) => {
                (e.currentTarget as HTMLButtonElement).style.opacity = "0.8";
              }}
              onMouseLeave={(e) => {
                (e.currentTarget as HTMLButtonElement).style.opacity = "1";
              }}
            >
              {preset.isReset && <Ban size={12} strokeWidth={2.5} />}
            </button>
          );
        })}
      </div>
    </div>
  );

  return (
    <div style={{ position: "relative", display: "inline-block" }}>
      <button
        ref={buttonRef}
        type="button"
        onMouseDown={(e) => {
          e.preventDefault();
          handleToggle();
        }}
        title={type === "color" ? "Text Color" : "Background Color"}
        style={{
          display: "flex",
          height: 24,
          minWidth: 28,
          alignItems: "center",
          justifyContent: "center",
          padding: "0",
          background: open ? "#2d2d4e" : "transparent",
          border: "none",
          borderRadius: 4,
          cursor: "pointer",
          position: "relative",
        }}
      >
        <span
          style={{
            fontSize: 14,
            color: "#ccc",
            lineHeight: 1,
            pointerEvents: "none",
          }}
        >
          {icon}
        </span>
        {/* Active color indicator underline */}
        <span
          style={{
            position: "absolute",
            bottom: 2,
            left: "50%",
            transform: "translateX(-50%)",
            width: 16,
            height: 3,
            borderRadius: 2,
            background: currentColor || "transparent",
            pointerEvents: "none",
          }}
        />
      </button>

      {open && mounted && createPortal(pickerPanel, document.body)}
    </div>
  );
};

export default QuillColorPicker;
