import { desc, eq } from 'drizzle-orm';
import { db } from './index.ts';
import {
  surveySubmissions,
  type NewSurveySubmissionRecord,
  type SurveySubmissionRecord,
} from './schema.ts';

export async function createSurveySubmission(
  payload: NewSurveySubmissionRecord
): Promise<SurveySubmissionRecord> {
  try {
    const result = await db.insert(surveySubmissions).values(payload).returning();
    return result[0];
  } catch (error) {
    console.error('Failed to save survey submission:', error);
    throw new Error('Unable to save your survey response. Please try again.', { cause: error });
  }
}

export async function updateSubmissionNotificationStatus(
  id: number,
  sent: boolean,
  status: string
): Promise<void> {
  try {
    await db
      .update(surveySubmissions)
      .set({
        notificationSent: sent,
        notificationStatus: status,
      })
      .where(eq(surveySubmissions.id, id));
  } catch (error) {
    console.error('Failed to update notification status:', error);
  }
}

export async function listSurveySubmissions(): Promise<SurveySubmissionRecord[]> {
  try {
    return await db
      .select()
      .from(surveySubmissions)
      .orderBy(desc(surveySubmissions.createdAt));
  } catch (error) {
    console.error('Failed to fetch survey submissions:', error);
    throw new Error('Unable to load survey submissions right now.', { cause: error });
  }
}
