// import { getBountyStatusEmailHTML } from "@/payload/utilities/emailTemplates/bountyStatusUpdate";
import { getBountyStatusEmailHTML } from "../../../utilities/emailTemplates/bountyStatusUpdate";
import sendEmail from "../../../utilities/sendEmail";
// import { getIO } from "../../../../server/socketServer";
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
  // console.log("inside the sendApprovalEmail function");

  if (!previousDoc) {
    console.log("New bounty creation detected. Skipping email.");
    return;
  }

  try {
    // Get bounty owner (creator of the bounty)
    const bountyOwner = await req.payload.findByID({
      collection: "users",
      id: doc.user,
    });

    if (!bountyOwner || typeof bountyOwner !== "object") {
      console.warn("Bounty owner not found or invalid format.");
      return;
    }

    const userEmail = bountyOwner.email;
    const userName = bountyOwner.user_name || "User";

    if (!userEmail) {
      console.warn("No email found for bounty owner.");
    }

    // Check if status changed
    if (doc.status !== previousDoc?.status) {
      if (!["approved", "denied"].includes(doc.status)) {
        console.log("Status changed but not relevant for email.");
        return;
      }

      const htmlContent = getBountyStatusEmailHTML({
        userName: userName || "User",
        title: doc.title || "Untitled Bounty",
        status: doc.status,
        adminReview: doc.adminReview,
      });

      if (userEmail) {
        await sendEmail({
          to: userEmail,
          subject: `Your Bounty Has Been ${doc.status === "denied" ? "Rejected" : "Approved"}!`,
          html: htmlContent,
        });
      }
      // try {
      //   // const io = getIO();
      //   io.emit("new-notification", {
      //     userId: doc.user,
      //     message: "Notification added",
      //   });
      // } catch (err) {
      //   console.log("Socket emit failed", err);
      // }

      await req.payload.create({
        collection: "notifications",
        data: {
          user: doc.user,
          message: `Your bounty "${doc.title}" has been ${doc.status.toUpperCase()}. ${
            doc.status === "denied"
              ? doc.adminReview || ""
              : `You can now view it live.`
          }`,
          link: `/bounties/${doc.slug || ""}`,
        },
      });

      console.log(
        `✅ Status change email and notification sent to ${userEmail || "[no email]"}`
      );
    } else {
      // Check for new applicants
      const oldApplicants = previousDoc?.applicants || [];
      const newApplicants = doc?.applicants || [];

      const newEntries = newApplicants.filter((newApp) => {
        return !oldApplicants.some((oldApp) => oldApp.userId === newApp.userId);
      });

      if (newEntries.length > 0) {
        console.log("No new applicants detected.");
        // return doc;
      

      const newlyAdded = newEntries[newEntries.length - 1];

      console.log("newlyAdded", newlyAdded);

      if (userEmail) {
        await req.payload.create({
          collection: "notifications",
          data: {
            user: doc.user,
            message: `${newlyAdded.userName || "A user"} applied for your bounty "${doc.title}".`,
            link: `/bounties/${doc.slug || ""}`,
          },
        });
        await sendEmail({
          to: userEmail,
          subject: `New applicant on your bounty: ${doc.title}`,
          html: `
    <p>Hello ${userName},</p>
    <p><strong>${newlyAdded.userName || "Someone"}</strong> has applied to your bounty <a href="/bounties/${doc.slug || ""}"><strong>${doc.title}</strong></a>.</p>
    <p><strong>LinkedIn:</strong> ${newlyAdded.linkedin || "Not Available"}</p>
    <p><strong>Phone:</strong> ${newlyAdded.phone || "Not Available"}</p>
    <p><strong>Approach:</strong> ${newlyAdded.approach || "Not Available"}</p>
  `,
        });

        console.log(`✅ Applicant email sent to ${userEmail}`);
      }
    }
      const updatedApplicants = newApplicants.filter((newApp) => {
        const oldApp = oldApplicants.find((o) => o.userId === newApp.userId);
        return (
          oldApp &&
          newApp.applicantStatus &&
          newApp.applicantStatus !== oldApp.applicantStatus &&
          ["approved", "rejected"].includes(newApp.applicantStatus)
        );
      });

      for (const updatedApp of updatedApplicants) {
        try {
          const applicant = await req.payload.findByID({
            collection: "users",
            id: updatedApp.userId,
          });

          if (!applicant?.email) continue;

          const subject =
            updatedApp.applicantStatus === "approved"
              ? `✅ Your Application for "${doc.title}" is Approved!`
              : `❌ Your Application for "${doc.title}" is Rejected`;

          const rejectionNote =
            updatedApp.applicantStatus === "rejected" &&
            updatedApp.rejectionReason
              ? `<p><strong>Reason:</strong> ${updatedApp.rejectionReason}</p>`
              : "";

          const html = `
          <p>Hello ${updatedApp.userName || "Applicant"},</p>
          <p>Your application for the bounty <strong>${doc.title}</strong> has been <strong>${updatedApp.applicantStatus.toUpperCase()}</strong>.</p>
          ${rejectionNote}
          <p><a href="/bounties/${doc.slug}">View Bounty</a></p>
        `;

          await sendEmail({
            to: applicant.email,
            subject,
            html,
          });

          console.log(
            `✅ Email sent to applicant (${updatedApp.applicantStatus}): ${applicant.email}`
          );
        } catch (e) {
          console.error("❌ Failed to send email to applicant", e);
        }
      }
    }

    return doc;
  } catch (err) {
    console.error("❌ Error in sendApprovalEmail:", err);
  }
};
