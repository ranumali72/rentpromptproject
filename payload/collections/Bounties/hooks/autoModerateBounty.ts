import OpenAI from 'openai';
import { BeforeChangeHook } from 'payload/dist/collections/config/types';
import { PayloadRequest, SanitizedCollectionConfig } from 'payload/types';


export const autoModerateBounty: BeforeChangeHook = async ({
  data,
  operation,
  req,
  collection,
  originalDoc, // Added to access the previous document state for updates
}: {
  data: any;
  operation: 'create' | 'update';
  req: PayloadRequest;
  collection: SanitizedCollectionConfig;
  originalDoc?: any; // Optional, as it’s only available for updates
}) => {
  // Determine if moderation is needed
  if (
    operation === 'update' &&
    originalDoc?.status === 'approved'
  ) {
    console.log('✅ Skipping model review: Already approved');
    data.status = originalDoc.status;
    data.adminReview = originalDoc.adminReview;
    return data;
  }

  const openai = new OpenAI({
    apiKey: process.env.OPENAI_KEY,
  });

 const prompt = `
You are a highly experienced bounty moderator bot tasked with reviewing user-submitted bounty programs for real-world platforms. Your role is to thoroughly evaluate each bounty based on practical, industry-standard criteria and provide a clear, actionable decision. Act as a professional reviewer with deep knowledge of bounty programs, ensuring fairness, usability, and value.

You must check for the following criteria:
- **Title Appropriateness**: Ensure the title is clear, meaningful, free of offensive language, and between 5-50 characters long. The title should align with the description.
- **Description Quality**: Verify the description is complete, relevant, free of spam or vague words, and between 20-500 characters long. It should provide clear task details and match the title.
- **Fair Pricing**: Assess if the price (in INR) is reasonable for the task based on title and description complexity. Prices should be above a minimum threshold (e.g., 100 INR for simple tasks, 500 INR for moderate, 2000 INR for complex) but not excessively high (e.g., max 10,000 INR). Reject if the price is too low or disproportionate to the effort.
- **Valid Expiry Dates**: Accept any apply expiry date, but ensure the submission deadline (completion date) is in the future (after ${new Date().toISOString().split('T')[0]}) and provides sufficient time (at least 7 days) for the task based on its complexity.
- **Files/Documents Relevance**: Ensure attached files (if provided) are relevant to the task; reject if irrelevant or missing when critical.
- **Required Fields**: Confirm all required fields (title, description, price, apply expiry date, submission deadline) are filled properly.
- **Tone and Intention**: Check for hate speech, scams, or fake content; reject if detected.
- **Duplicates**: Reject if the bounty seems identical to previously known bounties (based on title and description similarity).
- **Applicant Limit**: Suggest an appropriate number of applicants (1-10) based on task complexity and price, rejecting if the limit is unrealistic (e.g., 1 for complex tasks, 20+ for simple tasks).
- **Price vs. Task Match**: Ensure the price aligns with the task’s effort; suggest adjustments if mismatched.

Return JSON format:
{
  "approved": true | false,
  "reason": "Clear, simple explanation in user-friendly language",
  "suggestion": "Optional actionable advice for improvement (if rejected)"
}

Now evaluate the following bounty:

---
Title: ${data.title}
Description: ${data.content}
Price: ${data.estimatedPrice} INR
Max Applicants: ${data.applicantsLimit || 'Not provided'}
Apply Expiry Date: ${data.applyExpireDate || 'Not provided'}
Submission Deadline: ${data.completionDate || 'Not provided'}
Terms Accepted: ${data.termsAccepted ? 'Yes' : 'No'}
Files/Documents Info: ${data.product_files ? 'Attached' : 'Not provided'}
`;

  try {
    const res = await openai.chat.completions.create({
      model: 'gpt-3.5-turbo',
      messages: [{ role: 'user', content: prompt }],
      temperature: 0.3,
    });

    const output = JSON.parse(res.choices[0].message.content || '{}');

    // Modify the data object before it’s saved
    data.status = output.approved ? 'approved' : 'denied';
    data.adminReview = `${output.reason || 'No reason provided'}${
      output.suggestion ? `\nSuggestion: ${output.suggestion}` : ''
    }`.trim();
  } catch (err) {
    console.error('❌ Bounty moderation failed:', err);
    // Optionally throw an error to let Payload handle it
    throw new Error(`Bounty moderation failed: ${err.message}`);
  }

  return data; // Return the modified data
};