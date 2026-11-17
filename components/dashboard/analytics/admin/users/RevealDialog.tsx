'use client'
import { useEffect, useState, type FormEvent } from 'react'
import { Loader2, ShieldCheck, Timer } from 'lucide-react'
import { useRevealUserField } from '@/app/hooks/use-admin-users'
import { Button } from '@/components/ui/button'
import { Checkbox } from '@/components/ui/checkbox'
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog'
import { Input } from '@/components/ui/input'
import { Textarea } from '@/components/ui/textarea'
import { apiErrorMessage } from '../models/useAdminModels'
import type { AdminRevealResponse } from './activityTypes'

const REASON_MIN = 10
const REASON_MAX = 200
type Field = 'email' | 'phone'

/** The revealed values, visible for `expiresInSec` seconds and then gone (they exist only in this component's state). */
function RevealedValues({ data, onExpire }: { data: AdminRevealResponse; onExpire: () => void }) {
  const [left, setLeft] = useState<number>(data.expiresInSec)
  useEffect(() => {
    const id = setInterval(() => setLeft((s) => s - 1), 1000)
    return () => clearInterval(id)
  }, [])
  useEffect(() => {
    if (left <= 0) onExpire()
  }, [left, onExpire])
  const rows = [
    ['Email', data.email],
    ['Phone', data.phone],
  ].filter(([, v]) => v !== undefined) as Array<[string, string | null]>
  return (
    <div className="space-y-3">
      <dl className="space-y-2 rounded-lg border bg-muted/40 p-3">
        {rows.map(([label, value]) => (
          <div key={label}>
            <dt className="text-[11px] uppercase tracking-wide text-muted-foreground">{label}</dt>
            <dd className="break-all font-mono text-sm select-all">{value ?? 'Not on file'}</dd>
          </div>
        ))}
      </dl>
      <p className="flex items-center gap-1.5 text-xs text-muted-foreground" role="timer" aria-live="off">
        <Timer className="h-3.5 w-3.5" aria-hidden /> Hidden again in {Math.max(left, 0)}s
      </p>
    </div>
  )
}

function RevealForm({ userRef, hasPhone, onClose }: { userRef: string; hasPhone: boolean; onClose: () => void }) {
  const reveal = useRevealUserField()
  const [fields, setFields] = useState<Field[]>(['email'])
  const [reason, setReason] = useState('')
  const [code, setCode] = useState('')
  const [expired, setExpired] = useState(false)
  const reasonOk = reason.trim().length >= REASON_MIN && reason.trim().length <= REASON_MAX
  const valid = fields.length > 0 && reasonOk && /^\d{6}$/.test(code)

  const toggle = (f: Field, on: boolean) => setFields((cur) => (on ? Array.from(new Set([...cur, f])) : cur.filter((x) => x !== f)))
  const submit = (e: FormEvent) => {
    e.preventDefault()
    if (!valid || reveal.isPending) return
    setExpired(false)
    reveal.mutate({ ref: userRef, fields, reason: reason.trim(), code }, { onError: () => setCode('') })
  }

  if (reveal.data) {
    return (
      <>
        <DialogHeader>
          <DialogTitle>Contact details</DialogTitle>
          <DialogDescription>This access is recorded in the audit log.</DialogDescription>
        </DialogHeader>
        <RevealedValues
          data={reveal.data}
          onExpire={() => {
            setExpired(true)
            setCode('')
            reveal.reset()
          }}
        />
        <DialogFooter>
          <Button type="button" variant="outline" onClick={onClose}>
            Hide now
          </Button>
        </DialogFooter>
      </>
    )
  }

  return (
    <form onSubmit={submit} className="space-y-4">
      <DialogHeader>
        <DialogTitle className="flex items-center gap-2">
          <ShieldCheck className="h-4 w-4 text-primary" aria-hidden /> Reveal contact details
        </DialogTitle>
        <DialogDescription>Shown for 60 seconds and recorded in the audit log with your reason. Needs your authenticator code.</DialogDescription>
      </DialogHeader>
      {expired && <p className="rounded-md bg-muted px-3 py-2 text-xs text-muted-foreground">The details were hidden again. Reveal them again to see them.</p>}
      <fieldset className="space-y-2">
        <legend className="mb-1 text-xs font-medium text-muted-foreground">What to reveal</legend>
        <label className="flex items-center gap-2 text-sm">
          <Checkbox checked={fields.includes('email')} onCheckedChange={(v) => toggle('email', v === true)} /> Email address
        </label>
        <label className={`flex items-center gap-2 text-sm ${hasPhone ? '' : 'opacity-50'}`}>
          <Checkbox checked={fields.includes('phone')} disabled={!hasPhone} onCheckedChange={(v) => toggle('phone', v === true)} /> Phone number{!hasPhone && ' (none on file)'}
        </label>
      </fieldset>
      <div className="space-y-1">
        <label htmlFor="reveal-reason" className="text-xs font-medium text-muted-foreground">
          Reason
        </label>
        <Textarea id="reveal-reason" value={reason} onChange={(e) => setReason(e.target.value.slice(0, REASON_MAX))} rows={3} placeholder="Why do you need this? (e.g. support ticket #123)" aria-describedby="reveal-reason-help" />
        <p id="reveal-reason-help" className="text-right text-[11px] tabular-nums text-muted-foreground">
          {reason.trim().length}/{REASON_MAX} · at least {REASON_MIN}
        </p>
      </div>
      <div className="space-y-1">
        <label htmlFor="reveal-code" className="text-xs font-medium text-muted-foreground">
          Authenticator code
        </label>
        <Input id="reveal-code" value={code} onChange={(e) => setCode(e.target.value.replace(/\D/g, '').slice(0, 6))} inputMode="numeric" autoComplete="one-time-code" placeholder="6-digit code" className="font-mono tracking-widest" />
      </div>
      {reveal.error && (
        <p role="alert" className="text-xs text-red-600 dark:text-red-400">
          {apiErrorMessage(reveal.error)}
        </p>
      )}
      <DialogFooter>
        <Button type="button" variant="ghost" onClick={onClose}>
          Cancel
        </Button>
        <Button type="submit" disabled={!valid || reveal.isPending}>
          {reveal.isPending && <Loader2 className="mr-2 h-4 w-4 animate-spin" aria-hidden />}
          Reveal
        </Button>
      </DialogFooter>
    </form>
  )
}

export function RevealDialog({ userRef, open, onOpenChange, hasPhone }: { userRef: string; open: boolean; onOpenChange: (open: boolean) => void; hasPhone: boolean }) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-md">
        {/* Mounted only while open, so closing the dialog discards the form, the code and any revealed values. */}
        {open && <RevealForm userRef={userRef} hasPhone={hasPhone} onClose={() => onOpenChange(false)} />}
      </DialogContent>
    </Dialog>
  )
}
