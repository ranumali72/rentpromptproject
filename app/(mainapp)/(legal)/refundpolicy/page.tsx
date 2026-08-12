import Loader from "@/components/Loader";
import { getPageMetadata } from "@/app/utils/getPageMetadata";

export async function generateMetadata() {
  return await getPageMetadata(
    "refundpolicy",
    "Refund Policy | RentPrompts",
    "Understand RentPrompts' refund policy for AI apps, prompts, courses and digital assets purchased on the platform.",
    "/refundpolicy"
  );
}

const page = () => {
  return (
    <>
      <Loader />
      <div className="py-8 px-4 md:mt-10 text-left">
        <div className="max-w-4xl mx-auto py-6">
          <h1 className="text-3xl font-bold mb-4 text-left">
            Refund Policy for Credits
          </h1>
          <h2 className="text-2xl font-semibold mb-2 text-card-foreground text-left">Policy Overview:</h2>
          <p className="pl-4 mb-4 text-left">
            This Money Refund Policy outlines the terms and conditions under
            which refunds will be processed for users of our AI services. Our
            goal is to ensure transparency and clarity regarding our refund
            practices.
          </p>
          <h2 className="text-xl font-semibold mb-2 text-card-foreground text-left">1. No Money Refunds:</h2>

          <ul className="list-disc pl-14 mb-4 text-left">
            <li className="text-left">
              Under any circumstances, money will not be credited. All sales are
              final. 
            </li>
            <li className="text-left">
              Users can request Payout for their withdrawal-eligible credits. Credits obtained through a
              discount, coupon, or promotional offer are not eligible for Payout — see our{" "}
              <a href="/payoutpolicy" className="underline text-primary">Payout &amp; Withdrawal Policy</a>{" "}
              for full details.
            </li>
            <li className="text-left">
               Payout feature is available under user profile section. 
            </li>
          </ul>

          <h2 className="text-xl font-semibold mb-2 text-card-foreground text-left">2. Bounty Refunds:</h2>

          <ul className="list-disc pl-14 mb-4 text-left">
            <li className="text-left">
              If the work associated with a bounty is not completed 100%, the
              credits used for the bounty will be refunded to the user&apos;s RentPrompts account.
            </li>
            <li className="text-left">If user requests for payout, money will be credited to user&apos;s bank account within 5-7 working days.</li>
            <li className="text-left">
               Payout feature is available under user profile section. 
            </li>
          </ul>

          <h2 className="text-xl font-semibold mb-2 text-card-foreground text-left">
            3. Prompt Purchase Refunds:
          </h2>

          <ul className="list-disc pl-14 mb-4 text-left">
            <li className="text-left">
              If a user purchases a prompt and it does not work as intended, the
              credits used for the purchase will be refunded to the user&apos;s RentPrompts
              account within 24 hours.
            </li>
            <li className="text-left">If user requests for payout, money will be credited to user&apos;s bank account within 5-7 working days.</li>
            <li className="text-left">
               Payout feature is available under user profile section. 
            </li>
          </ul>

          <h2 className="text-xl font-semibold mb-2 text-card-foreground text-left">4. Refund Process:</h2>

          <ul className="list-disc pl-14 mb-4 text-left">
            <li className="text-left">
              To request a refund of credits, users must contact our support team at support@rentprompts.com
              with details of the issue and the associated transaction.
            </li>
            <li className="text-left">
              The support team will review the request and process the credits refund to user&apos;s RentPrompts
              account within 24 hours
              , if it meets the criteria outlined in this policy.
            </li>
            <li className="text-left">If user requests for payout, money will be credited to user&apos;s bank account within 5-7 working days.</li>
            <li className="text-left">
               Payout feature is available under user profile section. 
            </li>
          </ul>

          <h2 className="text-xl font-semibold mb-2 text-card-foreground text-left">
            5. Finality of Credits Refunds:{" "}
          </h2>

          <ul className="list-disc pl-14 mb-4 text-left">
            <li className="text-left">Credits will be refunded to user&apos;s RentPrompts account within 24 hours.</li>
            <li className="text-left">
              Once credits are refunded, the transaction is considered final and
              cannot be reversed.
            </li>
            <li className="text-left">
              Users are encouraged to use the credits for other
              transactions within the AI services platform.
            </li>
            <li className="text-left">If user requests for payout, money will be credited to user&apos;s bank account within 5-7 working days.</li>
            <li className="text-left">
               Payout feature is available under user profile section. 
            </li>
          </ul>

          <h2 className="text-xl font-semibold mb-2 text-card-foreground text-left">
            6. Payment Stuck Due to Technical Glitch:
          </h2>

          <ul className="list-disc pl-14 mb-4 text-left">
            <li className="text-left">
              If the payment is stuck due to a technical glitch and the money is
              credited to our bank account, credits will be refunded to user&apos;s RentPrompts
              account within 24 hours. 
            </li>
            <li className="text-left">If user requests for payout, money will be credited to user&apos;s bank account within 5-7 working days.</li>
            <li className="text-left">
               Payout feature is available under user profile section. 
            </li>
            <li className="text-left">
              {" "}
              If the payment is stuck due to a technical glitch and the money is
              not credited to our bank account, users should contact our support
              team at support@rentprompts.com for assistance.
            </li>
          </ul>

          <h2 className="text-xl font-semibold mb-2 text-card-foreground text-left">
            7. Payout Request:
          </h2>

          <ul className="list-disc pl-14 mb-4 text-left">
            <li className="text-left">
            User can request for payout with minimum 500 credits.
            </li>
            <li className="text-left">
            Payout request will be processed in 5 to 7 working days and money will be credited to users bank account.
            </li>
          </ul>

          <h2 className="text-2xl font-semibold mb-2 text-card-foreground text-left">Contact Information:</h2>
          <p className="pl-4 mb-6 text-left">
          For questions or concerns regarding this policy, or to requests a refund of credits and money, please contact our support team at support@rentprompts.com
          </p>
          
          <ul className="list-disc pl-14 mb-4 text-left">
          <li className="text-left">Rentprompts</li>
            <li className="text-left">Email : support@rentprompts.com</li>
            <li className="text-left">Contact No : +918269807129</li>
            <li className="text-left">Address : 221 W 9th St Wilmington ,DE 19801</li>
          </ul>
          <h2 className="text-2xl font-semibold mb-2 text-card-foreground text-left">Effective Date:</h2>
          <p className="pl-4 mb-4 text-left">
          This policy is effective as of 16/08/2024.
          </p>
          <p className="font-bold text-left">These are Digital assets and Products and will not be physically Delivered .
          Hence no Product refund Available.</p>
        </div>
      </div>
    </>
  );
};
export default page;