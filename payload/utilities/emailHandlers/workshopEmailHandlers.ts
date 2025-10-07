import { sendEmail } from "../sendEmail";
import { PayloadRequest } from "payload/types";
import { 
  newWorkshopAnnouncementTemplate, 
  workshopEnrollmentConfirmationTemplate 
} from "../emailTemplates/workshopEmailTemplates";

const logoUrl = `https://pub-9991e1a416ba46d0a4bef06e046435a1.r2.dev/RentpromptsIcon.png`;
const baseUrl = process.env.NEXT_PUBLIC_SERVER_URL || 'https://rentprompts.com';

/**
 * Send new workshop announcement to all registered users
 */
export const sendNewWorkshopAnnouncement = async (
  req: PayloadRequest,
  workshop: any
) => {
  try {
    console.log(`📧 Starting new workshop announcement for: ${workshop.title}`);

    // Get all users (you might want to add filtering for active users or newsletter subscribers)
    const users = await req.payload.find({
      collection: "users",
      limit: 1000, // Adjust based on your user count
      where: {
        // Add any filtering conditions here
        // For example, only send to users who opted in for notifications
        // newsletter: { equals: true }
      },
    });

    if (!users.docs || users.docs.length === 0) {
      console.log("No users found to send workshop announcements");
      return;
    }

    console.log(`📊 Found ${users.docs.length} users to notify`);

    const emailPromises = users.docs.map(async (user: any) => {
      if (!user.email) {
        console.warn(`User ${user.id} has no email address`);
        return;
      }

      const htmlContent = newWorkshopAnnouncementTemplate({
        userName: user.user_name || user.first_name || "Workshop Enthusiast",
        workshopTitle: workshop.title,
        workshopSlug: workshop.slug,
        shortDescription: workshop.shortDescription,
        startDate: workshop.schedule.startDate,
        duration: workshop.schedule.duration,
        mode: workshop.mode,
        price: workshop.pricing?.price || 0,
        currency: workshop.pricing?.currency || 'INR',
        instructor: workshop.instructor?.name || 'Expert Instructor',
        logoUrl,
        baseUrl,
      });

      try {
        await sendEmail({
          to: user.email,
          subject: `🎓 New Workshop Alert: ${workshop.title}`,
          html: htmlContent,
          category: 'academy',
        });

        // Create notification in the database
        try {
          await req.payload.create({
            collection: "notifications",
            data: {
              user: user.id,
              message: `New workshop "${workshop.title}" is now available! Early bird pricing available.`,
              link: `/academy/workshop/${workshop.slug}`,
            },
          });
        } catch (notifError) {
          console.warn(`Failed to create notification for user ${user.id}:`, notifError);
        }

        console.log(`✅ Workshop announcement sent to: ${user.email}`);
      } catch (emailError) {
        console.error(`❌ Failed to send workshop announcement to ${user.email}:`, emailError);
      }
    });

    // Send emails in batches to avoid overwhelming the email service
    const batchSize = 50;
    for (let i = 0; i < emailPromises.length; i += batchSize) {
      const batch = emailPromises.slice(i, i + batchSize);
      await Promise.allSettled(batch);
      
      // Add delay between batches to respect rate limits
      if (i + batchSize < emailPromises.length) {
        await new Promise(resolve => setTimeout(resolve, 2000)); // 2 second delay
      }
    }

    console.log(`🎉 Workshop announcement campaign completed for: ${workshop.title}`);
  } catch (error) {
    console.error("❌ Error in sendNewWorkshopAnnouncement:", error);
  }
};

/**
 * Send enrollment confirmation email to the enrolled user
 */
export const sendWorkshopEnrollmentConfirmation = async (
  req: PayloadRequest,
  enrollment: any,
  workshop: any,
  order: any
) => {
  try {
    console.log(`📧 Sending enrollment confirmation for workshop: ${workshop.title}`);

    const userEmail = enrollment.applicationDetails?.email;
    const userName = enrollment.applicationDetails?.name;

    if (!userEmail || !userName) {
      console.error("Missing user email or name in enrollment data");
      return;
    }

    const htmlContent = workshopEnrollmentConfirmationTemplate({
      userName,
      userEmail,
      workshopTitle: workshop.title,
      workshopSlug: workshop.slug,
      enrollmentId: enrollment.enrollmentId,
      startDate: workshop.schedule.startDate,
      endDate: workshop.schedule.endDate,
      duration: workshop.schedule.duration,
      mode: workshop.mode,
      price: order.total,
      currency: workshop.pricing?.currency || 'INR',
      instructor: workshop.instructor?.name || 'Expert Instructor',
      location: workshop.location,
      onlineDetails: workshop.onlineDetails,
      logoUrl,
      baseUrl,
    });

    await sendEmail({
      to: userEmail,
      subject: `✅ Workshop Enrollment Confirmed: ${workshop.title}`,
      html: htmlContent,
      category: 'academy',
    });

    // Create notification for logged-in users
    if (enrollment.user) {
      try {
        await req.payload.create({
          collection: "notifications",
          data: {
            user: enrollment.user,
            message: `Your enrollment for "${workshop.title}" has been confirmed! Check your email for details.`,
            link: `/academy/workshop/${workshop.slug}`,
          },
        });
      } catch (notifError) {
        console.warn(`Failed to create enrollment notification for user ${enrollment.user}:`, notifError);
      }
    }

    console.log(`✅ Enrollment confirmation sent to: ${userEmail}`);
  } catch (error) {
    console.error("❌ Error in sendWorkshopEnrollmentConfirmation:", error);
  }
};

/**
 * Send workshop reminder email (can be used 24 hours before workshop)
 */
export const sendWorkshopReminder = async (
  req: PayloadRequest,
  workshop: any,
  enrollment: any
) => {
  try {
    const userEmail = enrollment.applicationDetails?.email;
    const userName = enrollment.applicationDetails?.name;

    if (!userEmail || !userName) {
      console.error("Missing user email or name in enrollment data");
      return;
    }

    // Simple reminder email (you can create a separate template for this)
    const reminderHtml = `
      <div style="font-family: Arial, sans-serif; max-width: 600px; margin: auto; padding: 20px;">
        <h2>🔔 Workshop Reminder: ${workshop.title}</h2>
        <p>Hello ${userName},</p>
        <p>This is a friendly reminder that your workshop <strong>"${workshop.title}"</strong> starts tomorrow!</p>
        <p><strong>Start Time:</strong> ${new Date(workshop.schedule.startDate).toLocaleString()}</p>
        <p>We're excited to see you there!</p>
        <p>Best regards,<br/>The RentPrompts Team</p>
      </div>
    `;

    await sendEmail({
      to: userEmail,
      subject: `🔔 Reminder: ${workshop.title} starts tomorrow!`,
      html: reminderHtml,
      category: 'academy',
    });

    console.log(`✅ Workshop reminder sent to: ${userEmail}`);
  } catch (error) {
    console.error("❌ Error in sendWorkshopReminder:", error);
  }
};
