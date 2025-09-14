import { Resend } from 'resend';

const resend = new Resend('re_g6hutZCM_HW51dVW2cA23c1qRs9fZD8dp');

const resendTransport = {
  sendMail: async (options) => {
    const { to, subject, html, from } = options as any;
    try {
      const fromName = process.env.EMAIL_FROM_NAME || 'RentPrompts';
      const fromAddress = process.env.EMAIL_FROM_ADDRESS || 'business@rentprompts.com';
      const fromHeader = from || `${fromName} <${fromAddress}>`;
      const data = await resend.emails.send({
        from: fromHeader,
        to: to,
        subject: subject,
        html: html,
      });
      // console.log('Email sent successfully', data);
    } catch (error) {
      console.error('Error sending email', error);
      throw error;
    }
  },
  verify: () => {
    // No-op verify method
    console.log('Transport verification skipped');
  },
};

export const resendEmailConfig = {
  fromName: process.env.EMAIL_FROM_NAME || 'RentPrompts',
  fromAddress: process.env.EMAIL_FROM_ADDRESS || 'business@rentprompts.com',
  transport: resendTransport,
};
