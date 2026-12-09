import {
  SURVEY_QUESTIONS,
  type SurveyFormValues,
} from '../data/surveyQuestions.ts';

export type ValidationErrors = Partial<Record<keyof SurveyFormValues, string>>;

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function cleanString(value: unknown, maxLength = 2000): string {
  if (typeof value !== 'string') return '';
  return value.trim().slice(0, maxLength);
}

function cleanStringArray(value: unknown, allowedOptions?: readonly string[]): string[] {
  if (!Array.isArray(value)) return [];
  const unique = new Set<string>();
  for (const item of value) {
    if (typeof item !== 'string') continue;
    const trimmed = item.trim();
    if (!trimmed) continue;
    if (allowedOptions && !allowedOptions.includes(trimmed)) continue;
    unique.add(trimmed);
  }
  return Array.from(unique);
}

export function sanitizeSurveyPayload(raw: unknown): SurveyFormValues {
  const obj = typeof raw === 'object' && raw !== null ? (raw as Record<string, unknown>) : {};

  const q5Def = SURVEY_QUESTIONS.find((q) => q.key === 'q5ContactChannels');
  const q15Def = SURVEY_QUESTIONS.find((q) => q.key === 'q15AiTasks');

  return {
    ownerName: cleanString(obj.ownerName, 160),
    businessName: cleanString(obj.businessName, 200),
    contactNumber: cleanString(obj.contactNumber, 40),
    emailAddress: cleanString(obj.emailAddress, 200),
    businessType: cleanString(obj.businessType, 160),

    q1BusinessName: cleanString(obj.q1BusinessName, 200),
    q2BusinessType: cleanString(obj.q2BusinessType, 160),
    q2Other: cleanString(obj.q2Other, 200),
    q3OperatingDuration: cleanString(obj.q3OperatingDuration, 120),
    q4PrimaryLocation: cleanString(obj.q4PrimaryLocation, 120),
    q5ContactChannels: cleanStringArray(obj.q5ContactChannels, q5Def?.options),
    q6DailyEnquiries: cleanString(obj.q6DailyEnquiries, 120),
    q7ResponseMethod: cleanString(obj.q7ResponseMethod, 120),
    q8StruggleOnTime: cleanString(obj.q8StruggleOnTime, 60),
    q9LostCustomer: cleanString(obj.q9LostCustomer, 60),
    q10CommonQuestions: cleanString(obj.q10CommonQuestions, 3000),
    q11BiggestChallenge: cleanString(obj.q11BiggestChallenge, 160),
    q11Other: cleanString(obj.q11Other, 200),
    q12DailyTimeSpent: cleanString(obj.q12DailyTimeSpent, 120),
    q13SpendLessTime: cleanString(obj.q13SpendLessTime, 60),
    q14InterestedInAi: cleanString(obj.q14InterestedInAi, 60),
    q15AiTasks: cleanStringArray(obj.q15AiTasks, q15Def?.options),
    q16OperateOffline: cleanString(obj.q16OperateOffline, 60),
    q17ApproveActions: cleanString(obj.q17ApproveActions, 120),
    q18OrderNotifications: cleanString(obj.q18OrderNotifications, 60),
    q19PersonalDashboard: cleanString(obj.q19PersonalDashboard, 60),
    q20RoutineConversations: cleanString(obj.q20RoutineConversations, 60),
    q21BiggestConcern: cleanString(obj.q21BiggestConcern, 160),
    q22MonthlyPricing: cleanString(obj.q22MonthlyPricing, 120),
    q23ValuableFeature: cleanString(obj.q23ValuableFeature, 3000),
    q24WillingToTry: cleanString(obj.q24WillingToTry, 60),
    q25AdditionalSuggestions: cleanString(obj.q25AdditionalSuggestions, 3000),
  };
}

export function validateSurveyValues(values: SurveyFormValues): ValidationErrors {
  const errors: ValidationErrors = {};

  if (!values.ownerName) {
    errors.ownerName = 'Please enter your full name.';
  }
  if (!values.businessName) {
    errors.businessName = 'Please enter your business name.';
  }
  const digitsCount = values.contactNumber.replace(/\D/g, '').length;
  if (!values.contactNumber || digitsCount < 7) {
    errors.contactNumber = 'Please enter a valid contact phone number.';
  }
  if (!values.emailAddress || !EMAIL_PATTERN.test(values.emailAddress)) {
    errors.emailAddress = 'Please enter a valid email address.';
  }
  if (!values.businessType) {
    errors.businessType = 'Please select or enter your type of business.';
  }

  for (const question of SURVEY_QUESTIONS) {
    if (!question.required) continue;

    if (question.type === 'checkbox') {
      const selected = values[question.key];
      if (!Array.isArray(selected) || selected.length === 0) {
        errors[question.key] = 'Please select at least one option.';
      }
    } else {
      const answer = values[question.key];
      if (typeof answer !== 'string' || !answer.trim()) {
        errors[question.key] = 'Please provide an answer to this question.';
      } else if (
        question.options &&
        question.type === 'radio' &&
        !question.options.includes(answer)
      ) {
        errors[question.key] = 'Please select one of the listed choices.';
      }
    }
  }

  return errors;
}
