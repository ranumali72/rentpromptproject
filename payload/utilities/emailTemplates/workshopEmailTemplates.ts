export const newWorkshopAnnouncementTemplate = ({
  userName,
  workshopTitle,
  workshopSlug,
  shortDescription,
  startDate,
  duration,
  mode,
  price,
  currency,
  instructor,
  logoUrl,
  baseUrl,
}: {
  userName: string;
  workshopTitle: string;
  workshopSlug: string;
  shortDescription: string;
  startDate: string;
  duration: number;
  mode: string;
  price: number;
  currency: string;
  instructor: string;
  logoUrl: string;
  baseUrl: string;
}) => {
  const formatPrice = price === 0 ? 'FREE' : `${currency === 'INR' ? '₹' : '$'}${price}`;
  const formattedDate = new Date(startDate).toLocaleDateString('en-US', {
    weekday: 'long',
    year: 'numeric',
    month: 'long',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit'
  });

  return `
    <div style="background-color: #F3F4F6; padding: 40px; font-family: 'Segoe UI', Roboto, sans-serif;">
      <div style="max-width: 600px; margin: auto; background: white; border-radius: 12px; overflow: hidden; box-shadow: 0 4px 16px rgba(0,0,0,0.05);">

        <!-- Header -->
        <div style="background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); padding: 24px; text-align: center;">
          <img src="${logoUrl}" alt="RentPrompts Logo" style="height: 50px; margin-bottom: 16px;" />
          <h1 style="color: white; margin: 0; font-size: 24px; font-weight: 600;"></h1>
            🎓 New Workshop Alert!
          </h1>
        </div>

        <!-- Body -->
        <div style="padding: 32px;">
          <h2 style="margin: 0 0 12px 0; font-size: 22px; color: #111827; line-height: 1.3;">
            ${workshopTitle}
          </h2>

          <p style="font-size: 16px; color: #374151; margin-bottom: 18px;">
            Hello <strong>${userName}</strong>,
          </p>

          <p style="font-size: 16px; color: #4B5563; margin-bottom: 20px;">
            We're excited to announce a new workshop that we think you'll love! 
            Join us for an incredible learning experience.
          </p>

          <p style="font-size: 16px; color: #4B5563; margin-bottom: 24px; line-height: 1.6;">
            ${shortDescription}
          </p>

          <!-- Workshop Details Card -->
          <div style="background: #F8FAFC; border-radius: 12px; padding: 24px; margin: 24px 0; border-left: 4px solid #667eea;">
            <h3 style="margin: 0 0 16px 0; color: #1F2937; font-size: 18px;">Workshop Details</h3>
            
            <table style="width: 100%; border-collapse: collapse; font-size: 15px;">
              <tr style="border-bottom: 1px solid #E5E7EB;">
                <td style="padding: 12px 8px; font-weight: 600; color: #374151; width: 30%;">📅 Date & Time</td>
                <td style="padding: 12px 8px; color: #4B5563;">${formattedDate}</td>
              </tr>
              <tr style="border-bottom: 1px solid #E5E7EB;">
                <td style="padding: 12px 8px; font-weight: 600; color: #374151;">⏱️ Duration</td>
                <td style="padding: 12px 8px; color: #4B5563;">${duration} hours</td>
              </tr>
              <tr style="border-bottom: 1px solid #E5E7EB;">
                <td style="padding: 12px 8px; font-weight: 600; color: #374151;">💻 Mode</td>
                <td style="padding: 12px 8px; color: #4B5563; text-transform: capitalize;">${mode}</td>
              </tr>
              <tr style="border-bottom: 1px solid #E5E7EB;">
                <td style="padding: 12px 8px; font-weight: 600; color: #374151;">👨‍🏫 Instructor</td>
                <td style="padding: 12px 8px; color: #4B5563;">${instructor}</td>
              </tr>
              <tr>
                <td style="padding: 12px 8px; font-weight: 600; color: #374151;">💰 Price</td>
                <td style="padding: 12px 8px; color: #4B5563;">
                  <span style="font-size: 18px; font-weight: 600; color: ${price === 0 ? '#10B981' : '#667eea'};">
                    ${formatPrice}
                  </span>
                </td>
              </tr>
            </table>
          </div>

          <!-- CTA Button -->
          <div style="text-align: center; margin: 32px 0;">
            <a href="${baseUrl}/academy/workshop/${workshopSlug}" 
               style="display: inline-block; background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); color: white; padding: 16px 32px; border-radius: 8px; text-decoration: none; font-weight: 600; font-size: 16px; box-shadow: 0 4px 12px rgba(102, 126, 234, 0.3);">
              🚀 Enroll Now
            </a>
          </div>

          <p style="font-size: 14px; color: #6B7280; text-align: center; margin-top: 24px;">
            Don't miss out on this opportunity to enhance your skills!
          </p>

          <div style="background: #FEF3C7; border-radius: 8px; padding: 16px; margin-top: 24px; border-left: 4px solid #F59E0B;">
            <p style="margin: 0; font-size: 14px; color: #92400E;">
              <strong>⚡ Limited Seats Available!</strong> Register early to secure your spot.
            </p>
          </div>
        </div>

        <!-- Footer -->
        <div style="background: #F9FAFB; padding: 20px; text-align: center; border-top: 1px solid #E5E7EB;">
          <p style="font-size: 13px; color: #9CA3AF; margin: 0;">
            © ${new Date().getFullYear()} <a href="${baseUrl}" style="color: #667eea; text-decoration: none;">RentPrompts</a>. All rights reserved.
          </p>
          <p style="font-size: 12px; color: #9CA3AF; margin: 8px 0 0 0;">
            You're receiving this because you're part of our amazing community. 
            <a href="#" style="color: #667eea; text-decoration: none;">Unsubscribe</a>
          </p>
        </div>
      </div>
    </div>
  `;
};

export const workshopEnrollmentConfirmationTemplate = ({
  userName,
  userEmail,
  workshopTitle,
  workshopSlug,
  enrollmentId,
  startDate,
  endDate,
  duration,
  mode,
  price,
  currency,
  instructor,
  location,
  onlineDetails,
  logoUrl,
  baseUrl,
}: {
  userName: string;
  userEmail: string;
  workshopTitle: string;
  workshopSlug: string;
  enrollmentId: string;
  startDate: string;
  endDate: string;
  duration: number;
  mode: string;
  price: number;
  currency: string;
  instructor: string;
  location?: {
    venue?: string;
    address?: string;
    city?: string;
  };
  onlineDetails?: {
    platform?: string;
    meetingLink?: string;
    meetingId?: string;
    passcode?: string;
  };
  logoUrl: string;
  baseUrl: string;
}) => {
  const formatPrice = price === 0 ? 'FREE' : `${currency === 'INR' ? '₹' : '$'}${price}`;
  const formattedStartDate = new Date(startDate).toLocaleDateString('en-US', {
    weekday: 'long',
    year: 'numeric',
    month: 'long',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit'
  });
  
  const formattedEndDate = new Date(endDate).toLocaleDateString('en-US', {
    weekday: 'long',
    year: 'numeric',
    month: 'long',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit'
  });

  return `
    <div style="background-color: #F3F4F6; padding: 40px; font-family: 'Segoe UI', Roboto, sans-serif;">
      <div style="max-width: 600px; margin: auto; background: white; border-radius: 12px; overflow: hidden; box-shadow: 0 4px 16px rgba(0,0,0,0.05);">

        <!-- Header -->
        <div style="background: linear-gradient(135deg, #10B981 0%, #059669 100%); padding: 24px; text-align: center;">
          <img src="${logoUrl}" alt="RentPrompts Logo" style="height: 50px; margin-bottom: 16px;" />
          <h1 style="color: white; margin: 0; font-size: 24px; font-weight: 600;">
            ✅ Enrollment Confirmed!
          </h1>
        </div>

        <!-- Success Message -->
        <div style="background: #ECFDF5; padding: 20px; text-align: center; border-bottom: 1px solid #D1FAE5;">
          <p style="margin: 0; font-size: 18px; color: #065F46; font-weight: 600;">
            🎉 Welcome to ${workshopTitle}!
          </p>
          <p style="margin: 8px 0 0 0; font-size: 14px; color: #047857;">
            Your enrollment has been successfully confirmed.
          </p>
        </div>

        <!-- Body -->
        <div style="padding: 32px;">
          <p style="font-size: 16px; color: #374151; margin-bottom: 8px;">
            Hello <strong>${userName}</strong>,
          </p>

          <p style="font-size: 16px; color: #4B5563; margin-bottom: 24px;">
            Thank you for enrolling in our workshop! We're excited to have you join us. 
            Here are your enrollment details:
          </p>

          <!-- Enrollment Details Card -->
          <div style="background: #F8FAFC; border-radius: 12px; padding: 24px; margin: 24px 0; border-left: 4px solid #10B981;">
            <h3 style="margin: 0 0 16px 0; color: #1F2937; font-size: 18px;">Enrollment Details</h3>
            
            <table style="width: 100%; border-collapse: collapse; font-size: 15px;">
              <tr style="border-bottom: 1px solid #E5E7EB;">
                <td style="padding: 12px 8px; font-weight: 600; color: #374151; width: 35%;">🎫 Enrollment ID</td>
                <td style="padding: 12px 8px; color: #4B5563; font-family: monospace; font-weight: 600;">${enrollmentId}</td>
              </tr>
              <tr style="border-bottom: 1px solid #E5E7EB;">
                <td style="padding: 12px 8px; font-weight: 600; color: #374151;">📧 Email</td>
                <td style="padding: 12px 8px; color: #4B5563;">${userEmail}</td>
              </tr>
              <tr style="border-bottom: 1px solid #E5E7EB;">
                <td style="padding: 12px 8px; font-weight: 600; color: #374151;">💰 Amount Paid</td>
                <td style="padding: 12px 8px; color: #4B5563; font-weight: 600;">${formatPrice}</td>
              </tr>
              <tr>
                <td style="padding: 12px 8px; font-weight: 600; color: #374151;">📅 Enrollment Date</td>
                <td style="padding: 12px 8px; color: #4B5563;">${new Date().toLocaleDateString('en-US', { 
                  year: 'numeric', 
                  month: 'long', 
                  day: 'numeric' 
                })}</td>
              </tr>
            </table>
          </div>

          <!-- Workshop Schedule -->
          <div style="background: #FEF3C7; border-radius: 12px; padding: 24px; margin: 24px 0; border-left: 4px solid #F59E0B;">
            <h3 style="margin: 0 0 16px 0; color: #1F2937; font-size: 18px;">📅 Workshop Schedule</h3>
            
            <table style="width: 100%; border-collapse: collapse; font-size: 15px;">
              <tr style="border-bottom: 1px solid #FDE68A;">
                <td style="padding: 12px 8px; font-weight: 600; color: #92400E; width: 35%;">🚀 Start Date</td>
                <td style="padding: 12px 8px; color: #92400E;">${formattedStartDate}</td>
              </tr>
              <tr style="border-bottom: 1px solid #FDE68A;">
                <td style="padding: 12px 8px; font-weight: 600; color: #92400E;">🏁 End Date</td>
                <td style="padding: 12px 8px; color: #92400E;">${formattedEndDate}</td>
              </tr>
              <tr style="border-bottom: 1px solid #FDE68A;">
                <td style="padding: 12px 8px; font-weight: 600; color: #92400E;">⏱️ Duration</td>
                <td style="padding: 12px 8px; color: #92400E;">${duration} hours</td>
              </tr>
              <tr style="border-bottom: 1px solid #FDE68A;">
                <td style="padding: 12px 8px; font-weight: 600; color: #92400E;">💻 Mode</td>
                <td style="padding: 12px 8px; color: #92400E; text-transform: capitalize;">${mode}</td>
              </tr>
              <tr>
                <td style="padding: 12px 8px; font-weight: 600; color: #92400E;">👨‍🏫 Instructor</td>
                <td style="padding: 12px 8px; color: #92400E;">${instructor}</td>
              </tr>
            </table>
          </div>

          ${mode === 'online' || mode === 'hybrid' ? `
          <!-- Online Access Details -->
          <div style="background: #EFF6FF; border-radius: 12px; padding: 24px; margin: 24px 0; border-left: 4px solid #3B82F6;">
            <h3 style="margin: 0 0 16px 0; color: #1F2937; font-size: 18px;">💻 Online Access Details</h3>
            
            ${onlineDetails?.platform ? `
            <p style="margin: 0 0 12px 0; color: #1E40AF;">
              <strong>Platform:</strong> ${onlineDetails.platform}
            </p>
            ` : ''}
            
            ${onlineDetails?.meetingLink ? `
            <p style="margin: 0 0 12px 0; color: #1E40AF;">
              <strong>Meeting Link:</strong> 
              <a href="${onlineDetails.meetingLink}" style="color: #3B82F6; text-decoration: none; font-weight: 600;">
                Join Meeting
              </a>
            </p>
            ` : ''}
            
            ${onlineDetails?.meetingId ? `
            <p style="margin: 0 0 12px 0; color: #1E40AF;">
              <strong>Meeting ID:</strong> <code style="background: #DBEAFE; padding: 2px 6px; border-radius: 4px;">${onlineDetails.meetingId}</code>
            </p>
            ` : ''}
            
            ${onlineDetails?.passcode ? `
            <p style="margin: 0 0 12px 0; color: #1E40AF;">
              <strong>Passcode:</strong> <code style="background: #DBEAFE; padding: 2px 6px; border-radius: 4px;">${onlineDetails.passcode}</code>
            </p>
            ` : ''}
            
            <p style="margin: 16px 0 0 0; font-size: 14px; color: #1E40AF;">
              <strong>Note:</strong> Meeting details will be shared closer to the workshop date.
            </p>
          </div>
          ` : ''}

          ${mode === 'offline' || mode === 'hybrid' ? `
          <!-- Location Details -->
          <div style="background: #FDF2F8; border-radius: 12px; padding: 24px; margin: 24px 0; border-left: 4px solid #EC4899;">
            <h3 style="margin: 0 0 16px 0; color: #1F2937; font-size: 18px;">📍 Location Details</h3>
            
            ${location?.venue ? `
            <p style="margin: 0 0 12px 0; color: #BE185D;">
              <strong>Venue:</strong> ${location.venue}
            </p>
            ` : ''}
            
            ${location?.address ? `
            <p style="margin: 0 0 12px 0; color: #BE185D;">
              <strong>Address:</strong> ${location.address}
            </p>
            ` : ''}
            
            ${location?.city ? `
            <p style="margin: 0 0 12px 0; color: #BE185D;">
              <strong>City:</strong> ${location.city}
            </p>
            ` : ''}
            
            <p style="margin: 16px 0 0 0; font-size: 14px; color: #BE185D;">
              <strong>Note:</strong> Detailed location information will be shared before the workshop.
            </p>
          </div>
          ` : ''}

          <!-- Next Steps -->
          <div style="background: #F0F9FF; border-radius: 12px; padding: 24px; margin: 24px 0; border-left: 4px solid #0EA5E9;">
            <h3 style="margin: 0 0 16px 0; color: #1F2937; font-size: 18px;">📋 Next Steps</h3>
            
            <ul style="margin: 0; padding-left: 20px; color: #0C4A6E; line-height: 1.6;">
              <li style="margin-bottom: 8px;">Save this email for your records</li>
              <li style="margin-bottom: 8px;">Add the workshop dates to your calendar</li>
              <li style="margin-bottom: 8px;">We'll send you a reminder 24 hours before the workshop</li>
              <li style="margin-bottom: 8px;">Prepare any questions you'd like to ask during the session</li>
              ${mode === 'online' || mode === 'hybrid' ? '<li style="margin-bottom: 8px;">Test your internet connection and camera/microphone</li>' : ''}
            </ul>
          </div>

          <!-- CTA Buttons -->
          <div style="text-align: center; margin: 32px 0;">
            <a href="${baseUrl}/academy/workshop/${workshopSlug}" 
               style="display: inline-block; background: linear-gradient(135deg, #10B981 0%, #059669 100%); color: white; padding: 12px 24px; border-radius: 6px; text-decoration: none; font-weight: 600; margin: 0 8px 8px 0;">
              📖 View Workshop Details
            </a>
            <a href="${baseUrl}/dashboard" 
               style="display: inline-block; background: #6B7280; color: white; padding: 12px 24px; border-radius: 6px; text-decoration: none; font-weight: 600; margin: 0 8px 8px 0;">
              🎯 Go to Dashboard
            </a>
          </div>

          <!-- Support -->
          <div style="background: #F9FAFB; border-radius: 8px; padding: 16px; margin-top: 24px;">
            <p style="margin: 0; font-size: 14px; color: #4B5563; text-align: center;">
              <strong>Need help?</strong> Contact our support team at 
              <a href="mailto:support@rentprompts.com" style="color: #10B981; text-decoration: none;">support@rentprompts.com</a>
            </p>
          </div>
        </div>

        <!-- Footer -->
        <div style="background: #F9FAFB; padding: 20px; text-align: center; border-top: 1px solid #E5E7EB;">
          <p style="font-size: 13px; color: #9CA3AF; margin: 0;">
            © ${new Date().getFullYear()} <a href="${baseUrl}" style="color: #10B981; text-decoration: none;">RentPrompts</a>. All rights reserved.
          </p>
        </div>
      </div>
    </div>
  `;
};
