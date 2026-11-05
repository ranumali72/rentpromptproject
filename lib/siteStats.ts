// Single source of truth for the public headline numbers shown across the
// marketing pages (community, home, about, business, academy). Change a
// value here and every page picks it up — do not hardcode these elsewhere.

export const SITE_STATS = {
  members: "31K+",
  membersFull: "31,000+",
  listings: "7K+",
  listingsFull: "7,000+",
  apps: "4K+",
  appRuns: "50K+",
  models: "100+",
  // Paid-out total is shown in USD everywhere so it never reads as two amounts.
  paidOutUsd: "$233K+",
} as const;
