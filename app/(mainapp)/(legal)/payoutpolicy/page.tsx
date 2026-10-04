import { getPageMetadata } from "@/app/utils/getPageMetadata";

export async function generateMetadata() {
  return await getPageMetadata(
    "payoutpolicy",
    "Payout & Withdrawal Policy | RentPrompts",
    "Understand which Joules are eligible for cash payout on RentPrompts, how discount Joules are treated, and how fraud or abuse of the payout system is handled.",
    "/payoutpolicy"
  );
}

const page = () => {
  return (
    <>
      <div className="py-8 px-4 md:mt-10 text-left">
        <div className="max-w-4xl mx-auto py-6">
          <h1 className="text-3xl font-bold mb-4 text-left">
            Payout &amp; Withdrawal Policy
          </h1>
          <h2 className="text-2xl font-semibold mb-2 text-card-foreground text-left">Policy Overview:</h2>
          <p className="pl-4 mb-4 text-left">
            Joules are RentPrompts&apos; platform currency. This Payout &amp; Withdrawal Policy explains which
            Joules can be converted to cash through our Payout feature, which cannot, and what happens if we
            detect fraud, spam, or abuse of the payout system. It should be read alongside our{" "}
            <a href="/refundpolicy" className="underline text-primary">Refund Policy</a> and{" "}
            <a href="/termsandconditions" className="underline text-primary">Terms and Conditions</a>.
          </p>

          <h2 className="text-xl font-semibold mb-2 text-card-foreground text-left">1. Joules Eligible for Payout:</h2>
          <ul className="list-disc pl-14 mb-4 text-left">
            <li className="text-left">
              Joules you purchased at the price you paid, and Joules you earned from other users&apos; real
              activity — bounty rewards, sales of your prompts, products and apps, and referral rewards
              earned when someone you referred makes a purchase — are eligible for Payout.
            </li>
            <li className="text-left">
              A minimum balance of 500 Joules is required to submit a Payout request (1,000 Joules for
              international payouts).
            </li>
            <li className="text-left">
              Payout requests are reviewed by our team and, once approved, funds are transferred to your
              provided bank account, UPI ID, or international payment details within 5-7 working days.
            </li>
            <li className="text-left">
              The Payout feature is available under your account&apos;s profile section.
            </li>
          </ul>

          <h2 className="text-xl font-semibold mb-2 text-card-foreground text-left">2. Discount, Bonus &amp; Promotional Joules Are Not Withdrawable:</h2>
          <ul className="list-disc pl-14 mb-4 text-left">
            <li className="text-left">
              When you purchase Joules at a discount, through a coupon, or as part of a promotional offer,
              the discount portion of that purchase is provided solely to increase your spending power on
              the Platform. It holds no cash or withdrawal value.
            </li>
            <li className="text-left">
              This applies regardless of how those Joules are subsequently used on the Platform — including
              funding a bounty, purchasing a listing, buying a prompt or product, or any other platform
              activity. The restriction follows the discount value; it does not disappear because the
              Joules changed hands or were spent and re-earned elsewhere on the Platform.
            </li>
            <li className="text-left">
              Joules we give you for free are promotional: bonus Joules that come with a Joule package,
              signup and verification bonuses, referral bonuses granted at signup, and rewards for games,
              battles, remixes, prompt reveals and listings. Credits added by our team are promotional unless
              we tell you otherwise in writing.
            </li>
            <li className="text-left">
              When you spend Joules, promotional Joules are used first, so the Joules you have left are as
              withdrawable as possible. If you pay another user with promotional Joules, what they receive
              is promotional too.
            </li>
            <li className="text-left">
              Only the amount you actually paid (excluding any discount or bonus), plus Joules you earn
              from other users&apos; real activity as described in section 1, are eligible for Payout.
            </li>
            <li className="text-left">
              Promotional Joules remain fully usable for generating content, purchasing listings, playing
              games, and other platform activity — they cannot be converted to cash, and they cannot be used
              to fund a bounty.
            </li>
          </ul>

          <h2 className="text-xl font-semibold mb-2 text-card-foreground text-left">3. Fraud, Spam &amp; Abuse Prevention:</h2>
          <ul className="list-disc pl-14 mb-4 text-left">
            <li className="text-left">
              RentPrompts reserves the right to withhold, delay, deny, or reverse any Payout, and to
              recover funds already disbursed, where we reasonably suspect the payout system is being used
              to extract value rather than for genuine platform activity. This includes, without
              limitation: spamming payout requests, self-dealing between accounts you control, coordinating
              with another user to launder discount or promotional Joules into cash, or any other pattern
              of abuse.
            </li>
            <li className="text-left">
              We reserve the right to temporarily or permanently block an account from submitting or
              receiving Payouts while we investigate suspected spam, fraud, or abuse, with or without prior
              notice.
            </li>
            <li className="text-left">
              If a purchase used to fund a Payout is later reversed, disputed, or found to be fraudulent
              (for example, a chargeback), we reserve the right to deduct the equivalent value from your
              balance or future Payouts, and to recover it by other lawful means if necessary.
            </li>
            <li className="text-left">
              Accounts found to be abusing the payout system may be suspended or terminated in accordance
              with our <a href="/termsandconditions" className="underline text-primary">Terms and Conditions</a>.
            </li>
          </ul>

          <h2 className="text-xl font-semibold mb-2 text-card-foreground text-left">4. Account Verification:</h2>
          <ul className="list-disc pl-14 mb-4 text-left">
            <li className="text-left">
              We may request identity or bank/UPI account verification before processing a Payout,
              particularly for large or unusual withdrawal requests.
            </li>
            <li className="text-left">
              Incorrect or unverifiable payout details provided by you may result in delays or failure of
              the transfer; RentPrompts is not responsible for funds sent to incorrect details you supplied.
            </li>
          </ul>

          <h2 className="text-xl font-semibold mb-2 text-card-foreground text-left">5. Changes to This Policy:</h2>
          <p className="pl-4 mb-4 text-left">
            We may update this Payout &amp; Withdrawal Policy from time to time to reflect changes to our
            products, promotions, or legal requirements. Continued use of the Payout feature after an update
            constitutes acceptance of the revised policy.
          </p>

          <h2 className="text-2xl font-semibold mb-2 text-card-foreground text-left">Contact Information:</h2>
          <p className="pl-4 mb-6 text-left">
            For questions about this policy, or about a specific Payout request, please contact our support
            team at support@rentprompts.com
          </p>

          <ul className="list-disc pl-14 mb-4 text-left">
            <li className="text-left">Rentprompts</li>
            <li className="text-left">Email : support@rentprompts.com</li>
            <li className="text-left">Contact No : +918269807129</li>
            <li className="text-left">Address : 221 W 9th St Wilmington ,DE 19801</li>
          </ul>
          <h2 className="text-2xl font-semibold mb-2 text-card-foreground text-left">Effective Date:</h2>
          <p className="pl-4 mb-4 text-left">
            This policy is effective as of 11/08/2026.
          </p>
        </div>
      </div>
    </>
  );
};
export default page;
