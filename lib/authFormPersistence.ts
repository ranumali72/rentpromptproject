"use client";

type FieldSnapshot = {
  selector: string;
  index?: number;
  value: string;
};

const STORAGE_KEY = "rp:pre-auth-form-snapshot";
const RESTORE_PATHS = ["/generate", "/marketplace"];

const canUseDOM = () => typeof window !== "undefined" && typeof document !== "undefined";

const shouldPersistPath = (path: string) =>
  RESTORE_PATHS.some((allowedPath) => path === allowedPath || path.startsWith(`${allowedPath}/`));

const cssEscape = (value: string) => {
  if (typeof CSS !== "undefined" && typeof CSS.escape === "function") {
    return CSS.escape(value);
  }
  return value.replace(/["\\]/g, "\\$&");
};

const getFieldTarget = (field: HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement) => {
  if (field.id) return { selector: `#${cssEscape(field.id)}` };
  if (field.name) return { selector: `${field.tagName.toLowerCase()}[name="${cssEscape(field.name)}"]` };

  const selector = "input:not([type='hidden']):not([type='password']), textarea, select";
  const fields = Array.from(document.querySelectorAll<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>(selector));
  const index = fields.indexOf(field);

  return index >= 0 ? { selector, index } : null;
};

export const persistAuthFormSnapshot = () => {
  if (!canUseDOM() || !shouldPersistPath(window.location.pathname)) return;

  const fields = Array.from(
    document.querySelectorAll<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>(
      "input, textarea, select"
    )
  );

  const snapshot = fields.reduce<FieldSnapshot[]>((items, field) => {
    if (field.disabled || field.type === "hidden" || field.type === "password") return items;
    if (!field.value.trim()) return items;

    const target = getFieldTarget(field);
    if (!target) return items;

    items.push({ ...target, value: field.value });
    return items;
  }, []);

  if (snapshot.length === 0) return;

  sessionStorage.setItem(
    STORAGE_KEY,
    JSON.stringify({
      path: window.location.pathname,
      search: window.location.search,
      fields: snapshot,
      createdAt: Date.now(),
    })
  );
};

export const restoreAuthFormSnapshot = () => {
  if (!canUseDOM()) return;

  const raw = sessionStorage.getItem(STORAGE_KEY);
  if (!raw) return;

  try {
    const snapshot = JSON.parse(raw) as {
      path?: string;
      search?: string;
      fields?: FieldSnapshot[];
      createdAt?: number;
    };

    if (!snapshot.path || !shouldPersistPath(window.location.pathname)) return;
    if (snapshot.path !== window.location.pathname || snapshot.search !== window.location.search) return;
    if (!snapshot.createdAt || Date.now() - snapshot.createdAt > 15 * 60 * 1000) {
      sessionStorage.removeItem(STORAGE_KEY);
      return;
    }

    const restore = () => {
      snapshot.fields?.forEach(({ selector, index, value }) => {
        const field =
          typeof index === "number"
            ? document.querySelectorAll<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>(selector)[index]
            : document.querySelector<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>(selector);
        if (!field || field.value) return;

        const prototype = Object.getPrototypeOf(field);
        const valueSetter = Object.getOwnPropertyDescriptor(prototype, "value")?.set;
        valueSetter?.call(field, value);
        field.dispatchEvent(new Event("input", { bubbles: true }));
        field.dispatchEvent(new Event("change", { bubbles: true }));
      });

      sessionStorage.removeItem(STORAGE_KEY);
    };

    window.requestAnimationFrame(() => window.setTimeout(restore, 250));
  } catch {
    sessionStorage.removeItem(STORAGE_KEY);
  }
};
