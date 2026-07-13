/**
 * Safely serialize JSON-LD structured data for injection via
 * `dangerouslySetInnerHTML`.
 *
 * `JSON.stringify` does NOT escape `<`, so a value containing `</script>…`
 * (e.g. a creator-supplied product/app name) would close the surrounding
 * <script type="application/ld+json"> tag and execute arbitrary markup —
 * a stored XSS. Escaping `<` to its unicode form keeps the JSON byte-for-byte
 * valid for parsers while making a script-tag breakout impossible.
 *
 * Use this everywhere instead of raw `JSON.stringify` inside a <script> tag.
 */
export function jsonLdHtml(data: unknown): string {
  return JSON.stringify(data).replace(/</g, "\\u003c");
}
