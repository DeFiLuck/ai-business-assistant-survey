import 'dotenv/config';
import express from 'express';
import path from 'path';
import { fileURLToPath } from 'url';
import { createServer as createViteServer } from 'vite';
import {
  createSurveySubmission,
  listSurveySubmissions,
  updateSubmissionNotificationStatus,
} from './src/db/submissions.ts';
import { sendSurveyNotificationEmail } from './src/lib/mailer.ts';
import { sanitizeSurveyPayload, validateSurveyValues } from './src/lib/validation.ts';
import { requireOwnerAuth, type AuthRequest } from './src/middleware/auth.ts';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

async function startServer() {
  const app = express();
  const port = Number(process.env.PORT) || 3000;

  app.set('trust proxy', 1);
  app.use(express.json({ limit: '100kb' }));

  app.get('/api/health', (_req, res) => {
    res.json({ ok: true });
  });

  app.post('/api/submissions', async (req, res) => {
    try {
      const sanitized = sanitizeSurveyPayload(req.body);
      const errors = validateSurveyValues(sanitized);

      if (Object.keys(errors).length > 0) {
        return res.status(400).json({
          error: 'Please complete all required fields and survey questions.',
          fieldErrors: errors,
        });
      }

      const saved = await createSurveySubmission({
        ownerName: sanitized.ownerName,
        businessName: sanitized.businessName,
        contactNumber: sanitized.contactNumber,
        emailAddress: sanitized.emailAddress,
        businessType: sanitized.businessType,
        q1BusinessName: sanitized.q1BusinessName,
        q2BusinessType: sanitized.q2BusinessType,
        q2Other: sanitized.q2Other || null,
        q3OperatingDuration: sanitized.q3OperatingDuration,
        q4PrimaryLocation: sanitized.q4PrimaryLocation,
        q5ContactChannels: sanitized.q5ContactChannels,
        q6DailyEnquiries: sanitized.q6DailyEnquiries,
        q7ResponseMethod: sanitized.q7ResponseMethod,
        q8StruggleOnTime: sanitized.q8StruggleOnTime,
        q9LostCustomer: sanitized.q9LostCustomer,
        q10CommonQuestions: sanitized.q10CommonQuestions,
        q11BiggestChallenge: sanitized.q11BiggestChallenge,
        q11Other: sanitized.q11Other || null,
        q12DailyTimeSpent: sanitized.q12DailyTimeSpent,
        q13SpendLessTime: sanitized.q13SpendLessTime,
        q14InterestedInAi: sanitized.q14InterestedInAi,
        q15AiTasks: sanitized.q15AiTasks,
        q16OperateOffline: sanitized.q16OperateOffline,
        q17ApproveActions: sanitized.q17ApproveActions,
        q18OrderNotifications: sanitized.q18OrderNotifications,
        q19PersonalDashboard: sanitized.q19PersonalDashboard,
        q20RoutineConversations: sanitized.q20RoutineConversations,
        q21BiggestConcern: sanitized.q21BiggestConcern,
        q22MonthlyPricing: sanitized.q22MonthlyPricing,
        q23ValuableFeature: sanitized.q23ValuableFeature,
        q24WillingToTry: sanitized.q24WillingToTry,
        q25AdditionalSuggestions: sanitized.q25AdditionalSuggestions || null,
        notificationSent: false,
        notificationStatus: 'pending',
      });

      const emailResult = await sendSurveyNotificationEmail(saved);
      await updateSubmissionNotificationStatus(
        saved.id,
        emailResult.sent,
        emailResult.status
      );

      return res.status(201).json({
        success: true,
        submissionId: saved.id,
      });
    } catch (error) {
      console.error('Error submitting survey:', error);
      return res.status(500).json({
        error: 'We could not save your survey right now. Please try again in a moment.',
      });
    }
  });

  app.get('/api/owner/me', requireOwnerAuth, (req: AuthRequest, res) => {
    return res.json({
      authorized: true,
      email: req.user?.email || '',
    });
  });

  app.get('/api/submissions', requireOwnerAuth, async (_req: AuthRequest, res) => {
    try {
      const submissions = await listSurveySubmissions();
      return res.json({ submissions });
    } catch (error) {
      console.error('Failed to list submissions:', error);
      return res.status(500).json({
        error: 'Unable to retrieve survey submissions.',
      });
    }
  });

  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(__dirname, 'dist');
    app.use(express.static(distDir));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(distDir, 'index.html'));
    });
  }

  app.listen(port, '0.0.0.0', () => {
    console.log(`Server listening on http://0.0.0.0:${port}`);
  });
}

startServer();
