// Strips private data from an AI-app payload before it is handed to a client
// component (which serialises it into the page's HTML). Kept free of runtime
// imports and of the `@/` alias so node:test can load it directly
// (tests/security/publicRapp.test.mjs).
//
// The backend now sends only public fields (payload-backend
// src/utilities/publicRappPayload.ts), but this app can be deployed before the
// backend, and a response cached upstream before the backend fix can still carry
// the raw documents — so the page does not rely on the API having done it.

/** Model fields that must never reach the browser (provider API keys, audit ids). */
const MODEL_PRIVATE_FIELDS = ["prodkeys", "testkeys", "createdBy", "updatedBy"];

/** The only creator fields the app page reads: identity, avatar and bio. An
 *  allowlist, because the user document keeps gaining private fields. */
const CREATOR_PUBLIC_FIELDS = [
  "id",
  "user_name",
  "name",
  "slug",
  "bio",
  "about",
  "description",
  "profileImage",
];

export function toPublicModel<T>(model: T): T {
  if (!model || typeof model !== "object" || Array.isArray(model)) return model;
  const copy: Record<string, unknown> = { ...(model as Record<string, unknown>) };
  for (const field of MODEL_PRIVATE_FIELDS) delete copy[field];
  return copy as T;
}

export function toPublicCreator<T>(creator: T): T {
  if (!creator || typeof creator !== "object" || Array.isArray(creator)) return creator;
  const source = creator as Record<string, unknown>;
  const out: Record<string, unknown> = {};
  for (const field of CREATOR_PUBLIC_FIELDS) {
    if (source[field] !== undefined) out[field] = source[field];
  }
  return out as T;
}

/** Copy of an app payload that is safe to serialise into the page. */
export function toPublicRapp<T extends Record<string, any>>(rapp: T): T {
  return {
    ...rapp,
    model: toPublicModel(rapp.model),
    creator: toPublicCreator(rapp.creator),
  };
}
