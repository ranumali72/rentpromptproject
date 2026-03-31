export const getPayoutStatusEmailHTML = ({
  userName,
  withdrawAmount,
  status,
  logoUrl,
}: {
  userName: string;
  withdrawAmount: number;
  status: "submitted" | "processed" | "completed" | "denied";
  logoUrl?: string;
}) => {
  const statusText = {
    submitted: "We have received your request. It is under process.",
    processed: "Your payout request is currently being processed.",
    completed: "Your payout has been completed successfully.",
    denied: "Your payout request has been denied. Contact support for details.",
  }[status];

  const statusColor = {
    submitted: "#2563EB",
    processed: "#D97706",
    completed: "#10B981",
    denied: "#EF4444",
  }[status];

  return `
    <div style="font-family: 'Segoe UI', sans-serif; background-color: #f9fafb; padding: 30px;">
      <div style="max-width: 600px; margin: auto; background-color: #fff; border-radius: 12px; box-shadow: 0 4px 12px rgba(0,0,0,0.06); overflow: hidden;">
        <div style="text-align: center; background: #1F2937; padding: 24px;">
          <img src="${logoUrl}" alt="RentPrompts Logo" style="height: 60px;" />
        </div>
        <div style="padding: 30px;">
          <p style="font-size: 16px; color: #374151;">Hello <strong>${userName}</strong>,</p>
          <p style="font-size: 16px; color: #4B5563;">
            Your payout request of ₹${withdrawAmount} has been <strong style="color: ${statusColor}; text-transform: capitalize;">${status}</strong>.
          </p>
          <p style="font-size: 16px; color: #4B5563;">${statusText}</p>
        </div>
        <div style="background-color: #F3F4F6; text-align: center; padding: 20px;">
          <p style="font-size: 13px; color: #6B7280;">© ${new Date().getFullYear()} RentPrompts. All rights reserved.</p>
        </div>
      </div>
    </div>
  `;
};
