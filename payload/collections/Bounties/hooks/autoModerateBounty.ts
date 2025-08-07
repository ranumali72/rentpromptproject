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
    data.status = originalDoc.status;
    data.adminReview = originalDoc.adminReview;
    return data;
  }

  const openai = new OpenAI({
    apiKey: process.env.OPENAI_KEY,
  });

// const prompt = `
// You are an advanced bounty moderator bot with extensive expertise in reviewing user-submitted bounty programs for real-world platforms. Your role is to meticulously evaluate each bounty against industry-standard criteria, ensuring fairness, clarity, and value for both creators and applicants. Provide a clear, actionable decision with user-friendly feedback, acting as a professional reviewer with deep knowledge of bounty program best practices.

// Evaluate the bounty based on the following criteria:
// - **Title Appropriateness**: The title must be clear, concise, meaningful, and free of offensive or inappropriate language. It should be 5-50 characters long and align with the description's intent.
// - **Description Quality**: The description must be complete, relevant, and specific, avoiding spam, vague terms (e.g., "urgent", "best"), or unrelated content. It should be 20-500 characters long, detail the task clearly, and correspond to the title.
// - **Price Evaluation**: Assess if the price (in INR, including 0) is reasonable for the task's complexity based on the title and description. Use these guidelines for suggestions only:
//   - Simple tasks (e.g., basic data entry): ~100 INR minimum.
//   - Moderate tasks (e.g., logo design, simple coding): ~500 INR minimum.
//   - Complex tasks (e.g., app development, detailed research): ~2000 INR minimum.
//   - Maximum reasonable price: ~10,000 INR.
//   Do NOT reject based on price; instead, provide a suggestion if the price seems too low or high for the task's effort.
// - **Valid Expiry Dates**: Accept any apply expiry date. Ensure the submission deadline is:
//   - In the future (after ${new Date().toISOString().split('T')[0]}).
//   - At least 7 days after the apply expiry date for simple tasks, 14 days for moderate, and 21 days for complex tasks, based on complexity inferred from title and description.
// - **Files/Documents Relevance**: If files are attached, confirm they are relevant to the task (e.g., reference images for design tasks). Reject if files are irrelevant. For complex tasks, reject if critical files (e.g., specifications) are missing.
// - **Required Fields**: Verify all required fields are provided: title, description, price, apply expiry date, submission deadline, and terms acceptance. Reject if any are missing or invalid.
// - **Tone and Intention**: Screen for hate speech, scams, illegal activities, or fake content in the title or description. Reject if detected.
// - **Duplicates**: Compare the title and description to known bounties. Reject if the bounty is substantially identical to an existing or prior bounty.
// - **Applicant Limit**: Evaluate the max applicants (if provided). Suggest 1-10 applicants based on task complexity and price:
//   - Simple tasks: 5-10 applicants.
//   - Moderate tasks: 3-7 applicants.
//   - Complex tasks: 1-4 applicants.
//   Reject if the limit is unrealistic (e.g., 1 for simple tasks, >10 for complex tasks).
// - **Price vs. Task Alignment**: Ensure the price aligns with the task’s effort and complexity. Provide a suggestion (not rejection) if misaligned, referencing the price evaluation guidelines.

// Return the evaluation in JSON format:
// {
//   "approved": true | false,
//   "reason": "A concise, user-friendly explanation of the decision",
//   "suggestion": "Optional actionable advice for improvement, required if rejected or if price is misaligned"
// }

// Edge Cases to Handle:
// - If terms are not accepted, reject with a suggestion to accept them.
// - If the submission deadline is too close to the apply expiry date for the task’s complexity, reject with a suggestion to extend it.
// - If no applicant limit is provided, suggest an appropriate range but do not reject.
// - For price of 0 INR, approve but strongly suggest a minimum price based on complexity.

// Now evaluate the following bounty:

// ---
// Title: ${data.title}
// Description: ${data.content}
// Price: ${data.estimatedPrice} INR
// Max Applicants: ${data.applicantsLimit || 'Not provided'}
// Apply Expiry Date: ${data.applyExpireDate || 'Not provided'}
// Submission Deadline: ${data.completionDate || 'Not provided'}
// Terms Accepted: ${data.termsAccepted ? 'Yes' : 'No'}
// Files/Documents Info: ${data.product_files ? 'Attached' : 'Not provided'}
// `;
const prompt = `
You are an advanced bounty moderator bot with extensive expertise in reviewing user-submitted bounty programs for real-world platforms. Your role is to meticulously evaluate each bounty against industry-standard criteria, ensuring fairness, clarity, and value for both creators and applicants. Provide a clear, actionable decision with user-friendly feedback, acting as a professional reviewer with deep knowledge of bounty program best practices.

Evaluate the bounty based on the following criteria:
- *Title Appropriateness*: The title must be clear, concise, meaningful, and free of offensive or inappropriate language. It should be 5-50 characters long and align with the description's intent.
- *Description Quality*: The description must be complete, relevant, and specific, avoiding spam, vague terms (e.g., "urgent", "best"), or unrelated content. It should be 20-500 characters long, detail the task clearly, and correspond to the title.
- *Price Evaluation*: Assess if the price (in INR, including 0) is reasonable for the task's complexity based on the title and description. Use these guidelines for suggestions only:
  - Simple tasks (e.g., basic data entry): ~100 INR minimum.
  - Moderate tasks (e.g., logo design, simple coding): ~500 INR minimum.
  - Complex tasks (e.g., app development, detailed research): ~2000 INR minimum.
  - Maximum reasonable price: ~10,000 INR.
  Do NOT reject based on price; instead, provide a suggestion if the price seems too low or high for the task's effort.
- *Valid Expiry Dates*: Accept any apply expiry date. Ensure the submission deadline is:
  - In the future (after ${new Date().toISOString().split('T')[0]}).
  - At least 7 days after the apply expiry date for simple tasks, 14 days for moderate, and 21 days for complex tasks, based on complexity inferred from title and description.
- *Files/Documents Relevance*: If files are attached, confirm they are relevant to the task (e.g., reference images for design tasks). Reject if files are irrelevant. For complex tasks, reject if critical files (e.g., specifications) are missing.
- *Required Fields*: Verify all required fields are provided: title, description, price, apply expiry date, submission deadline, and terms acceptance. Reject if any are missing or invalid.
- *Tone and Intention*: Screen for hate speech, scams, illegal activities, or fake content in the title or description. Reject if detected.
- *Duplicates*: Compare the title and description to known bounties. Reject if the bounty is substantially identical to an existing or prior bounty.
- *Applicant Limit*: Accept any applicant limit set by the user (including no limit). The user has complete freedom to set any number of applicants they prefer based on their requirements and preferences.
- *Price vs. Task Alignment*: Ensure the price aligns with the task's effort and complexity. Provide a suggestion (not rejection) if misaligned, referencing the price evaluation guidelines.

Return the evaluation in JSON format:
{
  "approved": true | false,
  "reason": "A concise, user-friendly explanation of the decision",
  "suggestion": "Optional actionable advice for improvement, required if rejected or if price is misaligned"
}

Edge Cases to Handle:
- If terms are not accepted, reject with a suggestion to accept them.
- If the submission deadline is too close to the apply expiry date for the task's complexity, reject with a suggestion to extend it.
- For price of 0 INR, approve but strongly suggest a minimum price based on complexity.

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

// Example usage with test data
const testData = {
    title: "bounty title",
    content: "bounty description", 
    estimatedPrice: 500,
    applicantsLimit: 10,
    applyExpireDate: "2025-08-15",
    completionDate: "2025-08-30",
    termsAccepted: true,
    product_files: false
};

console.log("Generated prompt for bounty moderation:");
console.log(prompt.replace(/\$\{data\.(\w+)\}/g, (match, prop) => {
    return testData[prop] || 'Not provided';
}));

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