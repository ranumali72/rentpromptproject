"use client";

import React, { useState, useEffect, useRef, useCallback } from "react";
import { createPortal } from "react-dom";
import { List } from "lucide-react";

interface QuillBulletPickerProps {
  containerRef: React.RefObject<HTMLDivElement>;
}

export const BULLET_STYLES = [
  { icon: "●", key: "disc", title: "Filled Circle" },
  { icon: "○", key: "circle", title: "Empty Circle" },
  { icon: "■", key: "square", title: "Square" },
  { icon: "▸", key: "disclosure", title: "Disclosure" },
  { icon: "→", key: "arrow", title: "Arrow" },
  { icon: "★", key: "star", title: "Star" },
  { icon: "✓", key: "check", title: "Checkmark" },
  { icon: "✗", key: "cross", title: "Cross" },
  { icon: "–", key: "dash", title: "Dash" },
  { icon: "◆", key: "diamond", title: "Diamond" },
  { icon: "☺", key: "smiley", title: "Smiley" },
  { icon: "➤", key: "solidarrow", title: "Solid Arrow" },
];

const QuillBulletPicker: React.FC<QuillBulletPickerProps> = ({
  containerRef,
}) => {
  const [open, setOpen] = useState(false);
  const [mounted, setMounted] = useState(false);
  const [dropdownPos, setDropdownPos] = useState({ top: 0, left: 0 });
  const buttonRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    setMounted(true);
  }, []);

  useEffect(() => {
    if (!open) return;
    const handler = (e: MouseEvent) => {
      const target = e.target as Node;
      const panel = document.getElementById("qbp-panel");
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

  const getQuillInstance = useCallback(() => {
    const container = containerRef.current;
    if (!container) return null;
    const qlContainer = container.querySelector(".ql-container") as any;
    return qlContainer?.__quill ?? null;
  }, [containerRef]);

  const handleToggle = () => {
    if (!open && buttonRef.current) {
      const rect = buttonRef.current.getBoundingClientRect();
      const PANEL_W = 248;
      let left = rect.left;
      if (left + PANEL_W > window.innerWidth - 8) {
        left = window.innerWidth - 8 - PANEL_W;
      }
      setDropdownPos({ top: rect.bottom + 6, left });
    }
    setOpen((p) => !p);
  };

  const applyBulletStyle = (bulletKey: string) => {
    const quill = getQuillInstance();
    if (!quill) return;

    // Step 1: Apply bullet list format to the selection
    quill.format("list", "bullet");

    // Step 2: After Quill renders the list DOM, set data-bullet-type on the <ul>
    // This drives CSS ::before overrides (no list-style-type, to avoid double bullets)
    requestAnimationFrame(() => {
      const selection = quill.getSelection();
      if (!selection) return;

      const editorEl = quill.root as HTMLElement;

      // Get the line's DOM node at the cursor
      const [startLine] = quill.getLine(selection.index);
      const lineNode = (startLine as any)?.domNode as HTMLElement | undefined;
      if (!lineNode) return;

      // Walk up to find the parent <ul>
      let ulEl: HTMLElement | null = lineNode.closest("ul");
      if (!ulEl) {
        // Fallback: find the last <ul> in the editor
        const uls = editorEl.querySelectorAll("ul");
        ulEl = uls.length ? (uls[uls.length - 1] as HTMLElement) : null;
      }

      if (ulEl) {
        if (bulletKey === "disc") {
          ulEl.removeAttribute("data-bullet-type");
        } else {
          ulEl.setAttribute("data-bullet-type", bulletKey);
        }
        // Remove any inline list-style-type we might have set previously
        ulEl.style.listStyleType = "";
        ulEl.querySelectorAll("li").forEach((li) => {
          li.style.listStyleType = "";
        });
      }

      // Notify Quill about the DOM change
      quill.update("user");
      
      // Force ReactQuill to recognize the change and trigger its onChange prop.
      // We do this by making a completely invisible text edit (inserting then deleting a space)
      // which forces Quill's core to emit a standard text-change event.
      const sel = quill.getSelection();
      if (sel) {
        quill.insertText(sel.index, " ", "silent");
        quill.deleteText(sel.index, 1, "user");
      } else {
        const len = quill.getLength();
        quill.insertText(len, " ", "silent");
        quill.deleteText(len, 1, "user");
      }
    });

    setOpen(false);
  };

  const panel =
    open && mounted
      ? createPortal(
          <div
            id="qbp-panel"
            style={{
              position: "fixed",
              top: dropdownPos.top,
              left: dropdownPos.left,
              zIndex: 9999,
              background: "#1a1a2e",
              border: "1px solid #444",
              borderRadius: 8,
              padding: "10px 12px",
              width: 248,
              boxShadow: "0 8px 32px rgba(0,0,0,0.5)",
            }}
          >
            <p
              style={{
                color: "#aaa",
                fontSize: 11,
                marginBottom: 8,
                fontWeight: 600,
                letterSpacing: "0.06em",
                textTransform: "uppercase",
              }}
            >
              Bullet Style
            </p>
            <div
              style={{
                display: "grid",
                gridTemplateColumns: "repeat(4, 1fr)",
                gap: 6,
              }}
            >
              {BULLET_STYLES.map((s) => (
                <button
                  key={s.key}
                  title={s.title}
                  type="button"
                  onMouseDown={(e) => {
                    e.preventDefault();
                    applyBulletStyle(s.key);
                  }}
                  style={{
                    background: "transparent",
                    border: "1px solid #333",
                    borderRadius: 6,
                    color: "#e2e8f0",
                    fontSize: 18,
                    lineHeight: 1,
                    padding: "6px 0",
                    cursor: "pointer",
                    transition: "background 0.15s, border-color 0.15s",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                  }}
                  onMouseEnter={(e) => {
                    (e.currentTarget as HTMLButtonElement).style.background =
                      "#2d2d4e";
                    (e.currentTarget as HTMLButtonElement).style.borderColor =
                      "#6366f1";
                  }}
                  onMouseLeave={(e) => {
                    (e.currentTarget as HTMLButtonElement).style.background =
                      "transparent";
                    (e.currentTarget as HTMLButtonElement).style.borderColor =
                      "#333";
                  }}
                >
                  {s.icon}
                </button>
              ))}
            </div>
            <div
              style={{
                borderTop: "1px solid #333",
                marginTop: 8,
                paddingTop: 8,
              }}
            >
              <button
                type="button"
                onMouseDown={(e) => {
                  e.preventDefault();
                  const quill = getQuillInstance();
                  if (quill) quill.format("list", false);
                  setOpen(false);
                }}
                style={{
                  width: "100%",
                  background: "transparent",
                  border: "1px solid #333",
                  borderRadius: 6,
                  color: "#aaa",
                  fontSize: 11,
                  padding: "5px 0",
                  cursor: "pointer",
                }}
              >
                None (Remove List)
              </button>
            </div>
          </div>,
          document.body,
        )
      : null;

  return (
    <>
      <button
        ref={buttonRef}
        type="button"
        title="Bullet Style"
        className="min-h-0"
        onClick={handleToggle}
        style={{
          height: 24,
          background: open ? "#2d2d4e" : "transparent",
          border: "none",
          borderRadius: 4,
          color: "#e2e8f0",
          cursor: "pointer",
          padding: "0 4px",
          display: "inline-flex",
          alignItems: "center",
          gap: 2,
        }}
      >
        <span
          style={{
            display: "flex",
            alignItems: "center",
            transform: "scale(1.5)",
            transformOrigin: "center",
          }}
        >
          <List size={13} strokeWidth={3} />
        </span>
        <span style={{ fontSize: 10, marginLeft: 6 }}>▾</span>
      </button>
      {panel}
    </>
  );
};

export default QuillBulletPicker;
