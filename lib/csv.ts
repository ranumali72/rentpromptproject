/**
 * One CSV writer for every admin analytics export.
 *
 * - RFC 4180 quoting: a cell with a comma, quote or line break is wrapped in quotes, quotes doubled.
 * - Formula-injection guard: user-controlled text that a spreadsheet would run as a formula
 *   (starts with = + - @, tab or carriage return) is prefixed with an apostrophe. Real numbers and
 *   booleans never need it, so negatives like -5 stay numeric.
 * - UTF-8 BOM so Excel opens non-ASCII names correctly.
 */

export type CsvValue = string | number | boolean | null | undefined | Date

export function csvCell(v: CsvValue): string {
  if (v === null || v === undefined) return ''
  let s: string
  if (v instanceof Date) s = Number.isNaN(v.getTime()) ? '' : v.toISOString()
  else if (typeof v === 'number') s = Number.isFinite(v) ? String(v) : ''
  else if (typeof v === 'boolean') s = v ? 'true' : 'false'
  else {
    s = String(v)
    if (/^[=+\-@\t\r]/.test(s)) s = `'${s}`
  }
  return /[",\r\n]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s
}

export function toCsv(headers: string[], rows: CsvValue[][]): string {
  return [headers, ...rows].map((r) => r.map(csvCell).join(',')).join('\r\n') + '\r\n'
}

/** Triggers a browser download of `text` as a UTF-8 CSV (with BOM). */
export function downloadCsv(filename: string, text: string): void {
  const blob = new Blob(['﻿' + text], { type: 'text/csv;charset=utf-8' })
  const url = URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = url
  a.download = filename
  document.body.appendChild(a)
  a.click()
  document.body.removeChild(a)
  URL.revokeObjectURL(url)
}
