import { SURVEY_QUESTIONS } from '../data/surveyQuestions.ts';
import type { SurveySubmissionRecord } from '../db/schema.ts';

function escapeHtml(input: string): string {
  return input
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&#39;');
}

function getNotificationRecipient(): string {
  const configured = (process.env.SURVEY_NOTIFICATION_EMAIL || '').trim();
  return configured || 'goodyvesta@gmail.com';
}

function formatQuestionAnswer(
  submission: SurveySubmissionRecord,
  key: keyof SurveySubmissionRecord
): string {
  const val = submission[key];
  if (Array.isArray(val)) {
    return val.length > 0 ? val.join(', ') : 'None selected';
  }
  if (typeof val === 'string' && val.trim()) {
    if (key === 'q2BusinessType' && val === 'Other' && submission.q2Other) {
      return `Other (${submission.q2Other})`;
    }
    if (key === 'q11BiggestChallenge' && val === 'Other' && submission.q11Other) {
      return `Other (${submission.q11Other})`;
    }
    return val;
  }
  return 'Not provided';
}

export async function sendSurveyNotificationEmail(
  submission: SurveySubmissionRecord
): Promise<{ sent: boolean; status: string }> {
  const apiKey = (process.env.RESEND_API_KEY || '').trim();
  if (!apiKey) {
    console.warn('RESEND_API_KEY is not configured; email notification deferred.');
    return { sent: false, status: 'pending_api_key' };
  }

  const recipient = getNotificationRecipient();
  const fromAddress =
    (process.env.RESEND_FROM_EMAIL || '').trim() ||
    'AI Business Assistant <onboarding@resend.dev>';

  const questionRowsHtml = SURVEY_QUESTIONS.map((q) => {
    const answerText = formatQuestionAnswer(submission, q.key);
    return `
      <tr>
        <td style="padding:10px 12px;border-bottom:1px solid #e2e8f0;vertical-align:top;width:48%;color:#0f172a;font-weight:600;font-size:13px;">
          ${escapeHtml(q.prompt)}
        </td>
        <td style="padding:10px 12px;border-bottom:1px solid #e2e8f0;vertical-align:top;color:#334155;font-size:13px;">
          ${escapeHtml(answerText)}
        </td>
      </tr>
    `;
  }).join('');

  const htmlBody = `
    <div style="font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; max-width: 720px; margin: 0 auto; color: #0f172a; padding: 24px;">
      <div style="border-bottom: 2px solid #1e293b; padding-bottom: 14px; margin-bottom: 20px;">
        <h1 style="margin: 0; font-size: 20px; color: #0f172a;">New AI Business Assistant Survey Submission</h1>
        <p style="margin: 6px 0 0; font-size: 13px; color: #475569;">
          Submission #${submission.id} · Submitted on ${escapeHtml(new Date(submission.createdAt).toUTCString())}
        </p>
      </div>

      <h2 style="font-size: 15px; color: #1e293b; margin: 0 0 10px;">Business Owner Contact Information</h2>
      <table style="width: 100%; border-collapse: collapse; margin-bottom: 24px; border: 1px solid #e2e8f0;">
        <tr>
          <td style="padding: 8px 12px; border-bottom: 1px solid #e2e8f0; font-weight: 600; width: 35%; font-size: 13px;">Owner Name</td>
          <td style="padding: 8px 12px; border-bottom: 1px solid #e2e8f0; font-size: 13px;">${escapeHtml(submission.ownerName)}</td>
        </tr>
        <tr>
          <td style="padding: 8px 12px; border-bottom: 1px solid #e2e8f0; font-weight: 600; font-size: 13px;">Business Name</td>
          <td style="padding: 8px 12px; border-bottom: 1px solid #e2e8f0; font-size: 13px;">${escapeHtml(submission.businessName)}</td>
        </tr>
        <tr>
          <td style="padding: 8px 12px; border-bottom: 1px solid #e2e8f0; font-weight: 600; font-size: 13px;">Contact Number</td>
          <td style="padding: 8px 12px; border-bottom: 1px solid #e2e8f0; font-size: 13px;">${escapeHtml(submission.contactNumber)}</td>
        </tr>
        <tr>
          <td style="padding: 8px 12px; border-bottom: 1px solid #e2e8f0; font-weight: 600; font-size: 13px;">Email Address</td>
          <td style="padding: 8px 12px; border-bottom: 1px solid #e2e8f0; font-size: 13px;">${escapeHtml(submission.emailAddress)}</td>
        </tr>
        <tr>
          <td style="padding: 8px 12px; font-weight: 600; font-size: 13px;">Type of Business</td>
          <td style="padding: 8px 12px; font-size: 13px;">${escapeHtml(submission.businessType)}</td>
        </tr>
      </table>

      <h2 style="font-size: 15px; color: #1e293b; margin: 0 0 10px;">Completed Survey Responses</h2>
      <table style="width: 100%; border-collapse: collapse; border: 1px solid #e2e8f0;">
        ${questionRowsHtml}
      </table>
    </div>
  `;

  const textLines = [
    `New AI Business Assistant Survey Submission (#${submission.id})`,
    `Submitted: ${new Date(submission.createdAt).toUTCString()}`,
    '',
    'BUSINESS OWNER INFORMATION',
    `Your Name: ${submission.ownerName}`,
    `Business Name: ${submission.businessName}`,
    `Contact Number: ${submission.contactNumber}`,
    `Email Address: ${submission.emailAddress}`,
    `Type of Business: ${submission.businessType}`,
    '',
    'SURVEY RESPONSES',
    ...SURVEY_QUESTIONS.map(
      (q) => `${q.prompt}\nAnswer: ${formatQuestionAnswer(submission, q.key)}\n`
    ),
  ].join('\n');

  try {
    const response = await fetch('https://api.resend.com/emails', {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${apiKey}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        from: fromAddress,
        to: [recipient],
        reply_to: submission.emailAddress,
        subject: `New Business Owner Survey: ${submission.businessName} (${submission.ownerName})`,
        html: htmlBody,
        text: textLines,
      }),
    });

    if (!response.ok) {
      const errorText = await response.text();
      console.error('Resend API error:', response.status, errorText);
      return { sent: false, status: `provider_error_${response.status}` };
    }

    return { sent: true, status: 'sent' };
  } catch (error) {
    console.error('Error sending email notification:', error);
    return { sent: false, status: 'delivery_failed' };
  }
}
