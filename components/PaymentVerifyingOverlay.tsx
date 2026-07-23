"use client";


export default function PaymentVerifyingOverlay({
  message = "Verifying your payment...",
}: {
  message?: string;
}) {
  return (
    <div className="fixed inset-0 z-50 flex flex-col items-center justify-center gap-4 bg-black/70 backdrop-blur-sm px-4 text-center">
      <div className="h-10 w-10 sm:h-12 sm:w-12 rounded-full border-4 border-white/20 border-t-white animate-spin shrink-0" />
      <p className="text-white text-base sm:text-lg font-medium max-w-xs sm:max-w-sm">
        {message}
      </p>
      <p className="text-slate-300 text-xs sm:text-sm max-w-xs sm:max-w-sm">
        This only takes a moment. Please don&apos;t close this page.
      </p>
    </div>
  );
}
