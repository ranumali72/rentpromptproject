import { PayloadRequest } from "payload/types";
import { PayloadHandler } from "payload/config";
import nodemailer from "nodemailer";

export const modelErrorEmailSent: PayloadHandler = async (
  req: PayloadRequest,
  res
) => {

  const { errorMessage } = req.body;

  try {
    const transporter = nodemailer.createTransport({
      service: "gmail",
      auth: {
        user: process.env.EMAIL_USER,
        pass: process.env.EMAIL_PASS,
      },
    });

    const mailOptions = {
      from: process.env.EMAIL_USER,
      to: "harshipatidar32@gmail.com",
      subject: "❌ Model Execution Error",
      text: `An error occurred while running a Model:\n\n${errorMessage}`,
    };

    await transporter.sendMail(mailOptions);

    return res.status(200).json({ success: true });
  } catch (err) {
    console.error("Error sending email:", err);
    return res.status(500).json({ message: "Failed to send error email." });
  }
}
