"use client";
export const dynamic = "force-dynamic";

import { Suspense, useEffect, useState } from "react";
import { useSearchParams, useRouter } from "next/navigation";
import TopHeader from "@/components/ui/topheader";
import { useUser } from "@/app/context/UserContext";
import { CheckCircle2, XCircle, Clock, FileText, AlertCircle, Lightbulb, Eye, Pencil, LayoutList, Sparkles } from "lucide-react";

const BACKEND = process.env.NEXT_PUBLIC_PAYLOAD_SERVER_URL;

function AiAppResultClient() {
  const searchParams = useSearchParams();
  const id = searchParams?.get("id");
  const router = useRouter();

  const [app, setApp] = useState<any>(null);
  const { user, isLoadingUser } = useUser();
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!id) { setLoading(false); return; }
    const fetchApp = async () => {
      try {
        const res = await fetch(`${BACKEND}/api/privateRapps/getForEdit/${id}`, { credentials: "include" });
        if (res.ok) {
          const data = await res.json();
          setApp(data?.data);
        }
      } catch (err) {
        console.error("Error fetching AI app result:", err);
      } finally {
        setLoading(false);
      }
    };
    fetchApp();
  }, [id]);

  if (loading || isLoadingUser) {
    return (
      <>
        <TopHeader user={user} title="Review" />
        <div className="flex flex-col items-center justify-center min-h-[calc(100vh-4rem)] py-6 px-4">
          <div className="w-full max-w-2xl space-y-5 bg-white/[0.02] border border-white/10 p-6 rounded-2xl">
            <div className="flex flex-col items-center gap-3">
              <div className="w-16 h-16 rounded-full bg-white/5 animate-pulse" />
              <div className="h-6 w-48 bg-white/5 rounded-lg animate-pulse" />
              <div className="h-4 w-64 bg-white/5 rounded-lg animate-pulse" />
            </div>
            <div className="h-28 w-full bg-white/5 rounded-xl animate-pulse" />
            <div className="h-16 w-full bg-white/5 rounded-xl animate-pulse" />
            <div className="flex gap-3">
              <div className="h-11 flex-1 bg-white/5 rounded-xl animate-pulse" />
              <div className="h-11 flex-1 bg-white/5 rounded-xl animate-pulse" />
            </div>
          </div>
        </div>
      </>
    );
  }

  if (!user) {
    return (
      <>
        <TopHeader user={null} title="Review" />
        <div className="flex-1" />
      </>
    );
  }

  if (!app) return <p className="text-center py-10 text-white/50">App not found.</p>;

  const isPublic = app.rappCreateType === "public" || app.source === "public";
  const canView  = isPublic && app.status === "approved" && app.slug;
  const editHref = `/dashboard/create/ai-app?Id=${app.id}&type=${isPublic ? "public" : "private"}`;
  const isDraft  = isPublic && app.status === "pending" && !app.needsApproval;

  const reason = app.adminReview?.split("\nSuggestion:")[0] || app.adminReview || "";
  const suggestion = app.adminSuggestion || (app.adminReview?.includes("\nSuggestion:") ? app.adminReview.split("\nSuggestion:")[1] : null);

  return (
    <>
      <TopHeader user={user} title="Review" />
      <div className="flex flex-col items-center justify-center min-h-[calc(100vh-4rem)] py-6 px-4">

        {/* ── PRIVATE APP — always ready, no marketplace review needed ── */}
        {!isPublic && (
          <div className="w-full max-w-2xl">
            <div className="bg-white/[0.02] border border-white/10 rounded-2xl p-6 md:p-8 shadow-xl">
              <div className="flex flex-col items-center text-center mb-6">
                <div className="w-18 h-18 rounded-full bg-indigo-500/10 flex items-center justify-center mb-4 p-4">
                  <Sparkles className="w-10 h-10 text-indigo-400" strokeWidth={1.5} />
                </div>
                <h2 className="text-2xl font-bold text-white mb-1">App Saved!</h2>
                <p className="text-white/50 text-sm">
                  <span className="text-white/80 font-semibold">{app.name}</span> is saved and ready to use
                </p>
              </div>

              <div className="mb-6 rounded-xl bg-indigo-500/5 border border-indigo-500/15 p-4 text-center overflow-hidden">
                <p className="text-white/60 text-sm leading-relaxed whitespace-normal break-words">
                  Private apps are only accessible to you and don&apos;t require marketplace review — you can run it right away.
                </p>
              </div>

              <div className="flex flex-col sm:flex-row gap-3">
                <button
                  onClick={() => router.push("/dashboard/ai-app")}
                  className="flex-1 flex items-center justify-center gap-2 bg-indigo-600 hover:bg-indigo-500 text-white font-semibold py-3 px-5 rounded-xl transition-all duration-200"
                >
                  <LayoutList size={16} />
                  My Apps
                </button>
                <button
                  onClick={() => router.push(editHref)}
                  className="flex-1 flex items-center justify-center gap-2 bg-white/5 hover:bg-white/10 border border-white/10 text-white/70 hover:text-white font-semibold py-3 px-5 rounded-xl transition-all duration-200"
                >
                  <Pencil size={15} />
                  Edit App
                </button>
              </div>
            </div>
          </div>
        )}

        {/* ── APPROVED ─────────────────────────────────────── */}
        {isPublic && app.status === "approved" && (
          <div className="w-full max-w-2xl">
            <div className="bg-white/[0.02] border border-white/10 rounded-2xl p-6 md:p-8 shadow-xl">
              <div className="flex flex-col items-center text-center mb-6">
                <div className="w-18 h-18 rounded-full bg-emerald-500/10 flex items-center justify-center mb-4 p-4">
                  <CheckCircle2 className="w-10 h-10 text-emerald-400" strokeWidth={1.5} />
                </div>
                <h2 className="text-2xl font-bold text-white mb-1">App Approved!</h2>
                <p className="text-white/50 text-sm">
                  <span className="text-white/80 font-semibold">{app.name}</span> is now live on the marketplace
                </p>
              </div>

              <div className="flex flex-col sm:flex-row gap-3">
                <button
                  onClick={() => canView && router.push(`/ai-apps/${app.slug}`)}
                  disabled={!canView}
                  className="flex-1 flex items-center justify-center gap-2 bg-emerald-600 hover:bg-emerald-500 disabled:opacity-40 disabled:cursor-not-allowed text-white font-semibold py-3 px-5 rounded-xl transition-all duration-200"
                >
                  <Eye size={16} />
                  View App
                </button>
                <button
                  onClick={() => router.push("/dashboard/ai-app")}
                  className="flex-1 flex items-center justify-center gap-2 bg-white/5 hover:bg-white/10 border border-white/10 text-white/70 hover:text-white font-semibold py-3 px-5 rounded-xl transition-all duration-200"
                >
                  <LayoutList size={16} />
                  My Apps
                </button>
              </div>
            </div>
          </div>
        )}

        {/* ── DENIED ───────────────────────────────────────── */}
        {isPublic && app.status === "denied" && (
          <div className="w-full max-w-2xl">
            <div className="bg-white/[0.02] border border-white/10 rounded-2xl p-3 md:p-6 shadow-xl overflow-hidden">
              <div className="flex flex-col items-center text-center mb-6">
                <div className="w-18 h-18 rounded-full bg-red-500/10 flex items-center justify-center mb-4 p-4">
                  <XCircle className="w-10 h-10 text-red-400" strokeWidth={1.5} />
                </div>
                <h2 className="text-2xl font-bold text-white mb-1">App Denied</h2>
                <p className="text-white/50 text-sm">
                  <span className="text-white/80 font-semibold">{app.name}</span> did not pass our review
                </p>
              </div>

              {reason || suggestion ? (
                <div className="space-y-3 mb-6">
                  {reason && (
                    <div className="rounded-xl bg-red-500/5 border border-red-500/15 p-4 overflow-hidden">
                      <div className="flex items-start gap-3">
                        <AlertCircle className="w-4 h-4 text-red-400 mt-0.5 shrink-0" />
                        <div className="w-full overflow-hidden">
                          <p className="text-[11px] font-bold text-red-400 uppercase tracking-widest mb-1.5">Reason</p>
                          <p className="text-white/70 text-sm leading-relaxed whitespace-normal">{reason}</p>
                        </div>
                      </div>
                    </div>
                  )}

                  {suggestion && (
                    <div className="rounded-xl bg-emerald-500/5 border border-emerald-500/15 p-4 overflow-hidden">
                      <div className="flex items-start gap-3">
                        <Lightbulb className="w-4 h-4 text-emerald-400 mt-0.5 shrink-0" />
                        <div className="w-full overflow-hidden">
                          <p className="text-[11px] font-bold text-emerald-400 uppercase tracking-widest mb-1.5">Suggestion</p>
                          <p className="text-white/70 text-sm leading-relaxed whitespace-normal">{suggestion}</p>
                        </div>
                      </div>
                    </div>
                  )}
                </div>
              ) : (
                <div className="mb-6 rounded-xl bg-white/5 border border-white/10 p-4 text-center">
                  <p className="text-white/40 text-sm">No review notes provided.</p>
                </div>
              )}

              <div className="flex flex-col sm:flex-row gap-3">
                <button
                  onClick={() => router.push(editHref)}
                  className="flex-1 flex items-center justify-center gap-2 bg-indigo-600 hover:bg-indigo-500 text-white font-semibold py-3 px-5 rounded-xl transition-all duration-200"
                >
                  <Pencil size={15} />
                  Edit & Resubmit
                </button>
                <button
                  onClick={() => router.push("/dashboard/ai-app")}
                  className="flex-1 flex items-center justify-center gap-2 bg-white/5 hover:bg-white/10 border border-white/10 text-white/70 hover:text-white font-semibold py-3 px-5 rounded-xl transition-all duration-200"
                >
                  <LayoutList size={16} />
                  My Apps
                </button>
              </div>
            </div>
          </div>
        )}

        {/* ── PENDING (under review) ───────────────────────── */}
        {isPublic && app.status === "pending" && !isDraft && (
          <div className="w-full max-w-2xl">
            <div className="bg-white/[0.02] border border-white/10 rounded-2xl p-6 md:p-8 shadow-xl">
              <div className="flex flex-col items-center text-center mb-6">
                <div className="w-18 h-18 rounded-full bg-amber-500/10 flex items-center justify-center mb-4 p-4">
                  <Clock className="w-10 h-10 text-amber-400" strokeWidth={1.5} />
                </div>
                <h2 className="text-2xl font-bold text-white mb-1">Under Review</h2>
                <p className="text-white/50 text-sm">
                  <span className="text-white/80 font-semibold">{app.name}</span> is being reviewed by our approval bot
                </p>
              </div>

              <div className="mb-6 rounded-xl bg-amber-500/5 border border-amber-500/15 p-4 text-center">
                <p className="text-white/60 text-sm leading-relaxed">
                  Our moderation bot will review your app shortly. You&apos;ll be able to see the result here once it&apos;s done.
                </p>
              </div>

              <div className="flex flex-col sm:flex-row gap-3">
                <button
                  onClick={() => router.push(editHref)}
                  className="flex-1 flex items-center justify-center gap-2 bg-white/5 hover:bg-white/10 border border-white/10 text-white/70 hover:text-white font-semibold py-3 px-5 rounded-xl transition-all duration-200"
                >
                  <Pencil size={15} />
                  Edit App
                </button>
                <button
                  onClick={() => router.push("/dashboard/ai-app")}
                  className="flex-1 flex items-center justify-center gap-2 bg-indigo-600 hover:bg-indigo-500 text-white font-semibold py-3 px-5 rounded-xl transition-all duration-200"
                >
                  <LayoutList size={16} />
                  My Apps
                </button>
              </div>
            </div>
          </div>
        )}

        {/* ── DRAFT ────────────────────────────────────────── */}
        {isDraft && (
          <div className="w-full max-w-2xl">
            <div className="bg-white/[0.02] border border-white/10 rounded-2xl p-6 md:p-8 shadow-xl">
              <div className="flex flex-col items-center text-center mb-6">
                <div className="w-18 h-18 rounded-full bg-white/5 flex items-center justify-center mb-4 p-4">
                  <FileText className="w-10 h-10 text-white/50" strokeWidth={1.5} />
                </div>
                <h2 className="text-2xl font-bold text-white mb-1">Draft Saved</h2>
                <p className="text-white/50 text-sm">
                  <span className="text-white/80 font-semibold">{app.name}</span> is saved and not yet submitted
                </p>
              </div>

              <div className="mb-6 rounded-xl bg-white/5 border border-white/10 p-4 text-center">
                <p className="text-white/50 text-sm leading-relaxed">
                  Your draft is ready. Edit it anytime and hit <span className="text-white/80 font-medium">Publish</span> when you&apos;re ready to submit it for review.
                </p>
              </div>

              <div className="flex flex-col sm:flex-row gap-3">
                <button
                  onClick={() => router.push(editHref)}
                  className="flex-1 flex items-center justify-center gap-2 bg-indigo-600 hover:bg-indigo-500 text-white font-semibold py-3 px-5 rounded-xl transition-all duration-200"
                >
                  <Pencil size={15} />
                  Edit Draft
                </button>
                <button
                  onClick={() => router.push("/dashboard/ai-app")}
                  className="flex-1 flex items-center justify-center gap-2 bg-white/5 hover:bg-white/10 border border-white/10 text-white/70 hover:text-white font-semibold py-3 px-5 rounded-xl transition-all duration-200"
                >
                  <LayoutList size={16} />
                  My Apps
                </button>
              </div>
            </div>
          </div>
        )}

      </div>
    </>
  );
}

export default function AiAppResultPage() {
  return (
    <Suspense fallback={<div className="p-10 text-center text-white/40">Loading...</div>}>
      <AiAppResultClient />
    </Suspense>
  );
}
