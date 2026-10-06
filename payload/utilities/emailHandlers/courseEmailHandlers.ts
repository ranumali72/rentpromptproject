import { PayloadRequest } from "payload/types";
import { sendEmail } from "../sendEmail";

export const sendCoursePurchaseConfirmation = async (
  req: PayloadRequest,
  order: any,
  course: any,
  customerDetails: any
) => {
  try {
    const { payload } = req;
    
    // Get the PDF URL
    let pdfUrl = course?.coursePDF?.url as string | undefined;
    if (!pdfUrl) {
      // Attempt to load the media document to retrieve URL
      const mediaRel = course?.coursePDF;
      const mediaId = typeof mediaRel === 'string' ? mediaRel : mediaRel?.id;
      if (mediaId) {
        try {
          const mediaDoc: any = await payload.findByID({ collection: 'media', id: mediaId, depth: 0, overrideAccess: true });
          pdfUrl = mediaDoc?.url || undefined;
          // Fallback: construct URL from static base + filename if url is missing
          if (!pdfUrl && mediaDoc?.filename) {
            const base = process.env.PAYLOAD_PUBLIC_CLOUDFLARE_PUBLIC_R2
              || process.env.NEXT_PUBLIC_CLOUDFLARE_PUBLIC_R2
              || process.env.PAYLOAD_PUBLIC_SERVER_URL
              || process.env.NEXT_PUBLIC_SERVER_URL;
            if (base) {
              pdfUrl = `${base.replace(/\/$/, '')}/${mediaDoc.filename}`;
            }
          }
        } catch (e) {
          // ignore and let next check throw
        }
      }
      if (!pdfUrl) {
        console.error("No PDF found for course:", course?.title, "- mediaId:", mediaId);
        throw new Error("Course PDF not found");
      }
    }

    // Prepare email content
    const emailHtml = `
      <!DOCTYPE html>
      <html>
        <head>
          <style>
            body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
            .container { max-width: 600px; margin: 0 auto; padding: 20px; }
            .header { background-color: #4CAF50; color: white; padding: 20px; text-align: center; }
            .content { padding: 20px; background-color: #f9f9f9; }
            .button { display: inline-block; padding: 10px 20px; background-color: #4CAF50; color: white; text-decoration: none; border-radius: 5px; margin: 10px 0; }
            .footer { text-align: center; padding: 20px; color: #666; font-size: 12px; }
            .course-details { background-color: white; padding: 15px; margin: 15px 0; border-radius: 5px; }
          </style>
        </head>
        <body>
          <div class="container">
            <div class="header">
              <h1>Course Purchase Confirmation</h1>
            </div>
            <div class="content">
              <h2>Dear ${customerDetails.name},</h2>
              <p>Thank you for enrolling in <strong>${course.title}</strong>!</p>
              
              <div class="course-details">
                <h3>Course Details:</h3>
                <p><strong>Course:</strong> ${course.title}</p>
                <p><strong>Instructor:</strong> ${course.instructor?.name || 'RentPrompts Academy'}</p>
                <p><strong>Level:</strong> ${course.level || 'All Levels'}</p>
                ${course.shortDescription ? `<p><strong>Description:</strong> ${course.shortDescription}</p>` : ''}
              </div>

              <p>Your course materials are ready! You can download the PDF using the link below:</p>
              
              <div style="text-align: center;">
                <a href="${pdfUrl}" class="button">Download Course PDF</a>
              </div>
              
              <p><small>Note: Please save this PDF for future reference as the download link may expire.</small></p>
              
              <h3>What's Next?</h3>
              <ul>
                <li>Download and save your course materials</li>
                <li>Review the prerequisites if any</li>
                <li>Start learning at your own pace</li>
                <li>Reach out if you have any questions</li>
              </ul>
              
              <p>If you have any questions or need assistance, please don't hesitate to contact our support team.</p>
              
              <p>Happy Learning!</p>
              <p>The RentPrompts Academy Team</p>
            </div>
            <div class="footer">
              <p>© ${new Date().getFullYear()} RentPrompts Academy. All rights reserved.</p>
              <p>This is an automated email. Please do not reply directly to this message.</p>
            </div>
          </div>
        </body>
      </html>
    `;

    // Send email
    await sendEmail({
      to: customerDetails.email,
      subject: `Course Materials: ${course.title} - RentPrompts Academy`,
      html: emailHtml,
      category: 'academy',
    });

    console.log(`Course confirmation email sent to ${customerDetails.email}`);
    return true;
  } catch (error) {
    console.error("Error sending course confirmation email:", error);
    throw error;
  }
};

export const sendCoursePaymentReminder = async (
  req: PayloadRequest,
  order: any,
  course: any,
  customerDetails: any
) => {
  try {
    const emailHtml = `
      <!DOCTYPE html>
      <html>
        <head>
          <style>
            body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
            .container { max-width: 600px; margin: 0 auto; padding: 20px; }
            .header { background-color: #FF9800; color: white; padding: 20px; text-align: center; }
            .content { padding: 20px; background-color: #f9f9f9; }
            .button { display: inline-block; padding: 10px 20px; background-color: #FF9800; color: white; text-decoration: none; border-radius: 5px; margin: 10px 0; }
            .footer { text-align: center; padding: 20px; color: #666; font-size: 12px; }
          </style>
        </head>
        <body>
          <div class="container">
            <div class="header">
              <h1>Complete Your Course Enrollment</h1>
            </div>
            <div class="content">
              <h2>Dear ${customerDetails.name},</h2>
              <p>Your enrollment for <strong>${course.title}</strong> is pending payment.</p>
              
              <p>Complete your payment to receive:</p>
              <ul>
                <li>Instant access to course materials (PDF)</li>
                <li>Lifetime access to course content</li>
                <li>Email support from our team</li>
              </ul>
              
              <p><strong>Amount Due:</strong> ₹${order.total}</p>
              
              <div style="text-align: center;">
                <a href="${process.env.NEXT_PUBLIC_SERVER_URL}/ai-academy/checkout/${order.id}" class="button">Complete Payment</a>
              </div>
              
              <p>If you have any questions, please contact our support team.</p>
              
              <p>Best regards,<br>The RentPrompts Academy Team</p>
            </div>
            <div class="footer">
              <p>© ${new Date().getFullYear()} RentPrompts Academy. All rights reserved.</p>
            </div>
          </div>
        </body>
      </html>
    `;

    await sendEmail({
      to: customerDetails.email,
      subject: `Payment Pending: ${course.title} - RentPrompts Academy`,
      html: emailHtml,
      category: 'academy',
    });

    console.log(`Payment reminder email sent to ${customerDetails.email}`);
    return true;
  } catch (error) {
    console.error("Error sending payment reminder email:", error);
    throw error;
  }
};