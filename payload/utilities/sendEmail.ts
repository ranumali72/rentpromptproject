//  const sendEmail = async ({
//   to,
//   subject,
//   html,
// }: {
//   to: string;
//   subject: string;
//   html: string;
// }) => {
//   try {
//     const nodemailer = await import("nodemailer");
//     const transporter = nodemailer.default.createTransport({
//       service: "gmail",
//       auth: {
//         user: process.env.EMAIL_USER,
//         pass: process.env.EMAIL_PASS,
//       },
//     });

//     const mailOptions = {
//       from: process.env.EMAIL_USER,
//       to,
//       subject,
//       html,
//     };

//     await transporter.sendMail(mailOptions);
//     // console.log(`✅ Email sent to ${to}`);
//   } catch (err) {
//     console.error("❌ Failed to send email:", err);
//   }
// };
// export default sendEmail
import { Resend } from "resend";

// const resend = new Resend(process.env.RESEND_API_KEY);

export async function sendEmail({
  to,
  subject,
  html,
  fromAddress,
  fromName,
  category,
}: {
  to: string;
  subject: string;
  html: string;
  fromAddress?: string;
  fromName?: string;
  category?: 'academy' | 'default' | string;
}) {
  try {
    if (!process.env.RESEND_API_KEY) {
      throw new Error("Missing RESEND_API_KEY in environment");
    }

    const resend = new Resend(process.env.RESEND_API_KEY);

    // Resolve sender based on explicit overrides or category
    const resolvedFromName =
      fromName ||
      ((category === 'academy' && process.env.ACADEMY_EMAIL_FROM_NAME) || process.env.EMAIL_FROM_NAME || 'Rent Prompts');

    const resolvedFromAddress =
      fromAddress ||
      ((category === 'academy' && process.env.ACADEMY_EMAIL_FROM_ADDRESS) || process.env.EMAIL_FROM_ADDRESS || 'business@rentprompts.com');

    const response = await resend.emails.send({
      from: `"${resolvedFromName}" <${resolvedFromAddress}>`,
      to,
      subject,
      html,
    });

    return response;
  } catch (error) {
    if (error instanceof Error) {
      console.error("Error message:", error.message);
    }
    throw new Error("Email sending failed");
  }
}
