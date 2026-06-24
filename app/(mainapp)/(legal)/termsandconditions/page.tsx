import Loader from "@/components/Loader";
import { getPageMetadata } from "@/app/utils/getPageMetadata";

export async function generateMetadata() {
  return await getPageMetadata(
    "termsandconditions",
    "Terms & Conditions | RentPrompts",
    "Review the terms and conditions governing the use of RentPrompts — the generative AI marketplace for apps, prompts and digital assets.",
    "/termsandconditions"
  );
}

const page = () => {
  return (
    <>
      <Loader />
      <div className="min-h-screen flex items-center justify-center bg-background py-8 px-2">
        <div className="bg-card border border-border rounded-2xl shadow-lg max-w-3xl w-full mx-auto p-6 md:p-10">
          {/* Header with decorative elements */}
          <div className="relative mb-8">
            <div className="absolute top-0 left-0 w-32 h-1.5 rounded-full overflow-hidden">
              <div className="absolute inset-0 bg-gradient-to-r from-purple-500 via-indigo-500 to-blue-500 rounded-full"></div>
              <div className="absolute inset-0 bg-gradient-to-r from-white/30 to-transparent w-full h-full"></div>
            </div>
            
            <h1 className="text-3xl md:text-4xl text-white font-bold mb-6 pb-4 relative pt-7">
              Terms and Conditions of Use
              <div className="absolute bottom-0 left-0 w-full h-0.5 bg-gradient-to-r from-purple-900/50 via-indigo-700/50 to-transparent rounded-full"></div>
            </h1>
          </div>
          
          <div className="space-y-8 text-muted-foreground text-left">
            <div className="bg-muted/10 rounded-xl p-5 border border-muted/30">
              <p className="leading-relaxed">
                Welcome to Rentprompts Website, operated by Rentprompts. By accessing or using our website, you agree to comply with and be bound by the following terms and conditions of use, which together with our privacy policy govern Rentprompts 
 Website&apos;s relationship with you in relation to this website. If you disagree with any part of these terms and conditions, please do not use our website.
              </p>
            </div>

            {/* Section 1 */}
            <div className="bg-muted/5 border border-muted/20 rounded-xl p-5 shadow-[0_0_15px_rgba(79,70,229,0.05)]">
              <div className="flex items-start gap-3 mb-4">
                <div className="bg-primary/10 text-card-foreground rounded-full w-8 h-8 flex items-center justify-center flex-shrink-0 mt-1">
                  1
                </div>
                <h2 className="text-2xl md:text-3xl font-semibold text-card-foreground">
                  The Use of this Website is Subject to the Following Terms:
                </h2>
              </div>
              <ul className="list-disc pl-8 space-y-3 text-left">
                <li className="bg-muted/5 p-3 rounded-lg border border-muted/10">The content of the pages of this website is for your general information and use only. It is subject to change without notice.</li>
                <li className="bg-muted/5 p-3 rounded-lg border border-muted/10">Neither we nor any third parties provide any warranty or guarantee as to the accuracy, timeliness, performance, completeness or suitability of the information and materials found or offered on this website for any particular purpose.</li>
                <li className="bg-muted/5 p-3 rounded-lg border border-muted/10">Your use of any information or materials on this website is entirely at your own risk, for which we shall not be liable.</li>
              </ul>
            </div>

            {/* Section 2 */}
            <div className="bg-muted/5 border border-muted/20 rounded-xl p-5 shadow-[0_0_15px_rgba(79,70,229,0.05)]">
              <div className="flex items-start gap-3 mb-4">
                <div className="bg-primary/10 text-card-foreground rounded-full w-8 h-8 flex items-center justify-center flex-shrink-0 mt-1">
                  2
                </div>
                <h2 className="text-2xl md:text-3xl font-semibold text-card-foreground">
                  Intellectual Property Rights:
                </h2>
              </div>
              <ul className="list-disc pl-8 space-y-3 text-left">
                <li className="bg-muted/5 p-3 rounded-lg border border-muted/10">This website contains material which is owned by or licensed to us. This material includes, but is not limited to, the design, layout, look, appearance and graphics.</li>
                <li className="bg-muted/5 p-3 rounded-lg border border-muted/10">All trademarks reproduced in this website which are not the property of, or licensed to, the operator are acknowledged on the website.</li>
              </ul>
            </div>

            {/* Section 3 */}
            <div className="bg-muted/5 border border-muted/20 rounded-xl p-5 shadow-[0_0_15px_rgba(79,70,229,0.05)]">
              <div className="flex items-start gap-3 mb-4">
                <div className="bg-primary/10 text-card-foreground rounded-full w-8 h-8 flex items-center justify-center flex-shrink-0 mt-1">
                  3
                </div>
                <h2 className="text-2xl md:text-3xl font-semibold text-card-foreground">
                  Unauthorized Use:
                </h2>
              </div>
              <ul className="list-disc pl-8 space-y-3 text-left">
                <li className="bg-muted/5 p-3 rounded-lg border border-muted/10">Unauthorised use of this website may give rise to a claim for damages and/or be a criminal offence.</li>
                <li className="bg-muted/5 p-3 rounded-lg border border-muted/10">From time to time, this website may also include links to other websites. These links are provided for your convenience to provide further information. They do not signify that we endorse the website(s). We have no responsibility for the content of the linked website(s).</li>
              </ul>
            </div>

            {/* Section 4 */}
            <div className="bg-muted/5 border border-muted/20 rounded-xl p-5 shadow-[0_0_15px_rgba(79,70,229,0.05)]">
              <div className="flex items-start gap-3 mb-4">
                <div className="bg-primary/10 text-card-foreground rounded-full w-8 h-8 flex items-center justify-center flex-shrink-0 mt-1">
                  4
                </div>
                <h2 className="text-2xl md:text-3xl font-semibold text-card-foreground">
                  Privacy Policy:
                </h2>
              </div>
              <p className="leading-relaxed bg-muted/5 p-4 rounded-lg border border-muted/10 text-left">
                Your use of this website is subject to our Privacy Policy. By using this website, you consent to the processing described therein and warrant that all data provided by you is accurate.
              </p>
            </div>

            {/* Section 5 */}
            <div className="bg-muted/5 border border-muted/20 rounded-xl p-5 shadow-[0_0_15px_rgba(79,70,229,0.05)]">
              <div className="flex items-start gap-3 mb-4">
                <div className="bg-primary/10 text-card-foreground rounded-full w-8 h-8 flex items-center justify-center flex-shrink-0 mt-1">
                  5
                </div>
                <h2 className="text-2xl md:text-3xl font-semibold text-card-foreground">
                  Governing Law:
                </h2>
              </div>
              <p className="leading-relaxed bg-muted/5 p-4 rounded-lg border border-muted/10 text-left">
                Your use of this website and any dispute arising out of such use of the website is subject to the laws of India.
              </p>
            </div>

            {/* Section 6 */}
            <div className="bg-muted/5 border border-muted/20 rounded-xl p-5 shadow-[0_0_15px_rgba(79,70,229,0.05)]">
              <div className="flex items-start gap-3 mb-4">
                <div className="bg-primary/10 text-card-foreground rounded-full w-8 h-8 flex items-center justify-center flex-shrink-0 mt-1">
                  6
                </div>
                <h2 className="text-2xl md:text-3xl font-semibold text-card-foreground">
                  Changes to Terms:
                </h2>
              </div>
              <p className="leading-relaxed bg-muted/5 p-4 rounded-lg border border-muted/10 text-left">
                We reserve the right to amend these terms and conditions at any time. All amendments will be posted online. Continued use of this website following such changes shall constitute your acceptance of the revised terms and conditions.
              </p>
            </div>

            {/* Section 7 */}
            <div className="bg-muted/5 border border-muted/20 rounded-xl p-5 shadow-[0_0_15px_rgba(79,70,229,0.05)]">
              <div className="flex items-start gap-3 mb-4">
                <div className="bg-primary/10 text-card-foreground rounded-full w-8 h-8 flex items-center justify-center flex-shrink-0 mt-1">
                  7
                </div>
                <h2 className="text-2xl md:text-3xl font-semibold text-card-foreground">
                  Contact Information:
                </h2>
              </div>
              <ul className="list-disc pl-8 space-y-3 text-left">
                <li className="bg-muted/5 p-3 rounded-lg border border-muted/10">
                  For any queries contact:{" "}
                  <a
                    href="mailto:support@rentprompts.com"
                    className="text-card-foreground hover:underline font-medium"
                  >
                    support@rentprompts.com
                  </a>
                </li>
                <li className="bg-muted/5 p-3 rounded-lg border border-muted/10">Rentprompts
</li>
                <li className="bg-muted/5 p-3 rounded-lg border border-muted/10">Email: support@rentprompts.com</li>
                <li className="bg-muted/5 p-3 rounded-lg border border-muted/10">Contact No: +918269807129</li>
                <li className="bg-muted/5 p-3 rounded-lg border border-muted/10">
                  221 W 9th St Wilmington ,DE 19801
                </li>
              </ul>
            </div>

            {/* Section 8 */}
            <div className="bg-muted/5 border border-muted/20 rounded-xl p-5 shadow-[0_0_15px_rgba(79,70,229,0.05)]">
              <div className="flex items-start gap-3 mb-4">
                <div className="bg-primary/10 text-card-foreground rounded-full w-8 h-8 flex items-center justify-center flex-shrink-0 mt-1">
                  8
                </div>
                <h2 className="text-2xl md:text-3xl font-semibold text-card-foreground">
                  Digital Asset Generation
                </h2>
              </div>
              
              <div className="space-y-5 text-left">
                <div className="bg-muted/5 p-4 rounded-lg border border-muted/10">
                  <h3 className="font-semibold text-lg mb-2 text-foreground">
                    8.1. Digital Asset Generation Policy
                  </h3>
                  <p>
                    This policy outlines acceptable use and guidelines for users of our AI product, ensuring that the generated content adheres to our ethical standards and legal obligations.
                  </p>
                </div>

                <div className="bg-muted/5 p-4 rounded-lg border border-muted/10">
                  <h3 className="font-semibold text-lg mb-2 text-foreground">
                    8.2. Acceptable Use:
                  </h3>
                  <ul className="list-disc pl-6 space-y-2 text-left">
                    <li>Users are permitted to use the AI product for personal, educational, and commercial purposes, provided such use complies with these terms and applicable laws.</li>
                    <li>Content generated should be respectful, inclusive, and not infringe upon the rights of others or violate community standards.</li>
                  </ul>
                </div>

                <div className="bg-muted/5 p-4 rounded-lg border border-muted/10">
                  <h3 className="font-semibold text-lg mb-2 text-foreground">
                    8.3. Prohibited Content:
                  </h3>
                  <ul className="list-disc pl-6 space-y-2 text-left">
                    <li>The AI product must not be used to generate content that is offensive, harmful, or inappropriate.</li>
                    <li>Promotes or depicts sexual activities, nudity, pornography, or sexually explicit material.</li>
                    <li>Discriminates against, harasses, or incites violence towards individuals or groups based on race, religion, gender, sexual orientation, disability, or nationality.</li>
                    <li>Contains hate speech, threats, or content intended to bully or intimidate.</li>
                    <li>Violates any local, national, or international laws or regulations.</li>
                  </ul>
                </div>

                <div className="bg-muted/5 p-4 rounded-lg border border-muted/10">
                  <h3 className="font-semibold text-lg mb-2 text-foreground">
                    8.4. Monitoring and Enforcement:
                  </h3>
                  <ul className="list-disc pl-6 space-y-2 text-left">
                    <li>All generated content is subject to monitoring and review to ensure compliance with this policy.</li>
                    <li>Users found generating prohibited content may face suspension or termination of their accounts without prior notice.</li>
                    <li>Any digital assets generated in violation of this policy will be frozen and may be permanently removed.</li>
                  </ul>
                </div>

                <div className="bg-muted/5 p-4 rounded-lg border border-muted/10">
                  <h3 className="font-semibold text-lg mb-2 text-foreground">
                    8.5. Reporting Violations:
                  </h3>
                  <ul className="list-disc pl-6 space-y-2 text-left">
                    <li>
                      Users are encouraged to report any violations of this policy to{" "}
                      <a
                        href="mailto:support@rentprompts.com"
                        className="text-card-foreground hover:underline font-medium"
                      >
                        support@rentprompts.com
                      </a>
                    </li>
                    <li>Reports will be investigated promptly, and appropriate action will be taken in accordance with the severity of the violation.</li>
                  </ul>
                </div>

                <div className="bg-muted/5 p-4 rounded-lg border border-muted/10">
                  <h3 className="font-semibold text-lg mb-2 text-foreground">
                    8.6. Consequences of Violations:
                  </h3>
                  <ul className="list-disc pl-6 space-y-2 text-left">
                    <li>Suspension of User Account: Offending users may have their access to the platform temporarily or permanently suspended.</li>
                    <li>Freezing of Digital Assets: Any digital assets created in violation of this policy may be rendered inaccessible or deleted.</li>
                    <li>Legal Action: In severe cases, legal action may be pursued in accordance with applicable laws.</li>
                  </ul>
                </div>

                <div className="bg-muted/5 p-4 rounded-lg border border-muted/10">
                  <h3 className="font-semibold text-lg mb-2 text-foreground">
                    8.7. Policy Updates:
                  </h3>
                  <ul className="list-disc pl-6 space-y-2 text-left">
                    <li>This policy may be updated periodically to reflect changes in legal requirements or company operations.</li>
                    <li>Users will be notified of any significant changes to the policy via email or platform notifications.</li>
                  </ul>
                </div>

                <div className="bg-muted/5 p-4 rounded-lg border border-muted/10">
                  <h3 className="font-semibold text-lg mb-2 text-foreground">
                    8.8. Respect for the LGBT Community:
                  </h3>
                  <ul className="list-disc pl-6 space-y-2 text-left">
                    <li>All content generated must be inclusive and respectful of the LGBT community and all individuals regardless of identity.</li>
                    <li>No harassment, marginalization, or discriminatory content based on gender identity, sexual orientation, or expression is permitted.</li>
                  </ul>
                </div>

                <div className="mt-4 p-5 bg-muted/20 rounded-lg border border-primary/20">
                  <p className="text-base text-muted-foreground font-medium text-left">
                    By using our AI product, you agree to abide by this Digital Asset Generation Policy and understand the consequences of violating it.
                  </p>
                </div>
              </div>
            </div>
          </div>

          {/* Footer */}
          <div className="mt-10 pt-6 border-t border-border/30 text-left text-sm text-muted-foreground">
            <p>© {new Date().getFullYear()} Rentprompts, LLC
 All rights reserved.</p>
            <p className="mt-1">Last updated: August 12, 2025</p>
          </div>
        </div>
      </div>
    </>
  );
};

export default page;