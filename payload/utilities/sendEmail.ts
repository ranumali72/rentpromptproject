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
import { ReactNode } from "react";
import { Resend } from "resend";

// const resend = new Resend(process.env.RESEND_API_KEY);

export async function sendEmail({
  to,
  subject,
  html,
}: {
  to: string;
  subject: string;
  html: string;
}) {
  try {
    if (!process.env.RESEND_API_KEY) {
      throw new Error("Missing RESEND_API_KEY in environment");
    }

    const resend = new Resend(process.env.RESEND_API_KEY);

    const response = await resend.emails.send({
      from: `"${process.env.EMAIL_FROM_NAME}" <${process.env.EMAIL_FROM_ADDRESS}>`,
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
