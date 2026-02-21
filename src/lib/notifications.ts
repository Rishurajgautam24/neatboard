export interface NotificationPayload {
  to: string;
  subject: string;
  body: string;
}

export async function sendMatchNotification(payload: NotificationPayload) {
  console.log("[Email Notification]", {
    to: payload.to,
    subject: payload.subject,
    preview: payload.body.substring(0, 100),
  });

  return { success: true, message: "Notification logged (placeholder)" };
}

export async function sendMatchFoundEmail(
  candidateEmail: string,
  candidateName: string,
  referrerName: string,
  companyName: string,
  matchScore: number,
) {
  return sendMatchNotification({
    to: candidateEmail,
    subject: `New Referral Match: ${companyName} (${matchScore}%)`,
    body: `
Hi ${candidateName},

Great news! You've been matched with a referrer who can help you get hired at ${companyName}.

Match Details:
- Referrer: ${referrerName}
- Company: ${companyName}
- Match Score: ${matchScore}%

Visit your dashboard to learn more and request a referral.

Best,
The EasyResume Team
    `.trim(),
  });
}
