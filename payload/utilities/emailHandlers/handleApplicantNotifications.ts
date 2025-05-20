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

   // 3. Reward released — Send notification + email
    const currentJoules = Number(currentApplicant.rewardJoules);
    const previousJoules = Number(previousApplicant?.rewardJoules ?? 0);

    if (currentJoules > 0 && currentJoules !== previousJoules) {
      console.log("Sending reward notification to", applicantId, currentJoules);

      await sendNotificationToUser({
        userId: applicantId,
        message: `You’ve received a reward of ${currentJoules} Joules for your work on the bounty: "${doc.title}"`,
        link: `/bounties/${doc.slug}`,
      });

      // Fetch applicant email from users collection
      try {
        const user = await payload.findByID({
          collection: "users",
          id: applicantId,
        });

        if (user?.email) {
          const html = rewardJoulesEmailTemplate({
            userName: applicantName,
            bountyTitle: doc.title,
            bountySlug: doc.slug,
            rewardJoules: currentJoules,
            logoUrl: "https://yourdomain.com/logo.png", // Optional
          });

          await sendEmail({
            to: user?.email as string || "saketn645@gmail.com", 
            subject: `🎉 You've earned ${currentJoules} Joules!`,
            html,
          });
        } else {
          console.warn(`No email found for applicant user ID: ${applicantId}`);
        }
      } catch (err) {
        console.error(`Failed to fetch user for applicant ID: ${applicantId}`, err);
      }
    }
  }
};
