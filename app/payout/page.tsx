import PayoutForm from "@/components/PayoutForm";

export default function UserBankForm() {

  return (
    <div className="p-4 md:p-6 w-11/12 md:w-7/12 mx-auto bg-gradient-to-br from-indigo-600 to-indigo-700 border dark:border-b-white/50 border-b-white/20 sm:border-t-white/20  shadow-slate-500/10 dark:shadow-white/20 rounded-lg border-white/20 border-l-white/20 border-r-white/20 sm:shadow-sm lg:rounded-xl lg:shadow-none shadow-md mt-16 md:mt-28">
      <h1 className="text-3xl font-bold tracking-tight sm:text-3xl text-center">
        Payout Request
      </h1>
      <PayoutForm />
    </div>
  );
}
