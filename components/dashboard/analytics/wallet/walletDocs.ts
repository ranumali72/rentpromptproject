// The in-app Wallet guide: plain-English documentation for admins who are not engineers. Content only (no UI) so it is easy
// to review and edit. Every number quoted here comes from the wallet rollout notes; if a limit changes on the server,
// change it here too.

export type Block =
  | { t: 'p'; text: string }
  | { t: 'h'; text: string }
  | { t: 'steps'; items: string[] }
  | { t: 'list'; items: string[] }
  | { t: 'note'; tone: 'tip' | 'warn' | 'info'; title?: string; text: string }
  | { t: 'table'; head: string[]; rows: string[][] }
  | { t: 'flow'; items: { label: string; sub: string }[] }

export interface DocSection {
  id: string
  title: string
  summary: string
  blocks: Block[]
}

export const WALLET_DOCS: DocSection[] = [
  {
    id: 'start',
    title: 'Start here',
    summary: 'What the wallet is and how to read this guide',
    blocks: [
      { t: 'p', text: 'The Wallet screen is the control room for Joules, the in-app currency. It answers four questions: how many Joules exist, who holds them, how they moved, and whether anything has gone wrong. You can read everything on it. Nothing on these screens can edit or delete a ledger entry, so looking around is always safe.' },
      { t: 'note', tone: 'info', title: 'Who this is for', text: 'Admins in finance, operations and support. You do not need to know how the system is built. When something needs an engineer, this guide tells you what to ask for.' },
      { t: 'h', text: 'How Joules flow' },
      {
        t: 'flow',
        items: [
          { label: 'Platform reserve', sub: 'Created Joules not yet given out' },
          { label: 'Users', sub: 'Buy, earn or are rewarded' },
          { label: 'Spending', sub: 'Generations, apps, prompts, bounties' },
          { label: 'Creators and platform', sub: 'Creators earn, the platform takes commission' },
          { label: 'Cash-out', sub: 'Cashable Joules paid out as money' },
        ],
      },
      { t: 'p', text: 'Every one of these movements is written to the ledger as an entry: when it happened, how much, which direction, who it involved and why. The ledger only ever grows. A mistake is fixed by adding a correcting entry, never by changing the old one.' },
      { t: 'h', text: 'The one rule everything is built on' },
      { t: 'p', text: 'All Joules in existence = Platform reserve + Joules held by users + Joules held for bounties. This must always be true. The "Wallet health" card on the Summary tab checks it for you and says in words when it is not.' },
      { t: 'h', text: 'How to use this guide' },
      { t: 'list', items: ['New to the wallet: read Start here, The five screens, then Your daily check.', 'Need to do something specific: jump to the task, for example Create new Joules or Set up your two-step code.', 'Something looks wrong: go straight to When something looks wrong.', 'Unsure about a word: see the Glossary.'] },
    ],
  },
  {
    id: 'screens',
    title: 'The five screens',
    summary: 'What each tab is for and when to use it',
    blocks: [
      { t: 'p', text: 'The tab bar at the top has five screens. The date buttons (24 hours to All time, or Custom) appear on the three screens where dates matter.' },
      {
        t: 'table',
        head: ['Screen', 'It answers', 'Use it when'],
        rows: [
          ['Summary', 'Is everything OK? How much moved?', 'Every day, as your first look.'],
          ['Transactions', 'What exactly happened to the money?', 'You need to find, check or export specific movements.'],
          ['Find a user', 'What is this person’s balance and history?', 'Support questions such as “why is my balance low?”.'],
          ['Health checks', 'Is anything stuck or wrong behind the scenes?', 'The Summary shows a warning, or for a weekly review.'],
          ['Mint & security', 'Who can create new Joules? Is security set up?', 'Creating new Joules, or setting up your two-step code.'],
        ],
      },
      { t: 'h', text: 'Controls that work the same everywhere' },
      { t: 'list', items: ['Date range: pick a preset, or choose Custom to open a calendar. Click the first day, then the last day, then press Apply. A thin loading bar and “Updating…” show while new numbers load.', 'Refresh: reloads the wallet data. It also refreshes by itself about once a minute.', 'Updated hh:mm: when the data on screen was last refreshed.', 'Dimmed or greyed content: the numbers are being replaced because you changed a filter. Wait a moment before reading them.'] },
      { t: 'note', tone: 'tip', title: 'Times and days', text: 'All times and day boundaries follow your browser’s time zone, shown in the tooltip on the date chip. A “day” is a whole calendar day where you are, with both ends included. A custom range can cover up to 366 days.' },
    ],
  },
  {
    id: 'daily',
    title: 'Your daily check',
    summary: 'A two-minute routine to know the wallet is healthy',
    blocks: [
      { t: 'steps', items: ['Open Dashboard, Analytics, Admin, then the Wallet tab. You land on Summary.', 'Read the Wallet health card at the top. A green “All good” means the totals match, the regular check ran and nothing is stuck. You can stop here.', 'If it is amber or red, read the line that starts with “What to do” and follow When something looks wrong.', 'Glance at “In the selected period” with 7 days selected. Given out, Spent and Platform earnings should look normal for a typical week. A sudden jump or drop is worth a question to the team.', 'Open Mint & security. If a request is waiting, it appears with the next step for you. Handle or reject it so nothing sits unattended.'] },
      { t: 'note', tone: 'tip', title: 'Weekly', text: 'Once a week open Health checks with 30 days selected. All five checks should say “Clear”. If one lists items, expand it and follow the matching section below.' },
    ],
  },
  {
    id: 'summary',
    title: 'Summary explained',
    summary: 'Every card and chart on the first screen',
    blocks: [
      { t: 'h', text: 'Wallet health' },
      { t: 'p', text: 'One verdict sentence, then three checks. Each check has an ⓘ button that explains it.' },
      {
        t: 'table',
        head: ['Check', 'Green means', 'Needs attention when'],
        rows: [
          ['Totals match', 'Users + bounties + reserve equal all Joules in existence (within 1 Joule).', 'They differ. Joules appeared or vanished without a record.'],
          ['Regular check ran', 'The automatic re-count ran in the last 14 hours (it runs every 6 hours).', 'It failed, never ran, or is more than 14 hours old. Press “Run check now” to run it yourself.'],
          ['Nothing stuck', 'Every payment has been recorded.', 'Payments are waiting too long. A few finishing up for under a minute is normal and shows in blue.'],
        ],
      },
      { t: 'p', text: 'If the wallet is paused (frozen) a “Wallet paused” label appears. While paused, free Joules, admin grants and new Joules are blocked, but purchases and spending continue.' },
      { t: 'h', text: 'Right now' },
      { t: 'p', text: 'Live figures that do not change with the date range. They are a photograph of this moment.' },
      { t: 'list', items: ['All Joules in existence: users + bounties + platform reserve.', 'Held by users: what the platform would owe if every user cashed out. The line under it splits this into cashable Joules and bonus-only Joules.', 'Held for bounties: Joules locked in bounty milestones waiting to be paid or refunded.', 'Platform reserve: Joules created but not given to anyone yet. The “Where all Joules are” bar shows these three parts side by side.'] },
      { t: 'h', text: 'In the selected period' },
      { t: 'p', text: 'These four numbers change with the date range: Given out, Spent by users, Platform earnings and Cashed out. They show skeleton boxes while new numbers load.' },
      { t: 'h', text: 'How Joules moved' },
      { t: 'p', text: 'A line chart over time. Click the coloured chips above it to show or hide a line (at least one stays on). Hover a point for exact amounts and the number of transactions in that bucket. Auto picks day, week or month for you; set it yourself if you want a different detail level.' },
      { t: 'h', text: 'Breakdown and Biggest balances' },
      { t: 'p', text: 'Breakdown ranks what the selected figure was made of, with a switch for Given out, Spent and Platform earnings. Biggest balances shows the five users holding the most Joules right now.' },
    ],
  },
  {
    id: 'transactions',
    title: 'Find and export transactions',
    summary: 'Search, filter and download the ledger',
    blocks: [
      { t: 'p', text: 'Transactions lists every movement, newest first. Amounts are shown from the platform wallet’s side: plus means Joules came in, minus means they went out. Click a row (or press Enter on it) for full details, including a Technical details section for ids and keys you can give an engineer.' },
      { t: 'h', text: 'Find one movement' },
      { t: 'steps', items: ['Choose the dates, or All time if you do not know when it happened.', 'Type in the search box: a user’s full e-mail address to see everything for that person, or an order, payout or bounty id to find movements tied to it.', 'Wait a moment while the spinner in the box runs. The list refreshes once you stop typing.', 'Click the matching row to open its details.'] },
      { t: 'h', text: 'Narrow a long list' },
      { t: 'steps', items: ['Press Filters. Choose Type (for example Spent or Given to user), Paid for by, Direction, and a smallest and largest amount.', 'Optionally tick categories inside the Categories group.', 'Each active filter appears as a chip under the toolbar. Remove one with its ×, or press Clear all.', 'The results line says how many transactions match and for which dates.'] },
      { t: 'note', tone: 'warn', title: 'Invalid filters never show old rows', text: 'If a filter is not valid (for example the smallest amount is bigger than the largest), the list says “Fix the highlighted filter” instead of showing results from before.' },
      { t: 'h', text: 'Export to CSV' },
      { t: 'steps', items: ['Set the dates and filters exactly as you want them.', 'Press Export CSV. The file contains exactly what the filters show.', 'Open it in Excel or Sheets. Amounts are normal Joule figures.'] },
      { t: 'list', items: ['An export holds up to 50,000 rows. If you need more, narrow the dates.', 'You can export up to 6 times a minute. Every export is recorded in an audit log with your name.'] },
    ],
  },
  {
    id: 'lookup',
    title: 'Find a user',
    summary: 'Balance and history for one person',
    blocks: [
      { t: 'steps', items: ['Open Find a user.', 'Type the person’s full e-mail address and press Look up.', 'Read the four tiles: Balance (everything they hold), Can be cashed out (backed by real money), Bonus only (can be spent, not withdrawn) and Transactions (all time).', 'Scroll to History for their movements, newest first. Amounts are changes to their balance.', 'If a “Still being recorded” section appears, their balance has already changed and the record is being written. It should clear within a minute.'] },
      { t: 'note', tone: 'info', title: 'Privacy', text: 'Each lookup is recorded in the wallet access log. Only look people up when you have a reason, such as a support request.' },
      { t: 'h', text: 'Common support questions' },
      {
        t: 'table',
        head: ['The user says', 'Look at', 'Usually it means'],
        rows: [
          ['“My Joules disappeared.”', 'History, newest first', 'They were spent on a generation, app run, prompt, game or bounty. The entry names what.'],
          ['“I can’t withdraw.”', 'Can be cashed out and Bonus only tiles', 'Their Joules are mostly free bonus Joules, which cannot be withdrawn.'],
          ['“I bought Joules but have none.”', 'Search Transactions by their e-mail, then check Health checks', 'A payment may be still being recorded, or the purchase has no record yet.'],
          ['“I was charged twice.”', 'History for two entries close together', 'Check the technical details of each. A retry is recorded once per payment, so two entries are usually two real actions.'],
        ],
      },
    ],
  },
  {
    id: 'health',
    title: 'Health checks explained',
    summary: 'The five automatic checks and what to do about each',
    blocks: [
      { t: 'p', text: 'Each check is a row you can expand. “Clear” means nothing found. Rows that found something open by themselves. The Look back switch (7, 30 or 90 days) applies to the purchase, payout and balance checks.' },
      {
        t: 'table',
        head: ['Check', 'What it means', 'What to do when it lists items'],
        rows: [
          ['Still being recorded', 'Payments that happened but whose record is not finished. Normally gone within a minute.', 'If an item shows “Stuck”, ask an engineer to check the background job that finishes payments. The user’s balance is already correct.'],
          ['Purchases or payouts with no record', 'Completed purchases or payouts that have no matching ledger entry.', 'Give an engineer the order or payout id. This is a gap in the history that needs fixing.'],
          ['Balances that went below zero', 'Users below zero now, or who dipped below zero in the look-back period.', 'Open the person with Find a user and review their History. Ask an engineer if the cause is not obvious.'],
          ['Bounty money sitting idle', 'Funded milestones nobody has paid out or refunded for 14 days or more.', 'Contact the bounty owner, or resolve the milestone from the bounty admin.'],
          ['Wallet check history', 'The latest check line by line, then one square per day (the worst check of that day): green matched, red found a gap, amber failed, grey did not run. When there is a gap, the users most likely behind it are listed.', 'A run of red or amber squares needs an engineer. A user marked “Exact match” is almost certainly where the gap came from.'],
        ],
      },
    ],
  },
  {
    id: 'mint',
    title: 'Create new Joules',
    summary: 'The two-admin approval process, step by step',
    blocks: [
      { t: 'p', text: 'New Joules can only enter the platform through a request. One admin asks, confirms with an e-mail code, and a different admin approves with their authenticator code. This protects against mistakes and misuse: no single person can create Joules.' },
      { t: 'note', tone: 'warn', title: 'Before you start', text: 'You need two different admins who have both set up a two-step code (see the next section). If only one has, the screen shows a red alert and no request can be approved.' },
      { t: 'h', text: 'Admin A: request the Joules' },
      { t: 'steps', items: ['Open Mint & security, then press Request new Joules.', 'Enter the Amount (Joules) and a clear Reason. The approver will read it, so say why, for example “Wallet reserve low after the October campaign”.', 'Press Send request. The request appears with status “Waiting for e-mail code”. Nothing has been created yet.', 'Check your e-mail for the confirmation code. It is valid for 30 minutes and works once.'] },
      { t: 'h', text: 'Admin A: confirm the request' },
      { t: 'steps', items: ['On the request card press Confirm with e-mail code.', 'Paste the code from the e-mail and press Confirm.', 'The status becomes “Waiting for approval”. Only you, the requester, can confirm.', 'If the code expired, reject the request and create a new one.'] },
      { t: 'h', text: 'Admin B: approve' },
      { t: 'steps', items: ['Open Mint & security. Find the request marked “Ready for your approval”.', 'Check the amount and the reason. If anything looks wrong, press Reject and say why instead.', 'Press Approve and create N J, enter the 6-digit code from your authenticator app and press Approve.', 'The status becomes Approved. “All Joules in existence” and the Platform reserve on Summary rise by the amount. The ledger shows one “New Joules created” entry with your name.'] },
      { t: 'h', text: 'Rules the system enforces' },
      { t: 'list', items: ['You cannot approve your own request, and only the requester can confirm.', 'An approved request can never be changed or run twice.', 'Either admin can Reject a waiting request with a reason. Nothing is created.', 'A wrong authenticator code is refused and counted. After several wrong tries you are locked out for a while.'] },
      { t: 'note', tone: 'tip', title: 'After approving', text: 'Open Summary and confirm the Wallet health card is still green. Creating Joules is the one planned way the total may grow, and the card should account for it.' },
    ],
  },
  {
    id: '2fa',
    title: 'Set up your two-step code',
    summary: 'Authenticator app set-up, phone change and lock-outs',
    blocks: [
      { t: 'p', text: 'A two-step code is a 6-digit number from an authenticator app on your phone that changes every 30 seconds. You need one to approve new Joules and to send bulk rewards.' },
      { t: 'h', text: 'Turn it on (about one minute)' },
      { t: 'steps', items: ['Install an authenticator app on your phone, for example Google Authenticator, Authy or 1Password.', 'Open Mint & security and find Your two-step code. Press Set up two-factor.', 'In the app choose Add account, then Scan a QR code, and scan the code on screen.', 'Type the 6 digits the app shows now and press Finish setup.', 'The label changes to On. Setup is not complete until you finish this last step.'] },
      { t: 'h', text: 'Change phone' },
      { t: 'steps', items: ['Press Use a new phone and enter the current code from your old phone. This proves it is you.', 'Scan the new QR code with the new phone and enter its code to finish.', 'The old phone stops working once you finish.'] },
      { t: 'h', text: 'Turn it off' },
      { t: 'p', text: 'Press Turn off and enter a current code. You will no longer be able to approve new Joules or send bulk rewards until you set it up again.' },
      { t: 'h', text: 'If you are locked out' },
      { t: 'list', items: ['After several wrong codes (5 by default) you are refused for a period (15 minutes by default), even with the right code.', 'Wait for the period to pass, then enter a fresh code. A code works only once, so wait for the next number if you just used one.', 'The Code checks list shows every attempt with time, outcome and place, so you can spot someone else trying.', 'Lost your phone? Ask an engineer to reset your two-step set-up. Do not share codes with anyone.'] },
    ],
  },
  {
    id: 'rewards',
    title: 'Reward users in bulk',
    summary: 'Sending free Joules with the safety limits',
    blocks: [
      { t: 'p', text: 'Admins can give free Joules to users from the analytics screens (for example referral rewards). This also needs your two-step code.' },
      { t: 'steps', items: ['Open the reward action for the user or group.', 'Enter the Amount per user, a Description and a Campaign tag. The tag stops the same reward being paid twice to the same person.', 'Enter the 6-digit code from your authenticator app.', 'Submit and wait for the confirmation. Do not refresh while it runs. The result shows how many were paid and how many were skipped.'] },
      { t: 'list', items: ['There are limits on the largest single grant and on the total of one reward run. Engineers set them. If a request is refused as too large, split it or ask for the limit to be reviewed.', 'The same code cannot be reused. Wait for the next one if you need to run another reward right away.', 'Free Joules given this way are bonus-only. Users can spend them but cannot withdraw them, unless the grant was explicitly marked cashable with your code.', 'Every grant appears in Transactions with your name as the actor and your reason.'] },
    ],
  },
  {
    id: 'cashable',
    title: 'Cashable vs bonus Joules',
    summary: 'Which Joules can be withdrawn as money',
    blocks: [
      { t: 'p', text: 'A Joule can be withdrawn only if real money, or another user’s real spending, is behind it. Joules the platform gave away for free are bonus-only: they can be spent but never withdrawn, and they stay bonus-only when they change hands.' },
      {
        t: 'table',
        head: ['Source of the Joules', 'Cashable?'],
        rows: [
          ['Bought with money (the part actually paid for)', 'Yes'],
          ['Discount or extra Joules in a package', 'No'],
          ['Sign-up, e-mail, phone or Google bonuses', 'No'],
          ['Referral bonus at sign-up', 'No'],
          ['Referral reward earned from a referred user’s purchase', 'Yes'],
          ['Game, battle, remix and daily-challenge rewards', 'No'],
          ['Admin grants', 'No, unless marked cashable with the admin’s code'],
          ['Creator earnings from runs, prompt or product sales', 'Follows what the buyer paid with'],
          ['Bounty rewards and refunds', 'Yes'],
        ],
      },
      { t: 'list', items: ['Spending uses bonus Joules first, so cashable Joules last longer.', 'A payout or a bounty funding comes only from the cashable part.', 'Find a user shows both parts. Existing balances from before this rule were left as they were.'] },
    ],
  },
  {
    id: 'trouble',
    title: 'When something looks wrong',
    summary: 'A playbook for each warning',
    blocks: [
      { t: 'h', text: '“The totals don’t match”' },
      { t: 'steps', items: ['Do not approve any new Joules until this is explained.', 'Open Health checks. Look for stuck payments, purchases or payouts with no record, and balances below zero.', 'If a check lists items, handle them as in the table in Health checks explained.', 'If everything is clear but the totals still differ, ask an engineer to run the wallet rebuild and investigate. Give them the size of the gap shown on Summary.'] },
      { t: 'h', text: '“Some payments are stuck”' },
      { t: 'steps', items: ['Open Health checks and expand Still being recorded.', 'Note the ids and how long each has been waiting.', 'Ask an engineer to check the background job that finishes payments. Users’ balances are already right, only the record is late.'] },
      { t: 'h', text: '“The regular check failed or is overdue”' },
      { t: 'steps', items: ['Press “Run check now” on Health checks, then open Wallet check history to see which checks are missing.', 'Ask an engineer to check that the wallet job is running (it should run at 00:00, 06:00, 12:00 and 18:00 UTC).', 'Until it is fixed, treat the “Totals match” check as the live source of truth.'] },
      { t: 'h', text: '“The wallet is paused”' },
      { t: 'p', text: 'Someone froze the wallet, usually while investigating a problem. Free Joules, admin grants and new Joules are blocked; purchases and spending continue. Do not ask for it to be unpaused until the reason is resolved.' },
      { t: 'h', text: '“The page shows an error or is slow”' },
      { t: 'list', items: ['Press Retry on the error box, or Refresh at the top.', '“Too many requests” means you or someone on your network is going fast. Wait the number of seconds it says.', '“You need to be signed in as an admin” means your session ended. Sign in again.', 'Still failing: note the time and the tab, and send it to an engineer.'] },
      { t: 'h', text: '“I can’t approve a request”' },
      { t: 'list', items: ['You are the requester. A different admin must approve.', 'You have not set up a two-step code yet, or you are locked out after wrong codes.', 'The request has not been confirmed with the e-mail code yet.', 'The request expired. Reject it and create a new one.'] },
    ],
  },
  {
    id: 'safety',
    title: 'Safety and audit',
    summary: 'What is protected and what is recorded',
    blocks: [
      { t: 'list', items: ['Ledger entries cannot be edited or deleted through the app or the admin panel. Mistakes are fixed with a correcting entry that says why.', 'A user’s balance can be changed by an admin only with a written reason, which is recorded as a correction.', 'Creating new Joules needs two different admins and a two-step code.', 'Every wallet screen load, lookup and export is written to an access log you cannot edit.', 'Wallet screens are rate limited per admin and per network, and exports are limited to 6 a minute, to slow down misuse.', 'A payment that is interrupted halfway is finished or undone automatically within about a minute, so Joules are never silently lost or created.', 'Keep admin sessions short and never share your two-step code, even with colleagues or support.'] },
    ],
  },
  {
    id: 'glossary',
    title: 'Glossary',
    summary: 'Every term used on the wallet screens',
    blocks: [
      {
        t: 'table',
        head: ['Term', 'Meaning'],
        rows: [
          ['Joule (J)', 'The app’s currency. Users buy or earn Joules and spend them on generations, apps and bounties.'],
          ['All Joules in existence', 'Every Joule there is: held by users, held for bounties, and the platform reserve. It only grows when new Joules are created and approved.'],
          ['Platform reserve', 'Joules that exist but have not been given to anyone yet.'],
          ['Held by users', 'The sum of every user’s balance.'],
          ['Held for bounties', 'Joules a bounty owner has set aside for a milestone. They go to the winner or back to the owner.'],
          ['Cashable / Bonus only', 'Cashable Joules are backed by real money and can be withdrawn. Bonus-only Joules were given free and can only be spent.'],
          ['Given out', 'Joules handed to users in the period (bought, earned or rewarded).'],
          ['Spent', 'Joules users used on services in the period.'],
          ['Platform earnings', 'The platform’s commission on usage and sales.'],
          ['Cashed out', 'Joules paid out to users as money.'],
          ['Totals match', 'Users + bounties + reserve equal all Joules in existence.'],
          ['Regular check', 'An automatic re-count of every balance against the transaction record, run every 6 hours (00:00, 06:00, 12:00 and 18:00 UTC) or whenever you press “Run check now”.'],
          ['Still being recorded', 'A payment that happened but whose ledger record is still being written. Normally under a minute.'],
          ['Ledger / entry', 'The permanent record of every Joule movement. An entry is one line in it.'],
          ['Correction', 'A new entry that fixes an earlier mistake. The original is never changed.'],
          ['Creating new Joules (mint)', 'The only way to add Joules: request, confirm by e-mail code, approve by a second admin with a two-step code.'],
          ['Two-step code (2FA)', 'A 6-digit code from an authenticator app, needed for money actions.'],
          ['Wallet paused (frozen)', 'A safety switch that blocks free Joules, admin grants and new Joules. Purchases and spending continue.'],
        ],
      },
    ],
  },
  {
    id: 'faq',
    title: 'Questions and answers',
    summary: 'Short answers to common questions',
    blocks: [
      { t: 'h', text: 'Why did a number stay the same after I changed the date?' },
      { t: 'p', text: 'The “Right now” figures are live snapshots and do not depend on the dates. Only the “In the selected period” figures, the chart, the breakdown and the lists change.' },
      { t: 'h', text: 'Can I fix a wrong entry?' },
      { t: 'p', text: 'No. The ledger is permanent by design. An engineer posts a correcting entry with a reason so the history stays honest.' },
      { t: 'h', text: 'Why is “Held by users” bigger than what users could cash out?' },
      { t: 'p', text: 'It counts all Joules including bonus-only ones. Only the cashable part can be withdrawn. The line under the number shows the split.' },
      { t: 'h', text: 'Why can’t I approve my own request?' },
      { t: 'p', text: 'Two different people must be involved before Joules are created. This is enforced by the system, not just policy.' },
      { t: 'h', text: 'How often does the data update?' },
      { t: 'p', text: 'The screen refreshes itself about once a minute and whenever you press Refresh or change a filter. The regular check runs every 6 hours.' },
      { t: 'h', text: 'Who do I contact?' },
      { t: 'p', text: 'For anything under “ask an engineer”, send the tab name, the time, any ids shown in Technical details, and a screenshot.' },
    ],
  },
]
