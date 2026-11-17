import type { Metadata } from "next";
import { Mail, Clock, CheckCircle } from "lucide-react";

export const metadata: Metadata = {
  title: "Delete Your RentPrompts Account",
  description:
    "How to request deletion of your RentPrompts account and associated data: the steps to follow and what to expect.",
  alternates: { canonical: "/delete-account" },
};

const DeleteAccountPage = () => {
  return (
    <>
      <div className="px-4 py-8 md:mt-10">
        <div className="max-w-3xl mx-auto py-6">
          <h1 className="text-4xl font-bold mb-6">Delete Account Request</h1>
          <p className="text-lg text-muted-foreground mb-8">
            If you wish to delete your RentPrompts account and associated data, please follow the steps below:
          </p>

          {/* Steps */}
          <div className="space-y-6 mb-10">
            <div className="flex items-start gap-4 p-4 bg-secondary/30 rounded-xl border border-border/50">
              <div className="w-10 h-10 rounded-full bg-primary/10 flex items-center justify-center shrink-0">
                <span className="text-primary font-bold">1</span>
              </div>
              <div>
                <h3 className="font-semibold text-lg mb-1">Send an email</h3>
                <p className="text-muted-foreground">
                  Send an email to{" "}
                  <a href="mailto:support@rentprompts.com" className="text-primary hover:underline font-medium">
                    support@rentprompts.com
                  </a>
                </p>
              </div>
            </div>

            <div className="flex items-start gap-4 p-4 bg-secondary/30 rounded-xl border border-border/50">
              <div className="w-10 h-10 rounded-full bg-primary/10 flex items-center justify-center shrink-0">
                <span className="text-primary font-bold">2</span>
              </div>
              <div>
                <h3 className="font-semibold text-lg mb-1">Use the subject line</h3>
                <p className="text-muted-foreground">
                  Use the subject line: <span className="font-medium text-foreground">&quot;Account Deletion Request&quot;</span>
                </p>
              </div>
            </div>

            <div className="flex items-start gap-4 p-4 bg-secondary/30 rounded-xl border border-border/50">
              <div className="w-10 h-10 rounded-full bg-primary/10 flex items-center justify-center shrink-0">
                <span className="text-primary font-bold">3</span>
              </div>
              <div>
                <h3 className="font-semibold text-lg mb-1">Include your account email</h3>
                <p className="text-muted-foreground">
                  Include the email address associated with your RentPrompts account in the body of your email.
                </p>
              </div>
            </div>
          </div>

          {/* Processing Info */}
          <div className="bg-amber-500/10 border border-amber-500/20 rounded-xl p-5 mb-8">
            <div className="flex items-start gap-3">
              <Clock className="w-5 h-5 text-amber-500 shrink-0 mt-0.5" />
              <p className="text-sm">
                Our support team will verify your request and permanently delete your account and associated data within <span className="font-semibold">7 working days</span>, as required by applicable laws.
              </p>
            </div>
          </div>

          {/* Contact */}
          <div className="bg-secondary/20 rounded-xl p-6 border border-border/50">
            <h2 className="text-xl font-semibold mb-3">Questions?</h2>
            <p className="text-muted-foreground mb-4">
              For any questions regarding account deletion, please contact us:
            </p>
            <a 
              href="mailto:support@rentprompts.com" 
              className="inline-flex items-center gap-2 text-primary hover:underline font-medium"
            >
              <Mail className="w-4 h-4" />
              support@rentprompts.com
            </a>
          </div>
        </div>
      </div>
    </>
  );
};

export default DeleteAccountPage;
