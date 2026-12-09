export type QuestionInputType = 'text' | 'radio' | 'checkbox' | 'textarea';

export interface SurveyQuestionDef {
  number: number;
  key: SurveyQuestionKey;
  section: string;
  sectionTitle: string;
  prompt: string;
  type: QuestionInputType;
  options?: readonly string[];
  required: boolean;
  allowOtherText?: boolean;
  otherKey?: 'q2Other' | 'q11Other';
  placeholder?: string;
}

export type SurveyQuestionKey =
  | 'q1BusinessName'
  | 'q2BusinessType'
  | 'q3OperatingDuration'
  | 'q4PrimaryLocation'
  | 'q5ContactChannels'
  | 'q6DailyEnquiries'
  | 'q7ResponseMethod'
  | 'q8StruggleOnTime'
  | 'q9LostCustomer'
  | 'q10CommonQuestions'
  | 'q11BiggestChallenge'
  | 'q12DailyTimeSpent'
  | 'q13SpendLessTime'
  | 'q14InterestedInAi'
  | 'q15AiTasks'
  | 'q16OperateOffline'
  | 'q17ApproveActions'
  | 'q18OrderNotifications'
  | 'q19PersonalDashboard'
  | 'q20RoutineConversations'
  | 'q21BiggestConcern'
  | 'q22MonthlyPricing'
  | 'q23ValuableFeature'
  | 'q24WillingToTry'
  | 'q25AdditionalSuggestions';

export const BUSINESS_TYPE_OPTIONS = [
  'Retail / Shopping',
  'Fashion / Clothing',
  'Food / Restaurant',
  'Beauty / Cosmetics',
  'Electronics',
  'Real Estate',
  'Services',
  'Other',
] as const;

export interface SurveySectionMeta {
  id: string;
  title: string;
}

export const SURVEY_SECTIONS: SurveySectionMeta[] = [
  { id: 'section-1', title: 'SECTION 1: BUSINESS INFORMATION' },
  { id: 'section-2', title: 'SECTION 2: CUSTOMER COMMUNICATION' },
  { id: 'section-3', title: 'SECTION 3: BUSINESS CHALLENGES' },
  { id: 'section-4', title: 'SECTION 4: AI BUSINESS ASSISTANT' },
  { id: 'section-5', title: 'SECTION 5: BUSINESS CONTROL AND PRICING' },
  { id: 'section-6', title: 'SECTION 6: FINAL FEEDBACK' },
];

export const SURVEY_QUESTIONS: SurveyQuestionDef[] = [
  {
    number: 1,
    key: 'q1BusinessName',
    section: 'section-1',
    sectionTitle: 'SECTION 1: BUSINESS INFORMATION',
    prompt: '1. What is the name of your business?',
    type: 'text',
    required: true,
    placeholder: 'Enter your business name',
  },
  {
    number: 2,
    key: 'q2BusinessType',
    section: 'section-1',
    sectionTitle: 'SECTION 1: BUSINESS INFORMATION',
    prompt: '2. What type of business do you operate?',
    type: 'radio',
    options: BUSINESS_TYPE_OPTIONS,
    required: true,
    allowOtherText: true,
    otherKey: 'q2Other',
  },
  {
    number: 3,
    key: 'q3OperatingDuration',
    section: 'section-1',
    sectionTitle: 'SECTION 1: BUSINESS INFORMATION',
    prompt: '3. How long have you been operating?',
    type: 'radio',
    options: [
      'Less than 1 year',
      '1–3 years',
      '4–6 years',
      'More than 6 years',
    ],
    required: true,
  },
  {
    number: 4,
    key: 'q4PrimaryLocation',
    section: 'section-1',
    sectionTitle: 'SECTION 1: BUSINESS INFORMATION',
    prompt: '4. Where do you primarily conduct your business?',
    type: 'radio',
    options: ['Physical shop', 'Online', 'Both online and offline'],
    required: true,
  },
  {
    number: 5,
    key: 'q5ContactChannels',
    section: 'section-2',
    sectionTitle: 'SECTION 2: CUSTOMER COMMUNICATION',
    prompt: '5. How do customers usually contact your business?',
    type: 'checkbox',
    options: [
      'WhatsApp',
      'Phone calls',
      'Instagram',
      'Facebook',
      'Website',
      'Physical visits',
    ],
    required: true,
  },
  {
    number: 6,
    key: 'q6DailyEnquiries',
    section: 'section-2',
    sectionTitle: 'SECTION 2: CUSTOMER COMMUNICATION',
    prompt: '6. Approximately how many customer enquiries do you receive daily?',
    type: 'radio',
    options: ['1–10', '11–30', '31–50', '51–100', 'More than 100'],
    required: true,
  },
  {
    number: 7,
    key: 'q7ResponseMethod',
    section: 'section-2',
    sectionTitle: 'SECTION 2: CUSTOMER COMMUNICATION',
    prompt: '7. How do you currently respond to customer enquiries?',
    type: 'radio',
    options: [
      'Personally',
      'Through employees',
      'Automated messages',
      'A combination of these',
    ],
    required: true,
  },
  {
    number: 8,
    key: 'q8StruggleOnTime',
    section: 'section-2',
    sectionTitle: 'SECTION 2: CUSTOMER COMMUNICATION',
    prompt: '8. Do you sometimes struggle to respond to all customer messages on time?',
    type: 'radio',
    options: ['Yes', 'No', 'Sometimes'],
    required: true,
  },
  {
    number: 9,
    key: 'q9LostCustomer',
    section: 'section-2',
    sectionTitle: 'SECTION 2: CUSTOMER COMMUNICATION',
    prompt:
      "9. Have you ever lost a potential customer because you couldn't respond quickly enough?",
    type: 'radio',
    options: ['Yes', 'No', 'Not sure'],
    required: true,
  },
  {
    number: 10,
    key: 'q10CommonQuestions',
    section: 'section-2',
    sectionTitle: 'SECTION 2: CUSTOMER COMMUNICATION',
    prompt: '10. What are the most common questions customers ask your business?',
    type: 'textarea',
    required: true,
    placeholder: 'For example: prices, delivery timelines, product availability, store location...',
  },
  {
    number: 11,
    key: 'q11BiggestChallenge',
    section: 'section-3',
    sectionTitle: 'SECTION 3: BUSINESS CHALLENGES',
    prompt: '11. What is your biggest challenge when dealing with customers?',
    type: 'radio',
    options: [
      'Too many messages',
      'Repeated questions',
      'Late-night enquiries',
      'Managing orders',
      'Following up with customers',
      'Handling complaints',
      'Converting enquiries into sales',
      'Other',
    ],
    required: true,
    allowOtherText: true,
    otherKey: 'q11Other',
  },
  {
    number: 12,
    key: 'q12DailyTimeSpent',
    section: 'section-3',
    sectionTitle: 'SECTION 3: BUSINESS CHALLENGES',
    prompt: '12. How much time do you spend responding to customers daily?',
    type: 'radio',
    options: [
      'Less than 1 hour',
      '1–3 hours',
      '4–6 hours',
      'More than 6 hours',
    ],
    required: true,
  },
  {
    number: 13,
    key: 'q13SpendLessTime',
    section: 'section-3',
    sectionTitle: 'SECTION 3: BUSINESS CHALLENGES',
    prompt:
      '13. Would you prefer to spend less time responding to messages and more time managing other aspects of your business?',
    type: 'radio',
    options: ['Yes', 'No', 'Maybe'],
    required: true,
  },
  {
    number: 14,
    key: 'q14InterestedInAi',
    section: 'section-4',
    sectionTitle: 'SECTION 4: AI BUSINESS ASSISTANT',
    prompt:
      '14. Would you be interested in a website or chatbot that communicates with your customers automatically on your behalf?',
    type: 'radio',
    options: ['Yes', 'No', 'Maybe'],
    required: true,
  },
  {
    number: 15,
    key: 'q15AiTasks',
    section: 'section-4',
    sectionTitle: 'SECTION 4: AI BUSINESS ASSISTANT',
    prompt: '15. Which tasks would you like an AI assistant to handle? (Select all that apply.)',
    type: 'checkbox',
    options: [
      'Answer customer enquiries',
      'Display products and prices',
      'Explain services',
      'Receive orders',
      'Book appointments',
      'Check product availability',
      'Provide payment instructions',
      'Send order updates',
      'Handle frequently asked questions',
      'Follow up with customers',
      'Handle basic complaints',
    ],
    required: true,
  },
  {
    number: 16,
    key: 'q16OperateOffline',
    section: 'section-4',
    sectionTitle: 'SECTION 4: AI BUSINESS ASSISTANT',
    prompt:
      '16. Would you like the AI assistant to operate even when you are offline or unavailable?',
    type: 'radio',
    options: ['Yes', 'No', 'Maybe'],
    required: true,
  },
  {
    number: 17,
    key: 'q17ApproveActions',
    section: 'section-4',
    sectionTitle: 'SECTION 4: AI BUSINESS ASSISTANT',
    prompt:
      '17. Would you want to review and approve certain actions before the AI completes them?',
    type: 'radio',
    options: ['Yes', 'No', 'Only for important transactions'],
    required: true,
  },
  {
    number: 18,
    key: 'q18OrderNotifications',
    section: 'section-4',
    sectionTitle: 'SECTION 4: AI BUSINESS ASSISTANT',
    prompt:
      '18. Would you like to receive notifications whenever a customer places an order or requests human assistance?',
    type: 'radio',
    options: ['Yes', 'No'],
    required: true,
  },
  {
    number: 19,
    key: 'q19PersonalDashboard',
    section: 'section-5',
    sectionTitle: 'SECTION 5: BUSINESS CONTROL AND PRICING',
    prompt:
      '19. Would you prefer to have a personal dashboard where you can manage your business information, products, prices, orders and customer interactions?',
    type: 'radio',
    options: ['Yes', 'No', 'Maybe'],
    required: true,
  },
  {
    number: 20,
    key: 'q20RoutineConversations',
    section: 'section-5',
    sectionTitle: 'SECTION 5: BUSINESS CONTROL AND PRICING',
    prompt:
      '20. Would you be comfortable allowing AI to handle routine customer conversations while you retain control of business decisions?',
    type: 'radio',
    options: ['Yes', 'No', 'Maybe'],
    required: true,
  },
  {
    number: 21,
    key: 'q21BiggestConcern',
    section: 'section-5',
    sectionTitle: 'SECTION 5: BUSINESS CONTROL AND PRICING',
    prompt: '21. What would concern you most about using an AI assistant for your business?',
    type: 'radio',
    options: [
      'Incorrect information',
      'Losing personal relationships with customers',
      'Customer privacy',
      'Cost of subscription',
      'Technical difficulties',
      'Losing control of business operations',
      'Nothing in particular',
    ],
    required: true,
  },
  {
    number: 22,
    key: 'q22MonthlyPricing',
    section: 'section-5',
    sectionTitle: 'SECTION 5: BUSINESS CONTROL AND PRICING',
    prompt:
      '22. How much would you be willing to pay monthly for a system that saves you time and helps manage customer communication?',
    type: 'radio',
    options: [
      'Less than ₦5,000',
      '₦5,000–₦10,000',
      '₦10,000–₦20,000',
      '₦20,000–₦50,000',
      'More than ₦50,000',
      'I would prefer a free option',
    ],
    required: true,
  },
  {
    number: 23,
    key: 'q23ValuableFeature',
    section: 'section-6',
    sectionTitle: 'SECTION 6: FINAL FEEDBACK',
    prompt: '23. What feature would make this platform valuable to your business?',
    type: 'textarea',
    required: true,
    placeholder: 'Share the feature or workflow that would save you the most time...',
  },
  {
    number: 24,
    key: 'q24WillingToTry',
    section: 'section-6',
    sectionTitle: 'SECTION 6: FINAL FEEDBACK',
    prompt: '24. If such a platform were available today, would you be willing to try it?',
    type: 'radio',
    options: ['Yes', 'No', 'Maybe'],
    required: true,
  },
  {
    number: 25,
    key: 'q25AdditionalSuggestions',
    section: 'section-6',
    sectionTitle: 'SECTION 6: FINAL FEEDBACK',
    prompt: '25. Do you have any additional suggestions or expectations for this platform?',
    type: 'textarea',
    required: false,
    placeholder: 'Optional — share any additional expectations, concerns, or suggestions...',
  },
];

export interface SurveyFormValues {
  ownerName: string;
  businessName: string;
  contactNumber: string;
  emailAddress: string;
  businessType: string;

  q1BusinessName: string;
  q2BusinessType: string;
  q2Other: string;
  q3OperatingDuration: string;
  q4PrimaryLocation: string;
  q5ContactChannels: string[];
  q6DailyEnquiries: string;
  q7ResponseMethod: string;
  q8StruggleOnTime: string;
  q9LostCustomer: string;
  q10CommonQuestions: string;
  q11BiggestChallenge: string;
  q11Other: string;
  q12DailyTimeSpent: string;
  q13SpendLessTime: string;
  q14InterestedInAi: string;
  q15AiTasks: string[];
  q16OperateOffline: string;
  q17ApproveActions: string;
  q18OrderNotifications: string;
  q19PersonalDashboard: string;
  q20RoutineConversations: string;
  q21BiggestConcern: string;
  q22MonthlyPricing: string;
  q23ValuableFeature: string;
  q24WillingToTry: string;
  q25AdditionalSuggestions: string;
}

export const INITIAL_SURVEY_VALUES: SurveyFormValues = {
  ownerName: '',
  businessName: '',
  contactNumber: '',
  emailAddress: '',
  businessType: '',

  q1BusinessName: '',
  q2BusinessType: '',
  q2Other: '',
  q3OperatingDuration: '',
  q4PrimaryLocation: '',
  q5ContactChannels: [],
  q6DailyEnquiries: '',
  q7ResponseMethod: '',
  q8StruggleOnTime: '',
  q9LostCustomer: '',
  q10CommonQuestions: '',
  q11BiggestChallenge: '',
  q11Other: '',
  q12DailyTimeSpent: '',
  q13SpendLessTime: '',
  q14InterestedInAi: '',
  q15AiTasks: [],
  q16OperateOffline: '',
  q17ApproveActions: '',
  q18OrderNotifications: '',
  q19PersonalDashboard: '',
  q20RoutineConversations: '',
  q21BiggestConcern: '',
  q22MonthlyPricing: '',
  q23ValuableFeature: '',
  q24WillingToTry: '',
  q25AdditionalSuggestions: '',
};
