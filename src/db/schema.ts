import { boolean, jsonb, pgTable, serial, text, timestamp } from 'drizzle-orm/pg-core';

export const users = pgTable('users', {
  id: serial('id').primaryKey(),
  uid: text('uid').notNull().unique(),
  email: text('email').notNull(),
  createdAt: timestamp('created_at').defaultNow().notNull(),
});

export const surveySubmissions = pgTable('survey_submissions', {
  id: serial('id').primaryKey(),
  ownerName: text('owner_name').notNull(),
  businessName: text('business_name').notNull(),
  contactNumber: text('contact_number').notNull(),
  emailAddress: text('email_address').notNull(),
  businessType: text('business_type').notNull(),

  q1BusinessName: text('q1_business_name').notNull(),
  q2BusinessType: text('q2_business_type').notNull(),
  q2Other: text('q2_other'),
  q3OperatingDuration: text('q3_operating_duration').notNull(),
  q4PrimaryLocation: text('q4_primary_location').notNull(),

  q5ContactChannels: jsonb('q5_contact_channels').$type<string[]>().notNull(),
  q6DailyEnquiries: text('q6_daily_enquiries').notNull(),
  q7ResponseMethod: text('q7_response_method').notNull(),
  q8StruggleOnTime: text('q8_struggle_on_time').notNull(),
  q9LostCustomer: text('q9_lost_customer').notNull(),
  q10CommonQuestions: text('q10_common_questions').notNull(),

  q11BiggestChallenge: text('q11_biggest_challenge').notNull(),
  q11Other: text('q11_other'),
  q12DailyTimeSpent: text('q12_daily_time_spent').notNull(),
  q13SpendLessTime: text('q13_spend_less_time').notNull(),

  q14InterestedInAi: text('q14_interested_in_ai').notNull(),
  q15AiTasks: jsonb('q15_ai_tasks').$type<string[]>().notNull(),
  q16OperateOffline: text('q16_operate_offline').notNull(),
  q17ApproveActions: text('q17_approve_actions').notNull(),
  q18OrderNotifications: text('q18_order_notifications').notNull(),

  q19PersonalDashboard: text('q19_personal_dashboard').notNull(),
  q20RoutineConversations: text('q20_routine_conversations').notNull(),
  q21BiggestConcern: text('q21_biggest_concern').notNull(),
  q22MonthlyPricing: text('q22_monthly_pricing').notNull(),

  q23ValuableFeature: text('q23_valuable_feature').notNull(),
  q24WillingToTry: text('q24_willing_to_try').notNull(),
  q25AdditionalSuggestions: text('q25_additional_suggestions'),

  notificationSent: boolean('notification_sent').default(false).notNull(),
  notificationStatus: text('notification_status').default('pending').notNull(),
  createdAt: timestamp('created_at').defaultNow().notNull(),
});

export type SurveySubmissionRecord = typeof surveySubmissions.$inferSelect;
export type NewSurveySubmissionRecord = typeof surveySubmissions.$inferInsert;
