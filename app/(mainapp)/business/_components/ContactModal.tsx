"use client";

import React, { useState } from "react";
import { toast } from "sonner";
import { track } from "@/lib/analytics";
import { Dialog, DialogContent, DialogTitle } from "@/components/ui/dialog";
import { ArrowRight } from "./ui";

export type ContactContext = {
  interest?: string;
  sourcePath?: string;
};

type FormState = {
  name: string;
  email: string;
  phone: string;
  company: string;
  message: string;
};

const EMPTY: FormState = { name: "", email: "", phone: "", company: "", message: "" };

const inputCls =
  "w-full rounded-xl border border-white/12 bg-white/[0.04] px-4 py-3 text-[15px] text-[#f5f1ea] placeholder:text-[#a99fc0] outline-none transition-colors focus:border-[#a78bfa]/70 focus:bg-white/[0.06]";
const labelCls = "mb-1.5 block text-[12.5px] font-medium text-[#cdc8e0]";

export default function ContactModal({
  open,
  onOpenChange,
  context,
}: {
  open: boolean;
  onOpenChange: (v: boolean) => void;
  context: ContactContext;
}) {
  const [form, setForm] = useState<FormState>(EMPTY);
  const [errors, setErrors] = useState<Partial<FormState>>({});
  const [loading, setLoading] = useState(false);
  const [done, setDone] = useState(false);

  const change = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    setForm((p) => ({ ...p, [name]: value }));
    setErrors((p) => ({ ...p, [name]: "" }));
  };

  const validate = () => {
    const next: Partial<FormState> = {};
    if (!form.name.trim()) next.name = "Your name is required.";
    if (!form.email.trim()) next.email = "Email is required.";
    else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email)) next.email = "Enter a valid email.";
    setErrors(next);
    return Object.keys(next).length === 0;
  };

  const submit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!validate()) return;

    const serverUrl = process.env.NEXT_PUBLIC_PAYLOAD_SERVER_URL;
    if (!serverUrl) {
      // Misconfiguration — fail loudly in logs instead of POSTing to "undefined/...".
      console.error("NEXT_PUBLIC_PAYLOAD_SERVER_URL is not set; cannot submit business lead.");
      toast.error("We can't submit your request right now. Please email business@rentprompts.com.");
      return;
    }

    setLoading(true);
    try {
      const res = await fetch(`${serverUrl}/api/businessLeads`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: form.name.trim(),
          email: form.email.trim(),
          phone: form.phone.trim() || undefined,
          company: form.company.trim() || undefined,
          message: form.message.trim() || undefined,
          interest: context.interest,
          sourcePath: context.sourcePath,
        }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        toast.error(data?.errors?.[0]?.message || "Something went wrong. Please try again.");
      } else {
        track('CONTACT_FORM_SUBMITTED', { source: 'business', has_organization: true });
        toast.success("Thanks — we'll be in touch shortly.");
        setForm(EMPTY);
        setDone(true);
      }
    } catch {
      toast.error("Network error. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  const handleOpenChange = (v: boolean) => {
    onOpenChange(v);
    // Reset the success screen only after the close animation finishes, so the
    // form doesn't visibly flash back while the dialog fades out.
    if (!v) {
      window.setTimeout(() => {
        setDone(false);
        setForm(EMPTY);
        setErrors({});
      }, 250);
    }
  };

  return (
    <Dialog open={open} onOpenChange={handleOpenChange}>
      <DialogContent className="max-w-[520px] overflow-hidden rounded-2xl border-white/10 bg-[#0c0518] p-0 text-[#f5f1ea] shadow-[0_50px_120px_-30px_rgba(0,0,0,0.9)]">
        {/* accent strip */}
        <div className="h-1 w-full bg-gradient-to-r from-[#a78bfa] to-[#f59e0b]" />

        <div className="p-7 sm:p-8">
          {!done ? (
            <>
              <DialogTitle asChild>
                <h2
                  className="text-[26px] font-normal leading-tight tracking-[-0.02em] text-[#f5f1ea]"
                  style={{ fontFamily: "Georgia, 'Times New Roman', serif" }}
                >
                  Book a strategy call
                </h2>
              </DialogTitle>
              <p className="mt-2 text-[14.5px] leading-snug text-[#9892b0]">
                Tell us a little about what you need.
                {context.interest ? (
                  <>
                    {" "}
                    We&apos;ll come prepared to talk about{" "}
                    <span className="text-[#a78bfa]">{context.interest}</span>.
                  </>
                ) : (
                  " We'll get back to you within 24 hours."
                )}
              </p>

              <form onSubmit={submit} className="mt-6 space-y-4" autoComplete="off">
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <div>
                    <label htmlFor="bl-name" className={labelCls}>
                      Name <span className="text-[#f59e0b]">*</span>
                    </label>
                    <input
                      id="bl-name"
                      name="name"
                      value={form.name}
                      onChange={change}
                      placeholder="Jane Doe"
                      className={inputCls}
                      autoComplete="off"
                    />
                    {errors.name && <p className="mt-1 text-[12px] text-[#f87171]">{errors.name}</p>}
                  </div>
                  <div>
                    <label htmlFor="bl-email" className={labelCls}>
                      Email <span className="text-[#f59e0b]">*</span>
                    </label>
                    <input
                      id="bl-email"
                      name="email"
                      type="email"
                      value={form.email}
                      onChange={change}
                      placeholder="jane@company.com"
                      className={inputCls}
                      autoComplete="off"
                    />
                    {errors.email && <p className="mt-1 text-[12px] text-[#f87171]">{errors.email}</p>}
                  </div>
                  <div>
                    <label htmlFor="bl-phone" className={labelCls}>
                      Phone
                    </label>
                    <input
                      id="bl-phone"
                      name="phone"
                      value={form.phone}
                      onChange={change}
                      placeholder="+1 (555) 019-9000"
                      className={inputCls}
                      autoComplete="off"
                    />
                  </div>
                  <div>
                    <label htmlFor="bl-company" className={labelCls}>
                      Company
                    </label>
                    <input
                      id="bl-company"
                      name="company"
                      value={form.company}
                      onChange={change}
                      placeholder="Acme Inc."
                      className={inputCls}
                      autoComplete="off"
                    />
                  </div>
                </div>

                <div>
                  <label htmlFor="bl-message" className={labelCls}>
                    What do you want to build or solve?
                  </label>
                  <textarea
                    id="bl-message"
                    name="message"
                    value={form.message}
                    onChange={change}
                    rows={4}
                    placeholder="A few lines on your use case, stack or timeline…"
                    className={`${inputCls} resize-none`}
                    autoComplete="off"
                  />
                </div>

                <button
                  type="submit"
                  disabled={loading}
                  className="group inline-flex w-full items-center justify-center gap-2.5 rounded-full bg-[#f5f1ea] px-6 py-3.5 text-[15px] font-semibold text-[#0a0414] transition-all hover:-translate-y-0.5 hover:bg-[#a78bfa] hover:text-[#f5f1ea] disabled:cursor-not-allowed disabled:opacity-60"
                >
                  {loading ? (
                    <>
                      <span className="h-4 w-4 animate-spin rounded-full border-2 border-current border-t-transparent" />
                      Sending…
                    </>
                  ) : (
                    <>
                      Send request <ArrowRight />
                    </>
                  )}
                </button>
                <p className="text-center text-[11.5px] text-[#a99fc0]">
                  No spam. Your details go straight to our team.
                </p>
              </form>
            </>
          ) : (
            <div className="py-6 text-center">
              <div className="mx-auto mb-5 flex h-16 w-16 items-center justify-center rounded-full bg-[#a78bfa]/15">
                <svg viewBox="0 0 24 24" width={30} height={30} fill="none" stroke="#a78bfa" strokeWidth={2}>
                  <path d="M20 6L9 17l-5-5" />
                </svg>
              </div>
              <DialogTitle asChild>
                <h2
                  className="text-[26px] font-normal tracking-[-0.02em] text-[#f5f1ea]"
                  style={{ fontFamily: "Georgia, 'Times New Roman', serif" }}
                >
                  Request received
                </h2>
              </DialogTitle>
              <p className="mx-auto mt-2 max-w-[360px] text-[14.5px] leading-snug text-[#9892b0]">
                Thanks for reaching out. Our team will get back to you within 24 hours.
              </p>
              <button
                onClick={() => handleOpenChange(false)}
                className="mt-7 inline-flex items-center justify-center rounded-full border border-white/20 px-6 py-3 text-[14px] font-medium text-[#f5f1ea] transition-colors hover:border-white/40"
              >
                Close
              </button>
            </div>
          )}
        </div>
      </DialogContent>
    </Dialog>
  );
}
