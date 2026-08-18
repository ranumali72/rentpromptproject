// Deliberately minimal: the applicant's phone number and their written approach are NOT
// sent here. Phone is admin-only (see the field access on Bounties.applicants.phone) so
// creators and applicants can't take the engagement off-platform, and the approach is the
// thing the creator should be reading in context alongside the bounty's own milestones.
// The email's job is to get them to the review screen, not to reproduce it.
export const newApplicantTemplate = ({
  userName,
  bountyTitle,
  bountySlug,
  applicant,
  logoUrl,
  baseUrl,
}: {
  userName: string;
  bountyTitle: string;
  bountySlug: string;
  applicant: {
    userName?: string;
    linkedin?: string;
  };
  logoUrl: any;
  baseUrl: string;
}) => {
  const reviewUrl = `${baseUrl}/bounties/${bountySlug}`;
  const linkedin = applicant.linkedin
    ? `<a href="${applicant.linkedin.startsWith('http') ? applicant.linkedin : `https://${applicant.linkedin}`}" style="color: #2563EB; text-decoration: none; word-break: break-all;">${applicant.linkedin}</a>`
    : '<span style="color: #9CA3AF;">Not provided</span>';

  return `
  <div style="background-color: #F3F4F6; padding: 20px 12px; font-family: 'Segoe UI', Roboto, sans-serif;">
    <div style="max-width: 600px; margin: auto; background: #ffffff; border-radius: 12px; overflow: hidden; box-shadow: 0 4px 16px rgba(0,0,0,0.05);">

      <!-- Header -->
      <div style="background: linear-gradient(90deg, #1F2937, #111827); padding: 24px 16px; text-align: center;">
        <img src="${logoUrl}" alt="RentPrompts" style="height: 44px; max-width: 100%;" />
      </div>

      <!-- Body -->
      <div style="padding: 28px 24px;">
        <h2 style="margin: 0 0 14px 0; font-size: 20px; line-height: 1.3; color: #111827;">
          New application on your bounty
        </h2>

        <p style="font-size: 16px; color: #374151; margin: 0 0 16px 0;">
          Hello <strong>${userName}</strong>,
        </p>

        <p style="font-size: 16px; line-height: 1.6; color: #4B5563; margin: 0 0 22px 0;">
          <strong>${applicant.userName || 'An applicant'}</strong> has applied for
          <a href="${reviewUrl}" style="color: #2563EB; text-decoration: none; font-weight: 500;">${bountyTitle}</a>.
        </p>

        <div style="background: #F9FAFB; border: 1px solid #E5E7EB; border-radius: 10px; padding: 16px; margin-bottom: 24px;">
          <p style="margin: 0 0 6px 0; font-size: 12px; font-weight: 600; letter-spacing: 0.04em; text-transform: uppercase; color: #6B7280;">
            LinkedIn
          </p>
          <p style="margin: 0; font-size: 15px; line-height: 1.5; color: #374151;">${linkedin}</p>
        </div>

        <div style="margin: 0 0 8px 0;">
          <a href="${reviewUrl}"
            style="background: #2563EB; color: #ffffff; padding: 13px 26px; text-decoration: none; font-weight: 600; font-size: 15px; border-radius: 8px; display: inline-block;">
            Review their application
          </a>
        </div>

        <p style="font-size: 14px; line-height: 1.6; color: #6B7280; margin: 20px 0 0 0;">
          Their full proposal — including how they plan to approach each milestone — is on the
          bounty page under <strong>Applicants</strong>.
        </p>

        <p style="font-size: 13px; line-height: 1.6; color: #9CA3AF; margin: 22px 0 0 0;">
          You received this email because you own this bounty. Keep all bounty communication on
          RentPrompts so your escrow, milestones, and dispute protection stay in effect.
        </p>
      </div>

      <!-- Footer -->
      <div style="background: #F9FAFB; padding: 18px 16px; text-align: center;">
        <p style="font-size: 13px; color: #9CA3AF; margin: 0;">
          © ${new Date().getFullYear()} <a href="https://rentprompts.com" style="color: #6B7280; text-decoration: none;">rentprompts.com</a>. All rights reserved.
        </p>
        <p style="font-size: 12px; color: #D1D5DB; margin: 6px 0 0 0;">
          This is an automated notification — please don&rsquo;t reply to this email.
        </p>
      </div>

    </div>
  </div>
`;
};
