import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Bounty Program Terms & Conditions",
  description:
    "How RentPrompts bounties work: progressive escrow, how reward milestones are sized and funded, milestone-by-milestone payouts, what a creator can change after approval, revision limits, and how payment disputes are escalated and resolved by admins.",
  alternates: { canonical: "/bountytandc" },
  openGraph: {
    title: "Bounty Program Terms & Conditions",
    description:
      "Escrow, milestone-by-milestone payouts, and dispute resolution rules for the RentPrompts Bounty Program.",
    url: "/bountytandc",
    type: "article",
    // An openGraph object replaces the root one, so the default card must be named here.
    images: ["/opengraph-image.png"],
  },
};

const LAST_UPDATED = "4 August 2026";

const page = () => {
  return (
    <>
      <div className="p-4 md:py-8 md:mt-10">
        <div className="max-w-4xl mx-auto py-6">
          <h1 className="text-2xl md:text-3xl font-bold mb-2">
            RentPrompts Bounty Program
          </h1>
          <p className="text-sm text-muted-foreground mb-6">
            Last updated: {LAST_UPDATED}
          </p>

          <h2 className="text-xl md:text-2xl font-semibold mb-2">Overview</h2>
          <p className="pl-4 mb-6">
            The RentPrompts Bounty Program lets community members fund and complete work in
            AI, ML, Gen AI, and software development. Creators post a bounty with a Joules
            reward; community members apply, do the work, and get paid. For a multi-milestone
            bounty, only the first milestone&apos;s reward is locked upfront — each later milestone
            is funded automatically as the one before it is released, so both sides always know
            exactly where the money is and what&apos;s actually guaranteed at every step.
          </p>

          <h2 className="text-xl md:text-2xl font-semibold mb-2">How Bounties Work</h2>

          <h3 className="text-lg md:text-xl font-semibold mb-2 pl-2 md:pl-4">
            1. Creating a bounty
          </h3>
          <ul className="list-disc pl-8 md:pl-14 mb-4 space-y-1">
            <li>Any registered user can create a bounty. Each bounty must include a detailed task description, clear deliverables and acceptance criteria, a deadline, and a total Joules amount.</li>
            <li><strong>The amount you enter is the total you pay — RentPrompts&apos; 15% platform commission is taken from it, not added on top.</strong> A bounty posted at 1,00,000 Joules charges you 1,00,000 Joules in total; the bounty itself is published, shown to applicants, and paid out at 85,000 Joules (85%), with the remaining 15,000 Joules (15%) going to RentPrompts as commission. See Escrow and Payment below for exactly when each part is charged.</li>
            <li>The first milestone&apos;s share of that total must be available in the creator&apos;s Joules balance — that amount is deducted when the bounty is approved. Later milestones are funded automatically as the bounty progresses; the creator does not need the full amount on hand upfront.</li>
            <li>RentPrompts reviews every bounty and may approve or reject it for quality, safety, or policy reasons.</li>
            <li>Once a bounty is published and someone has applied, the creator cannot delete it. Deletion must be requested from an admin, and the admin&apos;s decision is final.</li>
          </ul>

          <h3 className="text-lg md:text-xl font-semibold mb-2 pl-2 md:pl-4">
            2. How reward milestones are calculated
          </h3>
          <ul className="list-disc pl-8 md:pl-14 mb-4 space-y-1">
            <li>
              Larger rewards are split into milestones automatically, based on the total reward:
            </li>
          </ul>
          <div className="pl-8 md:pl-14 mb-4 overflow-x-auto">
            <table className="w-full text-sm border border-border rounded-lg overflow-hidden">
              <thead className="bg-muted">
                <tr>
                  <th className="text-left p-2 font-semibold">Total reward (Joules)</th>
                  <th className="text-left p-2 font-semibold">Number of milestones</th>
                </tr>
              </thead>
              <tbody>
                <tr className="border-t border-border"><td className="p-2">Up to 15,000</td><td className="p-2">1</td></tr>
                <tr className="border-t border-border"><td className="p-2">15,001 – 40,000</td><td className="p-2">2</td></tr>
                <tr className="border-t border-border"><td className="p-2">40,001 – 80,000</td><td className="p-2">3</td></tr>
                <tr className="border-t border-border"><td className="p-2">80,001 – 150,000</td><td className="p-2">4</td></tr>
                <tr className="border-t border-border"><td className="p-2">Above 150,000</td><td className="p-2">5</td></tr>
              </tbody>
            </table>
          </div>
          <ul className="list-disc pl-8 md:pl-14 mb-4 space-y-1">
            <li>By default the reward is split evenly, with any rounding remainder added to the final milestone.</li>
            <li><strong>Bounties paid in 3 or more milestones can be sized by the creator</strong>, so a heavier milestone can carry more of the reward than a lighter one. Every milestone must still be worth <strong>at least 10% and no more than 40%</strong> of the total reward. Bounties paid in 1 or 2 milestones always use the even split.</li>
            <li>The 40% ceiling is the core protection for applicants: it means no applicant can ever have more than 40% of a bounty&apos;s value riding on a single unpaid milestone. The 10% floor keeps the first milestone — the only one funded at approval — meaningful.</li>
            <li>Creators do write a description for each milestone, so applicants know what each milestone must deliver, and what it pays, before they apply.</li>
            <li>Milestone amounts always add up to exactly the total reward. No Joules are added or lost in the split.</li>
            <li>The number of milestones is fixed when a bounty is approved. If the reward is later increased, the number of milestones does not change — the additional Joules are distributed across the milestones that have not yet started.</li>
          </ul>

          <h3 className="text-lg md:text-xl font-semibold mb-2 pl-2 md:pl-4">
            3. Applying
          </h3>
          <ul className="list-disc pl-8 md:pl-14 mb-4 space-y-1">
            <li>Only registered members can apply. An application should include the proposed approach, relevant experience, and an estimated timeline.</li>
            <li>The creator reviews applications and approves the applicant or applicants they want to work with. Approval happens once, for the whole bounty, before work begins — not per milestone.</li>
            <li>A bounty may have more than one approved applicant. Applicants are notified on the platform.</li>
          </ul>

          <h3 className="text-lg md:text-xl font-semibold mb-2 pl-2 md:pl-4">
            4. Doing the work, submitting, and revisions
          </h3>
          <ul className="list-disc pl-8 md:pl-14 mb-4 space-y-1">
            <li>All bounty communication must happen through the RentPrompts discussion tools, so there is a complete record if a dispute arises later.</li>
            <li>Work is submitted through the platform. Each applicant may make a maximum of <strong>3 submissions</strong> per bounty, so revisions should be consolidated rather than sent piecemeal.</li>
            <li>The creator reviews each submission and either accepts it or rejects it with a reason. Once a submission is accepted, that acceptance is recorded with a timestamp.</li>
            <li>Work can only be submitted for a milestone once its Joules are actually held in escrow. If a milestone is awaiting funding (see Escrow and Payment below), submissions for it are paused until the creator funds it — so no one does work without a payment guarantee already in place.</li>
          </ul>

          <h2 className="text-xl md:text-2xl font-semibold mb-2">Escrow and Payment</h2>
          <ul className="list-disc pl-8 md:pl-14 mb-4 space-y-1">
            <li><strong>Platform commission is taken from the total you enter, before anything is split into milestones.</strong> RentPrompts keeps 15% of the total Joules amount you post as its commission; the remaining 85% is the bounty&apos;s actual reward — the figure shown on the bounty, split into milestones, escrowed, and paid to applicants. Posting a 1,00,000 Joule bounty means RentPrompts keeps 15,000 and the bounty itself is worth 85,000 to whoever completes it. Applicants only ever see and receive the 85,000 figure; they are never shown, and never affected by, the larger total you entered.</li>
            <li><strong>Milestone 1 is locked upfront.</strong> When a bounty is approved, the first milestone&apos;s share of your total — the 85%-reward portion plus its corresponding 15%-commission portion — is deducted from the creator&apos;s Joules balance and held (the reward portion in escrow, the commission portion collected immediately by RentPrompts). That is the only amount guaranteed before any work begins.</li>
            <li><strong>Refunds return the commission along with the reward.</strong> If a milestone is refunded (for example, because the bounty is denied, expires with no applicant accepted, or an admin refunds it after an inactive-applicant report), the commission RentPrompts collected on that milestone is refunded to the creator along with it — nothing was delivered, so no fee is kept.</li>
            <li><strong>Later milestones are funded automatically, one at a time.</strong> When a milestone is released to its applicant(s), RentPrompts automatically attempts to escrow the next milestone&apos;s share (reward plus its commission) from the creator&apos;s balance — the creator does not need their full total on hand upfront.</li>
            <li><strong>A milestone cannot start without funding.</strong> If the creator&apos;s balance is too low when a milestone&apos;s turn comes, that milestone is paused as &quot;awaiting funding&quot; and applicants cannot submit work for it until the creator adds Joules and funds it. This never delays or reverses a milestone that has already been paid — an earlier payout is never withheld or reclaimed because a later milestone can&apos;t yet be funded.</li>
            <li>The creator is responsible for keeping enough balance to fund each milestone — including its commission — as it comes due. RentPrompts notifies the creator when a milestone needs funding; the bounty and its earlier progress stay intact in the meantime.</li>
            <li><strong>Payment is released milestone by milestone, in order.</strong> Milestone 1 must be released before milestone 2, and so on. A milestone cannot be paid twice, and the total paid can never exceed the amount actually escrowed at that point.</li>
            <li><strong>The creator decides who gets paid what.</strong> For each milestone, the creator allocates that milestone&apos;s amount across their approved applicants based on the work delivered. The allocation must add up to exactly that milestone&apos;s amount.</li>
            <li>Released Joules are credited to the recipient&apos;s balance immediately and recorded permanently.</li>
            <li>The bounty is marked complete once its final milestone is released.</li>
            <li><strong>Once an applicant is approved, the bounty cannot be denied or withdrawn.</strong> Accepting an applicant is a commitment that they may already be acting on. From that point, any unresolved issue is handled as a dispute rather than a cancellation.</li>
            <li><strong>What a creator may still change after approval.</strong> A milestone that is funded or already paid is fixed — its amount, and what it must deliver, cannot be edited. Milestones that have not started remain editable, so a creator can adjust scope as a project develops. Once an applicant has been accepted, those edits may only move in the applicant&apos;s favour: a milestone&apos;s amount cannot be reduced, its due date can only be extended, and its revision allowance can only be increased.</li>
            <li><strong>The total reward can be increased, never reduced.</strong> On a live bounty the additional Joules go to milestones that have not yet started, within the same 10%–40% limits. Nothing is charged at the time of the increase — each milestone is funded when its turn comes. Once every milestone is funded or paid, the reward can no longer be changed at all.</li>
            <li><strong>Applicants are notified when a milestone they have not yet started is re-scoped, re-dated, re-priced, or has its revision allowance changed</strong> — and are told they may withdraw if they no longer wish to continue on the new terms. Withdrawing is done from the bounty page and ends the ability to submit further work; it does not affect anything already released, and never reduces payment already earned. A creator may then approve a different applicant in their place.</li>
            <li><strong>There is a limit to how far a reward can be raised.</strong> Because no single milestone may exceed 40% of the total, once some milestones are funded or paid the remaining ones can only absorb so much. The bounty form shows the maximum for that bounty. Beyond it, the extra work should be posted as a separate bounty.</li>
            <li><strong>Once any milestone has been paid, its reward amount can no longer be changed</strong> and the bounty cannot be deleted. Joules already paid to an applicant cannot be reclaimed.</li>
            <li>If a bounty is denied or removed before any applicant is approved, the Joules escrowed so far — normally just the milestone in progress, not necessarily the full reward, plus the commission charged on it — are returned to the creator in full.</li>
            <li><strong>If a bounty reaches its deadline without any applicant having been accepted</strong>, the Joules still held for its unstarted milestone, plus commission, are returned to the creator automatically. Where an applicant <em>was</em> accepted, the escrow stays in place rather than being returned, because work may have been delivered that is still owed payment — those cases are settled through the dispute process below.</li>
            <li>Every movement of Joules — escrow, release, and refund — is written to a permanent transaction record available to the relevant parties and to RentPrompts.</li>
          </ul>

          <h2 className="text-xl md:text-2xl font-semibold mb-2">
            Disputes and Admin Mediation
          </h2>
          <ul className="list-disc pl-8 md:pl-14 mb-4 space-y-1">
            <li>Applicants should first raise payment concerns with the creator directly through the platform discussion. Most delays are resolved this way.</li>
            <li>
              An approved applicant who has submitted work can report a bounty
              to RentPrompts admins once any of the following is true:
              <ul className="list-disc pl-6 mt-1 space-y-1">
                <li>their accepted work has gone unpaid for <strong>7 days</strong>;</li>
                <li>a submission has gone <strong>unreviewed for 14 days</strong> — neither accepted nor rejected; or</li>
                <li>the bounty deadline passed more than <strong>7 days</strong> ago.</li>
              </ul>
            </li>
            <li>The first condition matters on multi-milestone bounties: an early milestone can be finished and accepted long before the overall deadline, and an applicant does not have to wait for the deadline to report non-payment for it.</li>
            <li>The second exists so that a creator cannot leave an applicant stranded simply by never responding. Work that is neither accepted nor rejected becomes reportable in its own right.</li>
            <li><strong>Milestones stuck awaiting funding.</strong> If a later milestone stays unfunded for an extended period after the one before it was released, the approved applicant can contact RentPrompts support directly to have the matter reviewed, even though no work could yet be submitted for it.</li>
            <li>A report records which milestone is disputed, so it is unambiguous what is owed. An applicant may have one open report at a time per bounty.</li>
            <li><strong>Creators have the equivalent right in the other direction.</strong> Once a milestone is funded, a creator cannot simply reclaim it — that protection exists so an applicant can trust the money is there once they start. But it must have an end point: if the current milestone&apos;s due date (or the bounty deadline, if no milestone date was set) has passed by <strong>7 days</strong> with no submission from the approved applicant, the creator can report them as inactive. This is not available while a submission for that milestone is awaiting review — that is reviewed and decided through the normal flow instead.</li>
            <li>Admins review an inactivity report the same way they review a non-payment report, and may refund that milestone&apos;s Joules to the creator where the evidence supports it. This never affects a milestone that has already been released, and a submission that arrives before an admin acts on the report is honoured — the report does not freeze the milestone by itself.</li>
            <li><strong>Admin access for dispute resolution.</strong> To resolve a report fairly, RentPrompts admins can review the bounty, the submitted work, acceptance and rejection history, and the discussion between the parties. By participating in the program, creators and applicants consent to this access for dispute resolution.</li>
            <li>Both parties may be asked for supporting evidence. Admins can release a milestone&apos;s payment on the creator&apos;s behalf where the evidence supports it, or refund it to the creator where an inactivity report is upheld.</li>
            <li>Resolving a report closes only the milestone it concerns. Later milestones remain open and can be reported separately if payment is again withheld or an applicant goes inactive on them too.</li>
            <li>RentPrompts acts as an impartial mediator. Its decision is final and binding, so disputes are settled promptly.</li>
            <li>RentPrompts may withhold payment where there is evidence of fraud, plagiarism, or a breach of these terms.</li>
            <li><strong>A bounty may be suspended pending review</strong> where RentPrompts has a specific concern — for example, content raised through a report. A suspended bounty is frozen: no edits, new applications, submissions, or payments happen until the review concludes. Anything already released beforehand is unaffected, and the creator and any approved applicants are notified of the reason. This exists as a distinct step short of denying the bounty outright, since a bounty already worked on cannot simply be denied and refunded once an applicant has been accepted.</li>
          </ul>

          <h2 className="text-xl md:text-2xl font-semibold mb-2">General Terms</h2>
          <ul className="list-disc pl-8 md:pl-14 mb-4 space-y-1">
            <li>The program is open to registered members who provide accurate account information.</li>
            <li>Bounties must be described with specific, measurable, achievable, relevant, and time-bound criteria.</li>
            <li>Bounties and submissions must not contain offensive, illegal, harmful, or infringing content. This applies to every milestone's description, not only the bounty's main description — content is screened when a bounty is first submitted and again whenever a milestone that hasn't started is edited.</li>
            <li>Creating bounties with no intention of paying, submitting work you did not produce, spamming applications, or filing knowingly false reports are all breaches of these terms.</li>
            <li>RentPrompts may suspend or terminate accounts for breach of these terms, including abusive conduct, non-delivery, or fraud.</li>
            <li>Members may stop participating at any time by notifying RentPrompts; outstanding commitments should be completed or handed over.</li>
            <li>RentPrompts may update these terms, with notice to the community. Material changes to escrow or payment rules will not be applied retroactively to bounties already in progress.</li>
          </ul>

          <h2 className="text-xl md:text-2xl font-semibold mb-2">Additional Policies</h2>

          <h3 className="text-lg md:text-xl font-semibold mb-2 pl-2 md:pl-4">
            1. Communication
          </h3>
          <ul className="list-disc pl-8 md:pl-14 mb-4 space-y-1">
            <li>All bounty-related communication must go through the RentPrompts platform, for transparency and accountability.</li>
            <li>Members are expected to be professional and respectful. Harassment, abuse, and discriminatory behaviour are not tolerated.</li>
          </ul>

          <h3 className="text-lg md:text-xl font-semibold mb-2 pl-2 md:pl-4">
            2. Confidentiality
          </h3>
          <ul className="list-disc pl-8 md:pl-14 mb-4 space-y-1">
            <li>Members must respect the confidentiality of information shared during a bounty, including proprietary information, trade secrets, and personal data.</li>
            <li>Breach of confidentiality may result in removal from the program and forfeiture of unpaid rewards.</li>
          </ul>

          <h3 className="text-lg md:text-xl font-semibold mb-2 pl-2 md:pl-4">
            3. Intellectual Property
          </h3>
          <ul className="list-disc pl-8 md:pl-14 mb-4 space-y-1">
            <li>By participating, members agree that intellectual property created for a bounty transfers to the bounty creator, or to RentPrompts where applicable, on payment.</li>
            <li>Attribution is given where appropriate. Any licensing terms must be stated clearly in the bounty.</li>
          </ul>

          <h3 className="text-lg md:text-xl font-semibold mb-2 pl-2 md:pl-4">
            4. Liability
          </h3>
          <ul className="list-disc pl-8 md:pl-14 mb-4 space-y-1">
            <li>Beyond its role in holding and releasing escrowed Joules and mediating disputes, RentPrompts is not liable for loss or damage arising from participation in the program.</li>
            <li>Members participate at their own risk and are responsible for complying with their local laws and tax obligations.</li>
          </ul>

          <h3 className="text-lg md:text-xl font-semibold mb-2 pl-2 md:pl-4">
            5. Feedback and Reviews
          </h3>
          <ul className="list-disc pl-8 md:pl-14 mb-4 space-y-1">
            <li>Creators and hunters are encouraged to leave feedback after completion to help maintain quality across the program.</li>
          </ul>

          <h2 className="text-xl md:text-2xl font-semibold mb-2">Final Notes</h2>
          <ul className="list-disc pl-8 md:pl-14 mb-4 space-y-1">
            <li>Participation in the RentPrompts Bounty Program is a privilege, not a right.</li>
            <li>Following these terms keeps the program fair and productive for everyone.</li>
            <li>For questions, support, or dispute resolution, contact the RentPrompts support team through the platform.</li>
          </ul>

          <h2 className="text-xl md:text-2xl font-semibold mb-2">Contact Information</h2>
          <p className="pl-4 md:pl-8 mb-4">
            For questions or concerns regarding this Bounty Policy, please contact:
          </p>
          <ul className="list-disc pl-8 md:pl-14 mb-4 space-y-1">
            <li>RentPrompts</li>
            <li>Email: support@rentprompts.com</li>
            <li>Contact No: +918269807129</li>
            <li>Address: 221 W 9th St Wilmington, DE 19801</li>
          </ul>

          <p className="pl-4 mb-4">
            By following these guidelines, RentPrompts aims to foster an engaging and
            collaborative community while promoting the growth of AI, ML, Gen AI, and
            software development projects, so that everyone involved has a rewarding
            experience.
          </p>
        </div>
      </div>
    </>
  );
};
export default page;
