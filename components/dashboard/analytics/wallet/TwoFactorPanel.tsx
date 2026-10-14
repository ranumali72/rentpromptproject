'use client'

import { useState } from 'react'
import { Loader2, ShieldCheck, ShieldOff } from 'lucide-react'
import { fmtDateTime } from '@/lib/wallet/format'
import { actionError, useConfirmEnrolment, useDisableTwoFactor, useMyTwoFactor, useResetUnreadableTwoFactor, useStartEnrolment } from './governanceActions'
import { InfoPanel, InfoSteps, Shimmer, StatusPill } from './ui'

const inputCls = 'h-9 w-full rounded-md border bg-background px-3 text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary'
const btnCls = 'inline-flex h-11 sm:h-9 items-center justify-center gap-2 rounded-md px-3 sm:px-4 text-sm font-medium focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary disabled:opacity-60'
const primary = `${btnCls} bg-primary text-primary-foreground hover:bg-primary/90`
const outline = `${btnCls} border bg-[hsl(var(--card))] hover:bg-muted`

type Step = 'idle' | 'scan' | 'replace' | 'disable'

/** The signed-in admin's own two-factor setup: turn it on (scan, then prove it works), replace the device, or turn it off. */
export function TwoFactorPanel({ tz }: { tz: string }) {
  const status = useMyTwoFactor()
  const start = useStartEnrolment()
  const confirm = useConfirmEnrolment()
  const disable = useDisableTwoFactor()
  const resetBroken = useResetUnreadableTwoFactor()
  const [password, setPassword] = useState('')
  const [step, setStep] = useState<Step>('idle')
  const [qr, setQr] = useState<string | null>(null)
  const [code, setCode] = useState('')
  const [error, setError] = useState<string | null>(null)
  const [done, setDone] = useState<string | null>(null)

  const busy = start.isPending || confirm.isPending || disable.isPending || resetBroken.isPending
  // The server can no longer decrypt the saved secret (its key changed): codes from the phone cannot work, so the usual buttons would only fail.
  const unreadable = status.data?.readable === false
  const enabled = status.data?.enabled === true

  const resetUnreadable = async () => {
    setError(null)
    try {
      await resetBroken.mutateAsync(password)
      setPassword('')
      setDone('Your old setup was cleared. Now press “Set up my two-step code” to scan a new QR code.')
    } catch (e) {
      setPassword('')
      setError(actionError(e, 'Could not reset. Try again.'))
    }
  }
  const validCode = /^\d{6}$/.test(code.trim())

  const reset = () => {
    setStep('idle')
    setQr(null)
    setCode('')
    setError(null)
  }

  const begin = async (existingCode?: string) => {
    setError(null)
    try {
      const r = await start.mutateAsync(existingCode)
      setQr(r.qrCodeDataUri)
      setCode('')
      setStep('scan')
    } catch (e) {
      setCode('') // a code is single-use whatever the outcome
      setError(actionError(e, 'Could not start setup.'))
    }
  }

  const finish = async () => {
    setError(null)
    try {
      await confirm.mutateAsync(code.trim())
      reset()
      setDone('Your two-step code is on. You can now approve new Joules and send bulk rewards.')
    } catch (e) {
      setCode('')
      setError(actionError(e, 'That code was not accepted.'))
    }
  }

  const turnOff = async () => {
    setError(null)
    try {
      await disable.mutateAsync(code.trim())
      reset()
      setDone('Your two-step code is off. You will not be able to approve new Joules until you turn it on again.')
    } catch (e) {
      setCode('')
      setError(actionError(e, 'That code was not accepted.'))
    }
  }

  return (
    <InfoPanel
      title="Your two-step code"
      infoTitle="What is a two-step code?"
      info={
        <>
          <p>
            A 6-digit number from an app on your phone (Google Authenticator, Authy or 1Password) that changes every 30 seconds. It proves it is really you when you do something that moves money.
          </p>
          <p className="font-medium text-foreground">Set it up once:</p>
          <InfoSteps
            items={[
              <>Install an authenticator app on your phone.</>,
              <>Press <b>Set up two-factor</b> here and scan the QR code with the app (Add account, Scan a QR code).</>,
              <>Type the 6 digits the app shows and press <b>Finish setup</b>.</>,
            ]}
          />
          <p>You need it to <b className="text-foreground">approve new Joules</b> and to <b className="text-foreground">send bulk rewards</b>. Each admin sets up their own. Lost your phone? Ask an engineer to reset it.</p>
        </>
      }
      description="A 6-digit code from an authenticator app. Needed to approve new Joules or send bulk rewards."
      right={status.data && (unreadable ? <StatusPill tone="warn" icon={ShieldOff}>Needs reset</StatusPill> : <StatusPill tone={enabled ? 'ok' : 'warn'} icon={enabled ? ShieldCheck : ShieldOff}>{enabled ? 'On' : 'Off'}</StatusPill>)}
    >
      {status.isPending ? (
        <Shimmer className="h-24" />
      ) : status.isError ? (
        <p role="alert" className="text-sm text-red-300">{actionError(status.error, 'Could not read your two-step code status. Reload and try again.')}</p>
      ) : (
        <div className="!space-y-3 text-sm">
          {unreadable && (
            <div role="alert" className="!space-y-3 rounded-md border border-amber-500/40 bg-amber-500/10 p-3 sm:p-4">
              <div className="!space-y-1">
                <p className="font-semibold text-amber-300">Your saved two-step setup stopped working</p>
                <p className="text-muted-foreground">
                  The server&apos;s secret key was changed, so it can no longer read the setup you saved earlier. Codes from your phone will not work, and you cannot turn it off with a code. Reset it with your account password, then set it up again (about a minute).
                </p>
              </div>
              <form
                className="flex flex-wrap items-end gap-2"
                onSubmit={(e) => {
                  e.preventDefault()
                  if (password && !busy) resetUnreadable()
                }}
              >
                <label className="min-w-[12rem] flex-1 text-xs font-medium text-muted-foreground">
                  Your account password
                  <input type="password" autoComplete="current-password" className={`${inputCls} mt-1`} value={password} onChange={(e) => setPassword(e.target.value)} />
                </label>
                <button type="submit" className={primary} disabled={!password || busy}>
                  {resetBroken.isPending && <Loader2 className="h-4 w-4 animate-spin" aria-hidden />} Reset my two-step setup
                </button>
              </form>
            </div>
          )}
          {done && step === 'idle' && <p role="status" className="rounded-md border border-emerald-500/30 bg-emerald-500/10 px-3 py-2 text-emerald-300">{done}</p>}

          {step === 'idle' && !enabled && (
            <>
              <p className="text-muted-foreground">You have not set this up yet. It takes about a minute and needs an authenticator app on your phone (Google Authenticator, Authy, 1Password…).</p>
              <button type="button" className={primary} disabled={busy} onClick={() => begin()}>
                {start.isPending && <Loader2 className="h-4 w-4 animate-spin" aria-hidden />} Set up my two-step code
              </button>
            </>
          )}

          {step === 'idle' && enabled && !unreadable && (
            <>
              <p className="text-muted-foreground">
                Set up {status.data?.enrolledAt ? fmtDateTime(status.data.enrolledAt, tz) : 'earlier'}
                {status.data?.lastUsedAt && ` · last used ${fmtDateTime(status.data.lastUsedAt, tz)}`}.
              </p>
              <div className="flex flex-wrap gap-2">
                <button type="button" className={outline} onClick={() => { setError(null); setDone(null); setStep('replace') }}>Use a new phone</button>
                <button type="button" className={outline} onClick={() => { setError(null); setDone(null); setStep('disable') }}>Turn off</button>
              </div>
            </>
          )}

          {step === 'scan' && qr && (
            <div data-export-hide className="!space-y-3">
              <ol className="list-decimal !space-y-1 pl-5 text-muted-foreground">
                <li>Open your authenticator app and choose <b className="text-foreground">Add account → Scan a QR code</b>.</li>
                <li>Scan the code below.</li>
                <li>Type the 6 digits the app now shows to finish. Setup is not complete until you do.</li>
              </ol>
              {/* eslint-disable-next-line @next/next/no-img-element -- a one-time data: URI, nothing to optimise */}
              <img src={qr} alt="QR code to scan with your authenticator app" width={192} height={192} className="rounded-md border bg-white p-2" />
              <CodeRow code={code} setCode={setCode} onSubmit={finish} valid={validCode} busy={busy} label="Finish setup" />
            </div>
          )}

          {step === 'replace' && (
            <div data-export-hide className="!space-y-3">
              <p className="text-muted-foreground">To move to a new phone, first prove you still have the old one: enter its current code. The old phone stops working once you finish on the new one.</p>
              <CodeRow code={code} setCode={setCode} onSubmit={() => begin(code.trim())} valid={validCode} busy={busy} label="Continue" />
            </div>
          )}

          {step === 'disable' && (
            <div data-export-hide className="!space-y-3">
              <p className="text-muted-foreground">Turning this off means you can no longer approve new Joules or send bulk rewards. Enter your current code to confirm it is you.</p>
              <CodeRow code={code} setCode={setCode} onSubmit={turnOff} valid={validCode} busy={busy} label="Turn off my two-step code" />
            </div>
          )}

          {error && <p role="alert" className="rounded-md border border-red-500/30 bg-red-500/10 px-3 py-2 text-red-300">{error}</p>}

          {step !== 'idle' && (
            <button type="button" className="text-xs text-muted-foreground underline underline-offset-2 hover:text-foreground" onClick={reset} disabled={busy}>Cancel</button>
          )}
        </div>
      )}
    </InfoPanel>
  )
}

function CodeRow({ code, setCode, onSubmit, valid, busy, label }: { code: string; setCode: (v: string) => void; onSubmit: () => void; valid: boolean; busy: boolean; label: string }) {
  return (
    <form
      className="flex flex-wrap items-end gap-2"
      onSubmit={(e) => {
        e.preventDefault()
        if (valid && !busy) onSubmit()
      }}
    >
      <label className="min-w-[10rem] flex-1 text-xs font-medium text-muted-foreground">
        6-digit code
        <input
          className={`${inputCls} mt-1 font-mono tracking-widest`}
          inputMode="numeric"
          autoComplete="one-time-code"
          maxLength={6}
          placeholder="123456"
          value={code}
          onChange={(e) => setCode(e.target.value.replace(/\D/g, '').slice(0, 6))}
        />
      </label>
      <button type="submit" className={primary} disabled={!valid || busy}>
        {busy && <Loader2 className="h-4 w-4 animate-spin" aria-hidden />} {label}
      </button>
    </form>
  )
}
