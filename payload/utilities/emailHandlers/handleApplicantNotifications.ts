import payload from "payload";
import { rewardJoulesEmailTemplate } from "../emailTemplates/rewardJoulesEmailTemplate";
import sendEmail from "../sendEmail";
import { sendNotificationToUser } from "../sendNotificationToUser";

// Function to handle applicant notifications for submission and rewards
export const handleApplicantNotifications = async ({
  doc,
  previousDoc,
}: {
  doc: any;
  previousDoc: any;
}) => {
  const applicants = doc.applicants || [];
  const previousApplicants = previousDoc.applicants || [];

  for (let i = 0; i < applicants.length; i++) {
    const currentApplicant = applicants[i];
    const previousApplicant = previousApplicants[i];

    const applicantId = currentApplicant.userId;
    const applicantName = currentApplicant.userName || "Applicant"; // Ensure the name is included

    // 1. New final submission
    const hasNewSubmission =
      currentApplicant.finalSubmissions?.length >
      (previousApplicant?.finalSubmissions?.length || 0);

    if (hasNewSubmission) {
      await sendNotificationToUser({
        userId: doc.user, // Bounty owner
        message: `You’ve received a submission for your bounty "${doc.title}" from ${applicantName}. Click to review their work.`,
        link: `/bounties/${doc.slug}`,
      });
    }

    // 2. Final submission status changed
    const currentSubmissions = currentApplicant.finalSubmissions || [];
    const previousSubmissions = previousApplicant?.finalSubmissions || [];

    for (let j = 0; j < currentSubmissions.length; j++) {
      const submission = currentSubmissions[j];
      const prevStatus = previousSubmissions[j]?.status;

      if (submission.status && submission.status !== prevStatus) {
        let msg = "";
        if (submission.status === "accepted") {
          msg = `Your submission for the bounty "${doc.title}" has been accepted. Great job!`;
        } else if (submission.status === "rejected") {
          msg = `Your submission for the bounty "${doc.title}" was not accepted. Thank you for your effort.`;
        }

        if (msg) {
          await sendNotificationToUser({
            userId: applicantId,
            message: msg,
            link: `/bounties/${doc.slug}`,
          });
        }
      }
    }

    // 3. Reward released
    const currentJoules = Number(currentApplicant.rewardJoules);
    // console.log("currentApplicant ==", currentApplicant);
    const previousJoules = Number(previousApplicant?.rewardJoules ?? 0);
    const user = await payload.findByID({
      collection: "users",
      id: applicantId,
    });

    if (currentJoules > 0 && currentJoules !== previousJoules) {
      const applicantEmail = user?.email as string;

      // console.log("Sending reward notification to", applicantId, currentJoules);
      await sendNotificationToUser({
        userId: applicantId,
        message: `You’ve received a reward of ${currentJoules} Joules for your work on the bounty: "${doc.title}"`,
        link: `/bounties/${doc.slug}`,
      });
      const html = rewardJoulesEmailTemplate({
        userName: currentApplicant.userName,
        bountyTitle: doc.title,
        bountySlug: doc.slug,
        rewardJoules: currentJoules,
        logoUrl: "https://yourdomain.com/logo.png", // Replace with actual logo URL
      });

      await sendEmail({
        to: applicantEmail,
        subject: `🎉 You've earned ${currentJoules} Joules!`,
        html,
      });
    }
  }
};
