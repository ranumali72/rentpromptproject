import Loader from "@/components/Loader";

const page = () => {
  return (
    <>
      <Loader />
      <div className="py-8 px-4 md:mt-10">
        <div className="max-w-4xl mx-auto py-6">
          <h1 className="text-3xl font-bold mb-4">
            Refund Policy for Phonepe and Razor pay
          </h1>
          <h2 className="text-2xl font-semibold mb-2">Policy Overview:</h2>
          <p className="pl-4 mb-4">
            This Money Refund Policy outlines the terms and conditions under
            which refunds will be processed for users of our AI product. Our
            goal is to ensure transparency and clarity regarding our refund
            practices.
          </p>
          <h2 className="text-xl font-semibold mb-2">1. No Money Refunds:</h2>

          <ul className="list-disc pl-14 mb-4">
            <li>
              Under any circumstances, money will not be refunded. All sales are
              final.
            </li>
          </ul>

          <h2 className="text-xl font-semibold mb-2">2. Bounty Refunds:</h2>

          <ul className="list-disc pl-14 mb-4">
            <li>
              If the work associated with a bounty is not completed 100%, the
              coins used for the bounty will be refunded to the user’s account.
            </li>
            <li>If user request for refund, Money will be refunded within 5-7 working days.</li>
          </ul>

          <h2 className="text-xl font-semibold mb-2">
            3. Prompt Purchase Refunds:
          </h2>

          <ul className="list-disc pl-14 mb-4">
            <li>
              If a user purchases a prompt and it does not work as intended, the
              coins used for the purchase will be refunded to the user’s
              account.
            </li>
            <li>If user request for refund, Money will be refunded within 5-7 working days.</li>
          </ul>

          <h2 className="text-xl font-semibold mb-2">4. Refund Process:</h2>

          <ul className="list-disc pl-14 mb-4">
            <li>
              To request a refund of coins, users must contact our support team at support@rentprompts.com
              with details of the issue and the associated transaction.
            </li>
            <li>
              The support team will review the request and process the coin
              refunded within 5-7 working days. if it meets the criteria outlined in this policy.
            </li>
          </ul>

          <h2 className="text-xl font-semibold mb-2">
            5. Finality of Coin Refunds:{" "}
          </h2>

          <ul className="list-disc pl-14 mb-4">
            <li>Coins will be refunded to user&apos;s RentPrompts account within 5-7 working days.</li>
            <li>
              Once coins are refunded, the transaction is considered final and
              cannot be reversed.
            </li>
            <li>
              Users are encouraged to use the refunded coins for other
              transactions within the AI product platform.
            </li>
          </ul>

          <h2 className="text-xl font-semibold mb-2">
            6. Payment Stuck Due to Technical Glitch:
          </h2>

          <ul className="list-disc pl-14 mb-4">
            <li>
              If the payment is stuck due to a technical glitch and the money is
              credited to our bank account, If user will request for refund, we will provide refund within 5-7 working days.
            </li>
            <li>
              {" "}
              If the payment is stuck due to a technical glitch and the money is
              not credited to our bank account, users should contact our support
              team at support@rentprompts.com for assistance.
            </li>
          </ul>
          <h2 className="text-2xl font-semibold mb-2">Contact Information:</h2>
          <p className="pl-4 mb-6">
          For questions or concerns regarding this policy, or to request a refund of coins and money, please contact our support team at support@rentprompts.com
          </p>
          
          <ul className="list-disc pl-14 mb-4">
          <li>CREX RentPrompts Pvt. Ltd.</li>
            <li>Email : support@rentprompts.com</li>
            <li>Contact No : +9191231233767</li>
            <li>Address : VF-29, Treasure Town, IDA State, Indore, MP, India - 452012</li>
          </ul>
          <h2 className="text-2xl font-semibold mb-2">Effective Date:</h2>
          <p className="pl-4 mb-4">
          This policy is effective as of 16/08/2024.
          </p>
          <p className="font-bold">These are Digital assets and Products and will not be physically Delivered .
          Hence no Product refund Available.</p>
        </div>
      </div>
    </>
  );
};
export default page;
