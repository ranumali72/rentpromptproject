
export const newApplicantTemplate = ({
    userName,
    bountyTitle,
    bountySlug,
    applicant,
    logoUrl,
    baseUrl,
  }: {
    userName: string;
    bountyTitle: string;
    bountySlug: string;
    applicant: {
      userName?: string;
      linkedin?: string;
      phone?: string;
      approach?: string;
    };
    logoUrl: any;
    baseUrl:string;
  }) => `
    <div style="font-family: Arial, sans-serif; background-color: #f9f9f9;">
      <div style="max-width: 600px; margin: auto; background: #ffffff; border-radius: 10px; overflow: hidden; box-shadow: 0 0 10px rgba(0,0,0,0.05);">
        
        <div style="text-align: center; padding: 20px; background-color: #222831; border-radius: 10px;">
          <img src=" ${logoUrl}" alt="Company Logo" style="height: 60px;" />
         
        </div>
  
        <div style="padding: 30px;">
          <p style="font-size: 16px;">Hello <strong>${userName}</strong>,</p>
          
          <p style="font-size: 16px;">
            <strong>${applicant.userName || "Someone"}</strong> has applied to your bounty 
            <a href="${baseUrl}/bounties/${bountySlug}" style="color: #007bff;"><strong>${bountyTitle}</strong></a>.
          </p>
  
          <table style="margin-top: 20px; font-size: 15px; width: 100%;">
            <tr>
              <td style="padding: 8px; font-weight: bold;">LinkedIn:</td>
              <td style="padding: 8px;">${applicant.linkedin || "Not Available"}</td>
            </tr>
            <tr>
              <td style="padding: 8px; font-weight: bold;">Phone:</td>
              <td style="padding: 8px;">${applicant.phone || "Not Available"}</td>
            </tr>
            <tr>
              <td style="padding: 8px; font-weight: bold;">Approach:</td>
              <td style="padding: 8px;">${applicant.approach || "Not Available"}</td>
            </tr>
          </table>
  
          <p style="margin-top: 30px; font-size: 14px; color: #888;">
            You received this email because you're the owner of this bounty.
          </p>
        </div>
  
        <div style="text-align: center; padding: 15px; background-color: #eeeeee; font-size: 13px; color: #666;">
          &copy; ${new Date().getFullYear()}  <a href="https://rentprompts.com/" style="color: #666;">Rentprompts.com</a>. All rights reserved.
        </div>
  
      </div>
    </div>
  `;
  