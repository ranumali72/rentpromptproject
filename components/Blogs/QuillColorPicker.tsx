"use client";

import React, { useState, useRef, useEffect, useCallback } from "react";
import { createPortal } from "react-dom";

// ─── Types ───────────────────────────────────────────────────────────────────

interface HSV {
  h: number; // 0-360
  s: number; // 0-100
  v: number; // 0-100
}

interface RGB {
  r: number;
  g: number;
  b: number;
}

interface QuillColorPickerProps {
  /** "color" applies text-color, "background" applies highlight */
  type: "color" | "background";
  /** Icon element rendered on the toolbar button */
  icon: React.ReactNode;
  /** Ref to the div wrapping the ReactQuill instance */
  containerRef: React.RefObject<HTMLDivElement>;
}

// ─── Conversion helpers ───────────────────────────────────────────────────────

function hsvToRgb(h: number, s: number, v: number): RGB {
  s /= 100;
  v /= 100;
  const k = (n: number) => (n + h / 60) % 6;
  const f = (n: number) =>
    v * (1 - s * Math.max(0, Math.min(k(n), 4 - k(n), 1)));
  return {
    r: Math.round(f(5) * 255),
    g: Math.round(f(3) * 255),
    b: Math.round(f(1) * 255),
  };
}

function rgbToHsv(r: number, g: number, b: number): HSV {
  r /= 255;
  g /= 255;
  b /= 255;
  const max = Math.max(r, g, b),
    min = Math.min(r, g, b);
  const d = max - min;
  let h = 0,
    s = max === 0 ? 0 : d / max,
    v = max;
  if (max !== min) {
    switch (max) {
      case r:
        h = ((g - b) / d + (g < b ? 6 : 0)) / 6;
        break;
      case g:
        h = ((b - r) / d + 2) / 6;
        break;
      case b:
        h = ((r - g) / d + 4) / 6;
        break;
    }
  }
  return {
    h: Math.round(h * 360),
    s: Math.round(s * 100),
    v: Math.round(v * 100),
  };
}

function rgbToHex(r: number, g: number, b: number): string {
  return "#" + [r, g, b].map((x) => x.toString(16).padStart(2, "0")).join("");
}

function hexToRgb(hex: string): RGB | null {
  const result = /^#?([a-f\d]{2})([a-f\d]{2})([a-f\d]{2})$/i.exec(hex.trim());
  return result
    ? {
        r: parseInt(result[1], 16),
        g: parseInt(result[2], 16),
        b: parseInt(result[3], 16),
      }
    : null;
}

// ─── Main Component ───────────────────────────────────────────────────────────

const PICKER_WIDTH = 290;

const QuillColorPicker: React.FC<QuillColorPickerProps> = ({
  type,
  icon,
  containerRef,
}) => {
  const [open, setOpen] = useState(false);
  const [hsv, setHsv] = useState<HSV>({ h: 217, s: 73, v: 96 });
  const [hexInput, setHexInput] = useState("#4287f5");
  const [savedRange, setSavedRange] = useState<any>(null);
  const [windowWidth, setWindowWidth] = useState(0);
  // Portal position for desktop dropdown
  const [dropdownPos, setDropdownPos] = useState({ top: 0, left: 0 });
  const [mounted, setMounted] = useState(false);

  const buttonRef = useRef<HTMLButtonElement>(null);
  const gradientRef = useRef<HTMLDivElement>(null);
  const hueRef = useRef<HTMLDivElement>(null);
  const isDraggingGradient = useRef(false);
  const isDraggingHue = useRef(false);

  // Mount guard for portal (SSR safe)
  useEffect(() => {
    setMounted(true);
  }, []);

  // Track window width
  useEffect(() => {
    setWindowWidth(window.innerWidth);
    const onResize = () => setWindowWidth(window.innerWidth);
    window.addEventListener("resize", onResize);
    return () => window.removeEventListener("resize", onResize);
  }, []);

  const isMobile = windowWidth > 0 && windowWidth < 768;
  const useModal = isMobile; // centered modal on small screens

  // ── Derived values ────────────────────────────────────────────────────────
  const rgb = hsvToRgb(hsv.h, hsv.s, hsv.v);
  const currentHex = rgbToHex(rgb.r, rgb.g, rgb.b);
  const hueRgb = hsvToRgb(hsv.h, 100, 100);
  const hueHex = rgbToHex(hueRgb.r, hueRgb.g, hueRgb.b);

  const syncHex = useCallback(() => {
    setHexInput(currentHex);
  }, [currentHex]);

  // ── Helper: get Quill instance ────────────────────────────────────────────
  const getQuillInstance = useCallback(() => {
    const container = containerRef.current;
    if (!container) return null;
    const qlContainer = container.querySelector(".ql-container") as any;
    return qlContainer?.__quill ?? null;
  }, [containerRef]);

  // ── Toggle open / close ───────────────────────────────────────────────────
  const handleToggle = () => {
    if (!open) {
      // Save Quill selection before picker opens
      const quill = getQuillInstance();
      if (quill) setSavedRange(quill.getSelection());

      // Calculate dropdown position
      if (buttonRef.current) {
        const rect = buttonRef.current.getBoundingClientRect();
        let leftOffset = 0;
        // Clamp so picker never overflows right edge
        if (rect.left + PICKER_WIDTH > window.innerWidth - 8) {
          leftOffset = window.innerWidth - 8 - (rect.left + PICKER_WIDTH);
        }
        setDropdownPos({ top: 0, left: leftOffset });
      }

      syncHex();
    }
    setOpen((prev) => !prev);
  };

  // ── Apply color ───────────────────────────────────────────────────────────
  const applyColor = useCallback(
    (hex: string) => {
      const quill = getQuillInstance();
      if (!quill) return;
      if (savedRange && savedRange.length > 0) {
        quill.setSelection(savedRange.index, savedRange.length);
        quill.format(type, hex);
      } else {
        quill.format(type, hex);
      }
    },
    [getQuillInstance, savedRange, type],
  );

  // ── Close on outside click (portal-aware) ─────────────────────────────────
  useEffect(() => {
    if (!open) return;
    const handler = (e: MouseEvent) => {
      // Close if click is outside the button AND outside the portal panel
      const target = e.target as Node;
      const panel = document.getElementById("qcp-panel");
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

  // ── Gradient drag ─────────────────────────────────────────────────────────
  const updateFromGradient = useCallback((e: MouseEvent | React.MouseEvent) => {
    const el = gradientRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const x = Math.max(0, Math.min(e.clientX - rect.left, rect.width));
    const y = Math.max(0, Math.min(e.clientY - rect.top, rect.height));
    setHsv((prev) => ({
      ...prev,
      s: Math.round((x / rect.width) * 100),
      v: Math.round((1 - y / rect.height) * 100),
    }));
  }, []);

  // ── Hue drag ──────────────────────────────────────────────────────────────
  const updateFromHue = useCallback((e: MouseEvent | React.MouseEvent) => {
    const el = hueRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const x = Math.max(0, Math.min(e.clientX - rect.left, rect.width));
    setHsv((prev) => ({ ...prev, h: Math.round((x / rect.width) * 360) }));
  }, []);

  // Global mouse move/up for drag
  useEffect(() => {
    const onMove = (e: MouseEvent) => {
      if (isDraggingGradient.current) updateFromGradient(e);
      if (isDraggingHue.current) updateFromHue(e);
    };
    const onUp = () => {
      isDraggingGradient.current = false;
      isDraggingHue.current = false;
    };
    window.addEventListener("mousemove", onMove);
    window.addEventListener("mouseup", onUp);
    return () => {
      window.removeEventListener("mousemove", onMove);
      window.removeEventListener("mouseup", onUp);
    };
  }, [updateFromGradient, updateFromHue]);

  // ── HEX input ─────────────────────────────────────────────────────────────
  const handleHexChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const val = e.target.value;
    setHexInput(val);
    const rgb = hexToRgb(val);
    if (rgb) setHsv(rgbToHsv(rgb.r, rgb.g, rgb.b));
  };

  const handleHexBlur = () => {
    const rgb = hexToRgb(hexInput);
    setHexInput(rgb ? rgbToHex(rgb.r, rgb.g, rgb.b) : currentHex);
  };

  const handleApply = () => {
    applyColor(currentHex);
    setOpen(false);
  };

  // ── Preset swatches ───────────────────────────────────────────────────────
  const presets = [
    "#000000",
    "#434343",
    "#666666",
    "#999999",
    "#b7b7b7",
    "#cccccc",
    "#d9d9d9",
    "#ffffff",
    "#ff0000",
    "#ff9900",
    "#ffff00",
    "#00ff00",
    "#00ffff",
    "#4a86e8",
    "#0000ff",
    "#9900ff",
    "#ff00ff",
    "#ea9999",
    "#f9cb9c",
    "#ffe599",
    "#b6d7a8",
    "#a2c4c9",
    "#9fc5e8",
    "#b4a7d6",
    "#d5a6bd",
    "#cc4125",
    "#e06666",
    "#f6b26b",
    "#ffd966",
    "#93c47d",
    "#76a5af",
    "#6fa8dc",
  ];

  const thumbX = `${hsv.s}%`;
  const thumbY = `${100 - hsv.v}%`;

  // ── Portal picker panel ───────────────────────────────────────────────────
  const pickerPanel = (
    <>
      {/* Backdrop (mobile/tablet only) */}
      {useModal && (
        <div
          onClick={() => setOpen(false)}
          style={{
            position: "fixed",
            inset: 0,
            zIndex: 99998,
            background: "rgba(0,0,0,0.5)",
          }}
        />
      )}

      <div
        id="qcp-panel"
        onMouseDown={(e) => e.stopPropagation()}
        style={{
          boxSizing: "border-box",
          ...(useModal
            ? {
                // ── Centered modal (mobile) ──
                position: "fixed",
                top: "50%",
                left: "50%",
                transform: "translate(-50%, -50%)",
                zIndex: 99999,
                width: Math.min(PICKER_WIDTH, window.innerWidth - 32),
              }
            : {
                // ── Dropdown (desktop/tablet) ──
                position: "absolute",
                top: "calc(100% + 6px)",
                left: dropdownPos.left,
                zIndex: 99999,
                width: PICKER_WIDTH,
              }),
        }}
        // Common visual styles as className-less inline block
      >
        <div
          style={{
            background: "#1e1e2e",
            borderRadius: 12,
            boxShadow: "0 12px 48px rgba(0,0,0,0.7)",
            padding: 16,
            fontFamily: "Inter, system-ui, sans-serif",
            userSelect: "none",
            width: "100%",
            boxSizing: "border-box",
          }}
        >
          {/* ── Gradient canvas ── */}
          <div
            ref={gradientRef}
            onMouseDown={(e) => {
              isDraggingGradient.current = true;
              updateFromGradient(e);
            }}
            style={{
              position: "relative",
              width: "100%",
              height: 148,
              borderRadius: 6,
              cursor: "crosshair",
              background: `linear-gradient(to bottom, transparent, #000),
                           linear-gradient(to right, #fff, ${hueHex})`,
              marginBottom: 10,
              flexShrink: 0,
            }}
          >
            <div
              style={{
                position: "absolute",
                left: thumbX,
                top: thumbY,
                transform: "translate(-50%, -50%)",
                width: 14,
                height: 14,
                borderRadius: "50%",
                border: "2px solid #fff",
                boxShadow: "0 0 0 1px rgba(0,0,0,0.4)",
                pointerEvents: "none",
                background: currentHex,
              }}
            />
          </div>

          {/* ── Hue slider ── */}
          <div
            style={{
              display: "flex",
              alignItems: "center",
              gap: 8,
              marginBottom: 10,
            }}
          >
            <div
              style={{
                width: 28,
                height: 28,
                flexShrink: 0,
                borderRadius: 4,
                background: currentHex,
                border: "1px solid rgba(255,255,255,0.15)",
              }}
            />
            <div
              ref={hueRef}
              onMouseDown={(e) => {
                isDraggingHue.current = true;
                updateFromHue(e);
              }}
              style={{
                position: "relative",
                flex: 1,
                height: 12,
                borderRadius: 6,
                cursor: "pointer",
                background:
                  "linear-gradient(to right, #f00 0%, #ff0 17%, #0f0 33%, #0ff 50%, #00f 67%, #f0f 83%, #f00 100%)",
              }}
            >
              <div
                style={{
                  position: "absolute",
                  top: "50%",
                  left: `${(hsv.h / 360) * 100}%`,
                  transform: "translate(-50%, -50%)",
                  width: 18,
                  height: 18,
                  borderRadius: "50%",
                  background: hueHex,
                  border: "2px solid #fff",
                  boxShadow: "0 1px 4px rgba(0,0,0,0.5)",
                  pointerEvents: "none",
                }}
              />
            </div>
          </div>

          {/* ── HEX input ── */}
          <div style={{ marginBottom: 10 }}>
            <div
              style={{
                display: "flex",
                alignItems: "center",
                background: "#2a2a3d",
                borderRadius: 6,
                padding: "5px 10px",
                border: "1px solid rgba(255,255,255,0.08)",
              }}
            >
              <span
                style={{
                  color: "#888",
                  fontSize: 11,
                  marginRight: 6,
                  fontWeight: 600,
                  letterSpacing: 0.5,
                }}
              >
                HEX
              </span>
              <input
                type="text"
                value={hexInput}
                onChange={handleHexChange}
                onBlur={handleHexBlur}
                maxLength={7}
                spellCheck={false}
                style={{
                  flex: 1,
                  background: "none",
                  border: "none",
                  outline: "none",
                  color: "#e2e2f0",
                  fontSize: 13,
                  fontFamily: "monospace",
                  letterSpacing: 1,
                }}
              />
            </div>
          </div>

          {/* ── RGB display ── */}
          <div
            style={{
              display: "grid",
              gridTemplateColumns: "1fr 1fr 1fr",
              gap: 6,
              marginBottom: 12,
            }}
          >
            {[
              { label: "R", value: rgb.r },
              { label: "G", value: rgb.g },
              { label: "B", value: rgb.b },
            ].map(({ label, value }) => (
              <div
                key={label}
                style={{
                  background: "#2a2a3d",
                  borderRadius: 6,
                  padding: "4px 8px",
                  border: "1px solid rgba(255,255,255,0.08)",
                  textAlign: "center",
                }}
              >
                <div
                  style={{ color: "#e2e2f0", fontSize: 12, fontWeight: 600 }}
                >
                  {value}
                </div>
                <div
                  style={{
                    color: "#666",
                    fontSize: 10,
                    marginTop: 1,
                    letterSpacing: 0.5,
                  }}
                >
                  {label}
                </div>
              </div>
            ))}
          </div>

          {/* ── Preset swatches ── */}
          <div
            style={{
              display: "grid",
              gridTemplateColumns: "repeat(8, minmax(0, 1fr))",
              gap: 4,
              marginBottom: 12,
              width: "100%",
            }}
          >
            {presets.map((color) => (
              <button
                key={color}
                type="button"
                title={color}
                onMouseDown={(e) => {
                  e.preventDefault();
                  const rgb = hexToRgb(color)!;
                  setHsv(rgbToHsv(rgb.r, rgb.g, rgb.b));
                  setHexInput(color);
                }}
                style={{
                  width: "100%",
                  minWidth: 0,
                  minHeight: 0,
                  aspectRatio: "1",
                  borderRadius: 3,
                  background: color,
                  padding: 0,
                  cursor: "pointer",
                  border:
                    currentHex === color
                      ? "2px solid #fff"
                      : "1px solid rgba(255,255,255,0.1)",
                  boxSizing: "border-box",
                }}
              />
            ))}
          </div>

          {/* ── Actions ── */}
          <div
            style={{
              display: "flex",
              gap: 8,
              justifyContent: "flex-end",
              alignItems: "center",
              marginTop: 4,
              width: "100%",
              boxSizing: "border-box",
            }}
          >
            <button
              type="button"
              onMouseDown={(e) => e.preventDefault()}
              onClick={() => setOpen(false)}
              style={{
                padding: "12px 24px",
                borderRadius: 6,
                border: "1px solid rgba(255,255,255,0.15)",
                background: "transparent",
                color: "#aaa",
                fontSize: 12,
                cursor: "pointer",
                whiteSpace: "nowrap",
                flexShrink: 0,
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                height: "0px",
              }}
            >
              Cancel
            </button>
            <button
              type="button"
              onMouseDown={(e) => e.preventDefault()}
              onClick={handleApply}
              style={{
                padding: "12px 24px",
                borderRadius: 6,
                border: "none",
                background: "linear-gradient(135deg, #6366f1, #8b5cf6)",
                color: "#fff",
                fontSize: 12,
                fontWeight: 600,
                cursor: "pointer",
                whiteSpace: "nowrap",
                flexShrink: 0,
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                height: "0px",
              }}
            >
              Apply
            </button>
          </div>
        </div>
      </div>
    </>
  );

  return (
    <div style={{ position: "relative", display: "inline-block" }}>
      {/* ── Toolbar trigger button ── */}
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
          gap: 3,
          padding: "0",
          background: open ? "#2d2d4e" : "transparent",
          border: "none",
          borderRadius: 4,
          cursor: "pointer",
          flexDirection: "column",
          lineHeight: 1,
        }}
      >
        <span style={{ fontSize: 14, color: "#ccc", lineHeight: 1 }}>
          {icon}
        </span>
        <span
          style={{
            display: "block",
            width: 14,
            height: 3,
            borderRadius: 2,
            background: currentHex,
            marginTop: 1,
          }}
        />
      </button>

      {/* ── Picker ── */}
      {open &&
        mounted &&
        (useModal ? createPortal(pickerPanel, document.body) : pickerPanel)}
    </div>
  );
};

export default QuillColorPicker;
