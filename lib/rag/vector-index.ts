// lib/rag/vector-index.ts
// Pure JavaScript TF-IDF cosine similarity search.
// Refactored to support dynamic chunks from CMS.

import { KB_CHUNKS as STATIC_CHUNKS } from "./kb-chunks";

// ── STOP WORDS ─────────────────────────────────────────────────────────────
const STOP_WORDS: Record<string, number> = {
  the: 1, a: 1, an: 1, is: 1, in: 1, on: 1, at: 1, of: 1, for: 1, to: 1,
  with: 1, and: 1, or: 1, by: 1, how: 1, what: 1, where: 1, when: 1,
  why: 1, who: 1, which: 1, do: 1, does: 1, did: 1, can: 1, could: 1,
  should: 1, would: 1, are: 1, was: 1, were: 1, am: 1, be: 1, been: 1,
  being: 1, have: 1, has: 1, had: 1, this: 1, that: 1, it: 1, i: 1,
  me: 1, you: 1, he: 1, she: 1, they: 1, them: 1, my: 1, your: 1,
  our: 1, from: 1, about: 1, step: 1, click: 1, tap: 1, go: 1, get: 1,
  make: 1, use: 1, se: 1, ko: 1, ka: 1, ki: 1, ke: 1, mein: 1,
  hai: 1, hain: 1, kaise: 1,
};

// ── TOKENIZER ──────────────────────────────────────────────────────────────
function tokenize(text: string): string[] {
  return text
    .toLowerCase()
    .replace(/[^\w\s]/g, " ")
    .split(/\s+/)
    .filter(function(w) { return w.length > 2 && !STOP_WORDS[w]; });
}

// ── TF-IDF TYPES ───────────────────────────────────────────────────────────
type TermMap = { [term: string]: number };

// ── BUILD VECTORS ──────────────────────────────────────────────────────────
function buildVectors(chunks: any[]): { vectors: TermMap[], df: TermMap } {
  const tokenizedDocs = chunks.map(function(c) { return tokenize(c.content); });
  const N = tokenizedDocs.length;

  const df: TermMap = {};
  tokenizedDocs.forEach(function(doc) {
    const seen: Record<string, boolean> = {};
    doc.forEach(function(term) {
      if (!seen[term]) {
        seen[term] = true;
        df[term] = (df[term] || 0) + 1;
      }
    });
  });

  const vectors: TermMap[] = tokenizedDocs.map(function(doc) {
    const tf: TermMap = {};
    doc.forEach(function(term) { tf[term] = (tf[term] || 0) + 1; });

    const tfidf: TermMap = {};
    Object.keys(tf).forEach(function(term) {
      const idf = Math.log(N / (df[term] || 1) + 1);
      tfidf[term] = (tf[term] / Math.max(doc.length, 1)) * idf;
    });
    return tfidf;
  });

  return { vectors, df };
}

// ── COSINE SIMILARITY ──────────────────────────────────────────────────────
function cosineSimilarity(a: TermMap, b: TermMap): number {
  let dot = 0, normA = 0, normB = 0;
  Object.keys(a).forEach(function(term) {
    dot += a[term] * (b[term] || 0);
    normA += a[term] * a[term];
  });
  Object.keys(b).forEach(function(term) {
    normB += b[term] * b[term];
  });
  const denom = Math.sqrt(normA) * Math.sqrt(normB);
  return denom === 0 ? 0 : dot / denom;
}

// ── QUERY EMBEDDING ────────────────────────────────────────────────────────
function embedQuery(query: string, chunks: any[], df: TermMap): TermMap {
  const N = chunks.length;
  const tokens = tokenize(query);
  const tf: TermMap = {};
  tokens.forEach(function(t) { tf[t] = (tf[t] || 0) + 1; });

  const vec: TermMap = {};
  Object.keys(tf).forEach(function(term) {
    const idf = Math.log(N / (df[term] || 1) + 1);
    vec[term] = (tf[term] / Math.max(tokens.length, 1)) * idf;
  });
  return vec;
}

// ── PUBLIC API ─────────────────────────────────────────────────────────────
export function retrieveRelevantChunks(
  query: string,
  topK: number = 4,
  dynamicChunks?: any[]
): any[] {
  // Use provided dynamic chunks or fall back to static ones
  const chunks = dynamicChunks && dynamicChunks.length > 0 ? dynamicChunks : STATIC_CHUNKS;
  
  const { vectors, df } = buildVectors(chunks);
  const queryVec = embedQuery(query, chunks, df);

  const scored = chunks.map(function(chunk, i) {
    return { chunk, score: cosineSimilarity(queryVec, vectors[i]) };
  });

  scored.sort(function(a, b) { return b.score - a.score; });
  return scored.slice(0, topK).map(function(s) { return s.chunk; });
}
