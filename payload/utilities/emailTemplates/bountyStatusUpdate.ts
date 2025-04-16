export const getBountyStatusEmailHTML = ({
  userName,
  title,
  status,
  adminReview,
  slug,
}: {
  userName: string;
  title: string;
  status: string;
  adminReview?: string;
  slug;
}) => {
  return `
      <div style="font-family: Arial, sans-serif; background-color: #f4f4f4; padding: 30px;">
        <div style="max-width: 600px; margin: 0 auto; background-color: #ffffff; padding: 30px; border-radius: 10px; box-shadow: 0px 0px 10px rgba(0,0,0,0.1);">
          <div style="text-align: center;">
            <img src="https://yourdomain.com/logo.png" alt="Logo" style="max-width: 150px; margin-bottom: 20px;" />
          </div>
          <h2 style="color: #333;">Hello ${userName},</h2>
          <p style="font-size: 16px; color: #555;">
            Your bounty titled  <a href="${process.env.NEXT_PUBLIC_SERVER_URL}/bounties/${slug}">
    <strong>"${title}"</strong>
  </a>  has been <strong>${status.toUpperCase()}</strong>.
          </p>
          ${
            status === "denied"
              ? `<p style="color: red;"><strong>Reason:</strong> ${adminReview || "Not provided."}</p>`
              : `<p style="color: green;">You can now view it live on the platform.</p>`
          }
          <p style="font-size: 14px; color: #888;">If you have any questions, feel free to reach out.</p>
          <p style="margin-top: 30px; font-size: 14px;">Thanks,<br/>The Bounty Platform Team</p>
          <hr style="margin-top: 40px; border: none; border-top: 1px solid #ddd;" />
          <p style="text-align: center; font-size: 12px; color: #999;">
            This is an automated message. Please do not reply.
          </p>
        </div>
      </div>
    `;
};
