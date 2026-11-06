'use client'
import { Columns3, ListFilter, X } from 'lucide-react'
import { DropdownMenu, DropdownMenuCheckboxItem, DropdownMenuContent, DropdownMenuItem, DropdownMenuLabel, DropdownMenuSeparator, DropdownMenuTrigger } from '@/components/ui/dropdown-menu'
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { cn } from '@/lib/utils'
import { ActiveChip, SearchBox } from '../transactions/TransactionFilters'
import { useDebouncedInput } from '../useDebouncedInput'
import { PROVIDER_META } from './activityDisplay'
import type { AdminUserSort } from './activityTypes'
import {
  activeFilterCount,
  COLUMNS,
  DEFAULT_VISIBLE,
  defaultRole,
  defaultUsersState,
  PROVIDERS,
  ROLES,
  ROLE_LABEL,
  sortChoicesFor,
  STATUSES,
  VERIFIED,
  type ActorView,
  type ColumnId,
  type UsersState,
} from './usersTable'

const SEARCH_DEBOUNCE_MS = 350
const trigger = 'inline-flex h-9 items-center gap-2 rounded-md border bg-card px-3 text-sm transition-colors hover:bg-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring'

const SCOPE_LABEL = { all: 'All time', signedUp: 'Signed up in the date range', active: 'Active in the date range' } as const
/** "Clear all" goes back to the view's defaults for the filters (a windowed signup list keeps staff out by default). */
const clearFilters = (actor: ActorView, windowed: boolean): Partial<UsersState> => ({ provider: 'all', status: 'all', verified: 'all', role: defaultRole(actor, windowed, 'all'), scope: 'all' })
const roleLabel = (role: UsersState['role']) => (role === 'all' ? 'Any role (staff included)' : ROLE_LABEL[role])
const cap = (s: string) => s.charAt(0).toUpperCase() + s.slice(1)

/** Users / Guests switch (radio semantics: exactly one is selected). */
export function ActorToggle({ value, onChange }: { value: ActorView; onChange: (v: ActorView) => void }) {
  return (
    <div role="radiogroup" aria-label="Show" className="inline-flex rounded-lg border bg-muted/40 p-0.5">
      {(['users', 'guests'] as const).map((v) => (
        <button
          key={v}
          type="button"
          role="radio"
          aria-checked={value === v}
          onClick={() => value !== v && onChange(v)}
          className={cn(
            'h-7 rounded-md px-3 text-xs font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring',
            value === v ? 'bg-background text-foreground shadow-sm' : 'text-muted-foreground hover:text-foreground',
          )}
        >
          {cap(v)}
        </button>
      ))}
    </div>
  )
}

function FilterSelect({ label, value, onChange, options }: { label: string; value: string; onChange: (v: string) => void; options: ReadonlyArray<{ value: string; label: string }> }) {
  return (
    <label className="grid gap-1 text-xs font-medium text-muted-foreground">
      {label}
      <Select value={value} onValueChange={onChange}>
        <SelectTrigger className="h-9 text-sm text-foreground" aria-label={label}>
          <SelectValue />
        </SelectTrigger>
        <SelectContent>
          {options.map((o) => (
            <SelectItem key={o.value} value={o.value}>
              {o.label}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
    </label>
  )
}

const all = (label: string) => ({ value: 'all', label })

function FiltersPopover({ state, onChange, windowed }: { state: UsersState; onChange: (c: Partial<UsersState>) => void; windowed: boolean }) {
  const count = activeFilterCount(state, windowed)
  const users = state.actor === 'users'
  const scopes = users ? (['all', 'signedUp', 'active'] as const) : (['all', 'active'] as const)
  return (
    <Popover>
      <PopoverTrigger asChild>
        <button type="button" className={trigger} aria-label={count ? `Filters, ${count} active` : 'Filters'}>
          <ListFilter className="h-4 w-4" aria-hidden />
          Filters
          {count > 0 && <span className="rounded-full bg-primary px-1.5 text-[11px] font-semibold leading-5 text-primary-foreground">{count}</span>}
        </button>
      </PopoverTrigger>
      <PopoverContent align="start" className="w-[min(92vw,22rem)]">
        <div className="grid grid-cols-2 gap-3">
          {users && (
            <>
              <FilterSelect label="Sign-in method" value={state.provider} onChange={(v) => onChange({ provider: v as UsersState['provider'] })} options={[all('Any method'), ...PROVIDERS.map((p) => ({ value: p, label: PROVIDER_META[p].label }))]} />
              <FilterSelect label="Account status" value={state.status} onChange={(v) => onChange({ status: v as UsersState['status'] })} options={[all('Any status'), ...STATUSES.map((s) => ({ value: s, label: cap(s) }))]} />
              <FilterSelect label="Email" value={state.verified} onChange={(v) => onChange({ verified: v as UsersState['verified'] })} options={[all('Any'), ...VERIFIED.map((v) => ({ value: v, label: v === 'yes' ? 'Verified' : 'Not verified' }))]} />
              <FilterSelect label="Role" value={state.role} onChange={(v) => onChange({ role: v as UsersState['role'] })} options={[all('Any role (staff included)'), ...ROLES.map((r) => ({ value: r, label: ROLE_LABEL[r] }))]} />
            </>
          )}
          <div className="col-span-2">
            <FilterSelect label="Period" value={state.scope} onChange={(v) => {
              const scope = v as UsersState['scope']
              // A role the admin did not pick follows the period's default (staff hidden only on "signed up").
              const roleIsDefault = state.role === defaultRole(state.actor, windowed, state.scope)
              onChange({ scope, ...(roleIsDefault ? { role: defaultRole(state.actor, windowed, scope) } : {}) })
            }} options={scopes.map((s) => ({ value: s, label: SCOPE_LABEL[s] }))} />
            <p className="mt-1 text-[11px] text-muted-foreground">Uses the date range at the top of the page.</p>
          </div>
        </div>
        {count > 0 && (
          <button
            type="button"
            onClick={() => onChange(clearFilters(state.actor, windowed))}
            className="mt-3 text-xs text-primary hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
          >
            Reset filters
          </button>
        )}
      </PopoverContent>
    </Popover>
  )
}

function ColumnPicker({ actor, visible, onChange }: { actor: ActorView; visible: readonly ColumnId[]; onChange: (ids: ColumnId[]) => void }) {
  const options = COLUMNS.filter((c) => c.actors.includes(actor) && !c.locked)
  const toggle = (id: ColumnId, on: boolean) => onChange(COLUMNS.filter((c) => (c.id === id ? on : visible.includes(c.id))).map((c) => c.id))
  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <button type="button" className={trigger} aria-label="Choose columns">
          <Columns3 className="h-4 w-4" aria-hidden />
          <span className="hidden sm:inline">Columns</span>
        </button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="w-48">
        <DropdownMenuLabel className="text-xs text-muted-foreground">Visible columns</DropdownMenuLabel>
        {options.map((c) => (
          <DropdownMenuCheckboxItem key={c.id} checked={visible.includes(c.id)} onCheckedChange={(on) => toggle(c.id, on === true)} onSelect={(e) => e.preventDefault()}>
            {c.label}
          </DropdownMenuCheckboxItem>
        ))}
        <DropdownMenuSeparator />
        <DropdownMenuItem onSelect={() => onChange([...DEFAULT_VISIBLE])}>Reset to default</DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  )
}

export function UsersToolbar({
  state,
  onChange,
  columns,
  onColumns,
  windowed = false,
}: {
  state: UsersState
  onChange: (changes: Partial<UsersState>) => void
  columns: readonly ColumnId[]
  onColumns: (ids: ColumnId[]) => void
  /** The page has a date range other than "All time" (changes the default period and role, see defaultUsersState). */
  windowed?: boolean
}) {
  const box = useDebouncedInput(state.q, (q) => onChange({ q }), SEARCH_DEBOUNCE_MS)
  const base = defaultUsersState(state.actor, windowed)
  const chips: Array<{ key: string; label: string; reset: Partial<UsersState> } | false> = [
    state.provider !== 'all' && { key: 'provider', label: `Method: ${PROVIDER_META[state.provider].label}`, reset: { provider: base.provider } },
    state.status !== 'all' && { key: 'status', label: `Status: ${cap(state.status)}`, reset: { status: base.status } },
    state.verified !== 'all' && { key: 'verified', label: state.verified === 'yes' ? 'Email verified' : 'Email not verified', reset: { verified: base.verified } },
    state.role !== base.role && { key: 'role', label: roleLabel(state.role), reset: { role: base.role } },
    state.scope !== 'all' && { key: 'scope', label: SCOPE_LABEL[state.scope], reset: { scope: 'all' } },
  ]
  const activeChips = chips.filter((c) => c !== false)

  return (
    <div className="space-y-2.5 border-b px-3 py-3 sm:px-4">
      <div className="flex flex-wrap items-center gap-2">
        {state.actor === 'users' && (
          <SearchBox value={box.text} onChange={box.setText} label="Search users by name, email, phone or id" placeholder="Search name, email, phone or id…" className="w-full sm:w-80" />
        )}
        <FiltersPopover state={state} onChange={onChange} windowed={windowed} />
        <div className="ml-auto flex items-center gap-2">
          <Select value={state.sort} onValueChange={(v) => onChange({ sort: v as AdminUserSort })}>
            <SelectTrigger className="h-9 w-[150px] text-sm sm:w-[170px]" aria-label="Sort by">
              <SelectValue />
            </SelectTrigger>
            <SelectContent align="end">
              {sortChoicesFor(state.actor, state.scope).map((o) => (
                <SelectItem key={o.value} value={o.value}>
                  {o.label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
          {/* Columns only exist in the table layout (lg and up); phones and tablets get cards with a fixed set of facts. */}
          <div className="hidden lg:block">
            <ColumnPicker actor={state.actor} visible={columns} onChange={onColumns} />
          </div>
        </div>
      </div>
      {activeChips.length > 0 && (
        <div className="flex flex-wrap items-center gap-1.5">
          {activeChips.map((c) => (
            <ActiveChip key={c.key} label={c.label} onRemove={() => onChange(c.reset)} />
          ))}
          <button type="button" onClick={() => onChange(clearFilters(state.actor, windowed))} className="inline-flex h-7 items-center gap-1 rounded-md px-2 text-xs text-muted-foreground hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring">
            <X className="h-3 w-3" aria-hidden /> Clear all
          </button>
        </div>
      )}
      {state.actor === 'users' && box.text.trim().length === 1 && <p className="text-[11px] text-muted-foreground">Type at least 2 characters to search.</p>}
    </div>
  )
}
