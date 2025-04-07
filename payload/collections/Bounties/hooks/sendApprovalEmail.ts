import { PayloadRequest } from "payload/types";

export const sendApprovalEmail = async ({
  doc,
  previousDoc,
  req,
}: {
  doc: any;
  previousDoc: any;
  req: PayloadRequest;
}) => {
  console.log("inside the sendApprovalEmail function");
  

  

  

  if (doc.status === "approved" && previousDoc?.status !== "approved") {
    try {
      // Fetch user details
      const user = await req.payload.findByID({
        collection: "users",
        id: doc.user,
      });

      console.log("user for send email ", user);

      if (!user || !user.email) {
        console.log("User email not found");
        return;
      }

      // ✅ Use dynamic import to avoid Webpack issues
      const nodemailer = await import("nodemailer");

      // Configure nodemailer
      const transporter = nodemailer.default.createTransport({
        service: "gmail",
        auth: {
          user: process.env.EMAIL_USER,
          pass: process.env.EMAIL_PASS,
        },
      });

      console.log("transporter", transporter);

      // Email options
      const mailOptions = {
        from: process.env.EMAIL_USER,
        to: user.email,
        subject: "Your Bounty Has Been Approved!",
        text: `Hello ${doc?.user_name},\n\nYour bounty titled "${doc.title}" has been approved! You can now view it live.\n\nThank you,\nBounty Platform Team`,
      };

      // Send email
      await transporter.sendMail(mailOptions);
      console.log(`Approval email sent to ${user.email}`);
    } catch (error) {
      console.error("Error sending email:", error);
    }
  }
};
