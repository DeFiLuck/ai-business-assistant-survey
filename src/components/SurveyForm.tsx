import React, { useMemo, useRef, useState } from 'react';
import { AlertCircle, Check, CheckCircle2, Loader2 } from 'lucide-react';
import {
  BUSINESS_TYPE_OPTIONS,
  INITIAL_SURVEY_VALUES,
  SURVEY_QUESTIONS,
  SURVEY_SECTIONS,
  type SurveyFormValues,
  type SurveyQuestionDef,
  type SurveyQuestionKey,
} from '../data/surveyQuestions.ts';
import { validateSurveyValues, type ValidationErrors } from '../lib/validation.ts';

interface SurveySubmissionSuccess {
  submissionId: number;
  businessName: string;
  ownerName: string;
}

const REQUIRED_QUESTION_KEYS = SURVEY_QUESTIONS.filter((q) => q.required).map((q) => q.key);

export default function SurveyForm() {
  const [values, setValues] = useState<SurveyFormValues>(INITIAL_SURVEY_VALUES);
  const [errors, setErrors] = useState<ValidationErrors>({});
  const [submitError, setSubmitError] = useState<string>('');
  const [isSubmitting, setIsSubmitting] = useState<boolean>(false);
  const [submitted, setSubmitted] = useState<SurveySubmissionSuccess | null>(null);

  const q1ManuallyEditedRef = useRef(false);
  const q2ManuallyEditedRef = useRef(false);

  const completionStats = useMemo(() => {
    let completed = 0;
    const totalRequired = 5 + REQUIRED_QUESTION_KEYS.length;

    if (values.ownerName.trim()) completed += 1;
    if (values.businessName.trim()) completed += 1;
    if (values.contactNumber.trim()) completed += 1;
    if (values.emailAddress.trim()) completed += 1;
    if (values.businessType.trim()) completed += 1;

    for (const q of SURVEY_QUESTIONS) {
      if (!q.required) continue;
      const val = values[q.key];
      if (Array.isArray(val) ? val.length > 0 : Boolean(val.trim())) {
        completed += 1;
      }
    }

    const percent = Math.round((completed / totalRequired) * 100);
    return { completed, totalRequired, percent };
  }, [values]);

  function clearFieldError(field: keyof SurveyFormValues) {
    if (errors[field]) {
      setErrors((prev) => {
        const next = { ...prev };
        delete next[field];
        return next;
      });
    }
  }

  function handleOwnerInfoChange(
    field: 'ownerName' | 'businessName' | 'contactNumber' | 'emailAddress' | 'businessType',
    value: string
  ) {
    setValues((prev) => {
      const next = { ...prev, [field]: value };
      if (field === 'businessName' && !q1ManuallyEditedRef.current) {
        next.q1BusinessName = value;
      }
      if (field === 'businessType' && !q2ManuallyEditedRef.current) {
        next.q2BusinessType = value;
      }
      return next;
    });
    clearFieldError(field);
    if (field === 'businessName' && !q1ManuallyEditedRef.current) {
      clearFieldError('q1BusinessName');
    }
    if (field === 'businessType' && !q2ManuallyEditedRef.current) {
      clearFieldError('q2BusinessType');
    }
  }

  function handleQuestionTextOrRadio(key: SurveyQuestionKey, value: string) {
    if (key === 'q1BusinessName') {
      q1ManuallyEditedRef.current = true;
    }
    if (key === 'q2BusinessType') {
      q2ManuallyEditedRef.current = true;
    }
    setValues((prev) => ({ ...prev, [key]: value }));
    clearFieldError(key);
  }

  function handleCheckboxToggle(key: 'q5ContactChannels' | 'q15AiTasks', option: string) {
    setValues((prev) => {
      const current = prev[key];
      const exists = current.includes(option);
      const updated = exists ? current.filter((item) => item !== option) : [...current, option];
      return { ...prev, [key]: updated };
    });
    clearFieldError(key);
  }

  function scrollToField(fieldKey: keyof SurveyFormValues) {
    const el = document.getElementById(`field-${fieldKey}`);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'center' });
    }
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setSubmitError('');

    const validationErrors = validateSurveyValues(values);
    if (Object.keys(validationErrors).length > 0) {
      setErrors(validationErrors);
      const orderedKeys: (keyof SurveyFormValues)[] = [
        'ownerName',
        'businessName',
        'contactNumber',
        'emailAddress',
        'businessType',
        ...SURVEY_QUESTIONS.map((q) => q.key),
      ];
      const firstErrorKey = orderedKeys.find((k) => validationErrors[k]);
      if (firstErrorKey) {
        scrollToField(firstErrorKey);
      }
      return;
    }

    setIsSubmitting(true);
    try {
      const response = await fetch('/api/submissions', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(values),
      });

      const data = await response.json().catch(() => ({}));
      if (!response.ok) {
        if (data.fieldErrors && typeof data.fieldErrors === 'object') {
          setErrors(data.fieldErrors as ValidationErrors);
          const firstKey = Object.keys(data.fieldErrors)[0] as keyof SurveyFormValues | undefined;
          if (firstKey) scrollToField(firstKey);
        }
        setSubmitError(
          data.error || 'Unable to submit your survey right now. Please review your answers and try again.'
        );
        return;
      }

      setSubmitted({
        submissionId: Number(data.submissionId) || 0,
        businessName: values.businessName,
        ownerName: values.ownerName,
      });
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } catch {
      setSubmitError('Network error while submitting your survey. Please check your connection and try again.');
    } finally {
      setIsSubmitting(false);
    }
  }

  function handleResetForNewResponse() {
    q1ManuallyEditedRef.current = false;
    q2ManuallyEditedRef.current = false;
    setValues(INITIAL_SURVEY_VALUES);
    setErrors({});
    setSubmitError('');
    setSubmitted(null);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  if (submitted) {
    return (
      <section className="mx-auto max-w-3xl px-4 py-14 sm:px-6 md:py-20">
        <div className="rounded-xl border border-[#DCE5E8] bg-white p-8 sm:p-10">
          <div className="flex items-start gap-4">
            <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-lg bg-[#EDF6F8] text-[#0B6477]">
              <CheckCircle2 className="h-6 w-6" aria-hidden="true" />
            </div>
            <div>
              <p className="text-sm font-semibold text-[#0B6477]">Survey Submitted</p>
              <h1 className="mt-1 text-2xl font-bold tracking-tight text-[#0A1929] sm:text-3xl">
                Thank you for your time and contribution. Your feedback is valuable to us.
              </h1>
              <p className="mt-4 text-base leading-relaxed text-[#425466]">
                We have recorded your responses for{' '}
                <span className="font-semibold text-[#0A1929]">{submitted.businessName}</span>
                {submitted.ownerName ? ` (${submitted.ownerName})` : ''}. Your insights will directly
                shape how we design the AI Business Assistant for business owners.
              </p>
              {submitted.submissionId > 0 && (
                <p className="mt-3 font-mono text-xs text-slate-500 tabular-nums">
                  Reference ID: #{submitted.submissionId}
                </p>
              )}
            </div>
          </div>

          <div className="mt-8 flex flex-wrap items-center gap-4 border-t border-[#DCE5E8] pt-6">
            <button
              type="button"
              onClick={handleResetForNewResponse}
              className="rounded-lg border border-[#CBD8DD] bg-white px-5 py-2.5 text-sm font-medium text-[#0A1929] transition-colors hover:border-[#0B6477] hover:text-[#0B6477] whitespace-nowrap"
            >
              Submit Another Response
            </button>
          </div>
        </div>
      </section>
    );
  }

  return (
    <div className="mx-auto max-w-3xl px-4 pb-20 pt-8 sm:px-6 sm:pt-12">
      {/* Survey Introduction */}
      <section id="overview" className="pb-10">
        <div className="flex flex-wrap items-center gap-2 text-xs font-medium text-[#0B6477]">
          <span>AI Business Assistant</span>
          <span aria-hidden="true" className="text-slate-300">·</span>
          <span className="text-[#425466]">Business Owner Research Survey</span>
          <span aria-hidden="true" className="text-slate-300">·</span>
          <span className="text-[#425466]">Approx. 5 Minutes</span>
        </div>

        <h1 className="mt-4 max-w-2xl text-balance text-3xl font-bold tracking-tight text-[#0A1929] sm:text-4xl lg:text-[2.625rem] lg:leading-[1.15]">
          Help Us Build a Smarter Way to Run Your Business.
        </h1>

        <p className="mt-4 max-w-2xl text-base leading-relaxed text-[#425466] sm:text-lg">
          We are researching how AI can help business owners manage customers, respond to enquiries,
          process orders, and grow their businesses. Your feedback will help us build a solution
          that addresses real business needs.
        </p>

        <div className="mt-8 rounded-xl border border-[#DCE5E8] bg-[#F4F8F9] p-6 sm:p-7">
          <p className="text-sm font-semibold text-[#0A1929]">Dear Business Owner,</p>
          <p className="mt-2.5 text-sm leading-relaxed text-[#425466] sm:text-[15px]">
            We are conducting research to understand the challenges businesses face when
            communicating with customers and managing daily operations.
          </p>
          <p className="mt-2.5 text-sm leading-relaxed text-[#425466] sm:text-[15px]">
            We are developing an AI-powered website/chatbot that can interact with customers, answer
            enquiries, display products and services, receive orders, and assist with customer
            support while business owners remain in control of their businesses.
          </p>
          <p className="mt-2.5 text-sm font-medium text-[#0A1929] sm:text-[15px]">
            Your honest responses will help us build a solution that meets real business needs.
          </p>
        </div>

        {/* Inline Progress Summary */}
        <div className="mt-8 border-t border-[#DCE5E8] pt-5">
          <div className="flex items-center justify-between text-xs text-[#425466]">
            <span className="font-medium text-[#0A1929]">Survey completion</span>
            <span className="font-mono tabular-nums">
              {completionStats.completed} of {completionStats.totalRequired} required items ({completionStats.percent}%)
            </span>
          </div>
          <div className="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-[#E6EFF2]">
            <div
              className="h-full rounded-full bg-[#0B6477] transition-all duration-200"
              style={{ width: `${completionStats.percent}%` }}
            />
          </div>
        </div>
      </section>

      <form onSubmit={handleSubmit} noValidate className="space-y-12">
        {/* Business Owner Information */}
        <section id="owner-info" className="border-t border-[#DCE5E8] pt-10">
          <div className="mb-6">
            <h2 className="text-lg font-bold tracking-tight text-[#0A1929] sm:text-xl">
              Business Owner Information
            </h2>
            <p className="mt-1 text-sm text-[#425466]">
              Please share your contact details so we can understand your business profile.
            </p>
          </div>

          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
            <div id="field-ownerName">
              <label
                htmlFor="ownerName"
                className="block text-sm font-medium text-[#0A1929]"
              >
                Your Name <span className="text-[#0B6477]" aria-hidden="true">*</span>
              </label>
              <input
                id="ownerName"
                name="ownerName"
                type="text"
                required
                autoComplete="name"
                value={values.ownerName}
                onChange={(e) => handleOwnerInfoChange('ownerName', e.target.value)}
                placeholder="e.g. Adebayo Okafor"
                className={`mt-1.5 block w-full rounded-lg border bg-white px-3.5 py-2.5 text-sm text-[#0A1929] placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-[#0B6477]/20 ${
                  errors.ownerName
                    ? 'border-red-500 focus:border-red-600'
                    : 'border-[#CBD8DD] focus:border-[#0B6477]'
                }`}
              />
              {errors.ownerName && (
                <FieldError message={errors.ownerName} />
              )}
            </div>

            <div id="field-businessName">
              <label
                htmlFor="businessName"
                className="block text-sm font-medium text-[#0A1929]"
              >
                Business Name <span className="text-[#0B6477]" aria-hidden="true">*</span>
              </label>
              <input
                id="businessName"
                name="businessName"
                type="text"
                required
                autoComplete="organization"
                value={values.businessName}
                onChange={(e) => handleOwnerInfoChange('businessName', e.target.value)}
                placeholder="e.g. Kolawole Ventures"
                className={`mt-1.5 block w-full rounded-lg border bg-white px-3.5 py-2.5 text-sm text-[#0A1929] placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-[#0B6477]/20 ${
                  errors.businessName
                    ? 'border-red-500 focus:border-red-600'
                    : 'border-[#CBD8DD] focus:border-[#0B6477]'
                }`}
              />
              {errors.businessName && (
                <FieldError message={errors.businessName} />
              )}
            </div>

            <div id="field-contactNumber">
              <label
                htmlFor="contactNumber"
                className="block text-sm font-medium text-[#0A1929]"
              >
                Contact Number <span className="text-[#0B6477]" aria-hidden="true">*</span>
              </label>
              <input
                id="contactNumber"
                name="contactNumber"
                type="tel"
                required
                autoComplete="tel"
                value={values.contactNumber}
                onChange={(e) => handleOwnerInfoChange('contactNumber', e.target.value)}
                placeholder="e.g. +234 800 000 0000"
                className={`mt-1.5 block w-full rounded-lg border bg-white px-3.5 py-2.5 text-sm text-[#0A1929] placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-[#0B6477]/20 ${
                  errors.contactNumber
                    ? 'border-red-500 focus:border-red-600'
                    : 'border-[#CBD8DD] focus:border-[#0B6477]'
                }`}
              />
              {errors.contactNumber && (
                <FieldError message={errors.contactNumber} />
              )}
            </div>

            <div id="field-emailAddress">
              <label
                htmlFor="emailAddress"
                className="block text-sm font-medium text-[#0A1929]"
              >
                Email Address <span className="text-[#0B6477]" aria-hidden="true">*</span>
              </label>
              <input
                id="emailAddress"
                name="emailAddress"
                type="email"
                required
                autoComplete="email"
                value={values.emailAddress}
                onChange={(e) => handleOwnerInfoChange('emailAddress', e.target.value)}
                placeholder="you@yourbusiness.com"
                className={`mt-1.5 block w-full rounded-lg border bg-white px-3.5 py-2.5 text-sm text-[#0A1929] placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-[#0B6477]/20 ${
                  errors.emailAddress
                    ? 'border-red-500 focus:border-red-600'
                    : 'border-[#CBD8DD] focus:border-[#0B6477]'
                }`}
              />
              {errors.emailAddress && (
                <FieldError message={errors.emailAddress} />
              )}
            </div>

            <div id="field-businessType" className="sm:col-span-2">
              <label
                htmlFor="businessType"
                className="block text-sm font-medium text-[#0A1929]"
              >
                Type of Business <span className="text-[#0B6477]" aria-hidden="true">*</span>
              </label>
              <select
                id="businessType"
                name="businessType"
                required
                value={values.businessType}
                onChange={(e) => handleOwnerInfoChange('businessType', e.target.value)}
                className={`mt-1.5 block w-full rounded-lg border bg-white px-3.5 py-2.5 text-sm text-[#0A1929] focus:outline-none focus:ring-2 focus:ring-[#0B6477]/20 ${
                  errors.businessType
                    ? 'border-red-500 focus:border-red-600'
                    : 'border-[#CBD8DD] focus:border-[#0B6477]'
                }`}
              >
                <option value="">Select type of business</option>
                {BUSINESS_TYPE_OPTIONS.map((option) => (
                  <option key={option} value={option}>
                    {option}
                  </option>
                ))}
              </select>
              {errors.businessType && (
                <FieldError message={errors.businessType} />
              )}
            </div>
          </div>
        </section>

        {/* Survey Sections 1 to 6 */}
        <div id="questions" className="space-y-12">
          {SURVEY_SECTIONS.map((section) => {
            const sectionQuestions = SURVEY_QUESTIONS.filter((q) => q.section === section.id);
            return (
              <section key={section.id} className="border-t border-[#DCE5E8] pt-10">
                <h2 className="mb-7 text-sm font-bold tracking-wide text-[#0B6477] sm:text-base">
                  {section.title}
                </h2>

                <div className="space-y-8">
                  {sectionQuestions.map((question) => (
                    <QuestionField
                      key={question.key}
                      question={question}
                      values={values}
                      error={errors[question.key]}
                      onTextOrRadioChange={handleQuestionTextOrRadio}
                      onCheckboxToggle={handleCheckboxToggle}
                      onOtherChange={(otherKey, val) =>
                        setValues((prev) => ({ ...prev, [otherKey]: val }))
                      }
                    />
                  ))}
                </div>
              </section>
            );
          })}
        </div>

        {/* Submit Section */}
        <section id="submit" className="border-t border-[#DCE5E8] pt-8">
          {submitError && (
            <div
              role="alert"
              className="mb-5 flex items-start gap-2.5 rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800"
            >
              <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-red-600" aria-hidden="true" />
              <span>{submitError}</span>
            </div>
          )}

          {Object.keys(errors).length > 0 && !submitError && (
            <div
              role="alert"
              className="mb-5 flex items-start gap-2.5 rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800"
            >
              <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-red-600" aria-hidden="true" />
              <span>
                Please complete all highlighted required fields before submitting ({Object.keys(errors).length} remaining).
              </span>
            </div>
          )}

          <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
            <p className="text-xs leading-relaxed text-[#425466]">
              Your responses are kept private and used solely to improve the AI Business Assistant platform.
            </p>

            <button
              type="submit"
              disabled={isSubmitting}
              className="inline-flex min-h-[46px] shrink-0 items-center justify-center gap-2 rounded-lg bg-[#0B6477] px-7 py-3 text-sm font-semibold text-white transition-colors hover:bg-[#084C5B] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0B6477] focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-60 whitespace-nowrap"
            >
              {isSubmitting ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                  Submitting Survey...
                </>
              ) : (
                'Submit Survey'
              )}
            </button>
          </div>
        </section>
      </form>
    </div>
  );
}

interface QuestionFieldProps {
  question: SurveyQuestionDef;
  values: SurveyFormValues;
  error?: string;
  onTextOrRadioChange: (key: SurveyQuestionKey, value: string) => void;
  onCheckboxToggle: (key: 'q5ContactChannels' | 'q15AiTasks', option: string) => void;
  onOtherChange: (otherKey: 'q2Other' | 'q11Other', value: string) => void;
}

function QuestionField({
  question,
  values,
  error,
  onTextOrRadioChange,
  onCheckboxToggle,
  onOtherChange,
}: QuestionFieldProps) {
  const value = values[question.key];

  return (
    <div id={`field-${question.key}`} className="scroll-mt-8">
      <div className="flex items-baseline justify-between gap-4">
        <label
          htmlFor={
            question.type === 'text' || question.type === 'textarea' ? question.key : undefined
          }
          className="block text-[15px] font-medium leading-snug text-[#0A1929] sm:text-base"
        >
          {question.prompt}{' '}
          {question.required ? (
            <span className="text-[#0B6477]" aria-hidden="true">
              *
            </span>
          ) : (
            <span className="ml-1 text-xs font-normal text-slate-500">(Optional)</span>
          )}
        </label>
      </div>

      {question.type === 'text' && (
        <input
          id={question.key}
          name={question.key}
          type="text"
          value={typeof value === 'string' ? value : ''}
          onChange={(e) => onTextOrRadioChange(question.key, e.target.value)}
          placeholder={question.placeholder}
          className={`mt-2.5 block w-full rounded-lg border bg-white px-3.5 py-2.5 text-sm text-[#0A1929] placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-[#0B6477]/20 ${
            error
              ? 'border-red-500 focus:border-red-600'
              : 'border-[#CBD8DD] focus:border-[#0B6477]'
          }`}
        />
      )}

      {question.type === 'textarea' && (
        <textarea
          id={question.key}
          name={question.key}
          rows={4}
          value={typeof value === 'string' ? value : ''}
          onChange={(e) => onTextOrRadioChange(question.key, e.target.value)}
          placeholder={question.placeholder}
          className={`mt-2.5 block w-full rounded-lg border bg-white px-3.5 py-2.5 text-sm leading-relaxed text-[#0A1929] placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-[#0B6477]/20 ${
            error
              ? 'border-red-500 focus:border-red-600'
              : 'border-[#CBD8DD] focus:border-[#0B6477]'
          }`}
        />
      )}

      {question.type === 'radio' && question.options && (
        <div role="radiogroup" aria-label={question.prompt} className="mt-3 grid grid-cols-1 gap-2 sm:grid-cols-2">
          {question.options.map((option) => {
            const isSelected = value === option;
            const inputId = `${question.key}-${option}`;
            return (
              <label
                key={option}
                htmlFor={inputId}
                className={`flex min-h-[44px] cursor-pointer items-center gap-3 rounded-lg border px-3.5 py-2.5 text-sm transition-colors ${
                  isSelected
                    ? 'border-[#0B6477] bg-[#EDF6F8] font-medium text-[#0A1929]'
                    : 'border-[#DCE5E8] bg-white text-[#425466] hover:border-[#B6C8CE] hover:bg-[#F7FAFB]'
                }`}
              >
                <input
                  id={inputId}
                  name={question.key}
                  type="radio"
                  value={option}
                  checked={isSelected}
                  onChange={() => onTextOrRadioChange(question.key, option)}
                  className="h-4 w-4 shrink-0 border-slate-300 text-[#0B6477] accent-[#0B6477] focus:ring-[#0B6477]"
                />
                <span>{option}</span>
              </label>
            );
          })}
        </div>
      )}

      {question.allowOtherText && question.otherKey && value === 'Other' && (
        <div className="mt-2.5">
          <input
            type="text"
            value={values[question.otherKey]}
            onChange={(e) => onOtherChange(question.otherKey!, e.target.value)}
            placeholder="Please specify (optional)"
            className="block w-full rounded-lg border border-[#CBD8DD] bg-white px-3.5 py-2.5 text-sm text-[#0A1929] placeholder:text-slate-400 focus:border-[#0B6477] focus:outline-none focus:ring-2 focus:ring-[#0B6477]/20"
          />
        </div>
      )}

      {question.type === 'checkbox' && question.options && (
        <div
          role="group"
          aria-label={question.prompt}
          className="mt-3 grid grid-cols-1 gap-2 sm:grid-cols-2"
        >
          {question.options.map((option) => {
            const selectedList = Array.isArray(value) ? value : [];
            const isChecked = selectedList.includes(option);
            const inputId = `${question.key}-${option}`;
            return (
              <label
                key={option}
                htmlFor={inputId}
                className={`flex min-h-[44px] cursor-pointer items-center gap-3 rounded-lg border px-3.5 py-2.5 text-sm transition-colors ${
                  isChecked
                    ? 'border-[#0B6477] bg-[#EDF6F8] font-medium text-[#0A1929]'
                    : 'border-[#DCE5E8] bg-white text-[#425466] hover:border-[#B6C8CE] hover:bg-[#F7FAFB]'
                }`}
              >
                <span
                  className={`flex h-4 w-4 shrink-0 items-center justify-center rounded border transition-colors ${
                    isChecked
                      ? 'border-[#0B6477] bg-[#0B6477] text-white'
                      : 'border-slate-300 bg-white'
                  }`}
                >
                  {isChecked && <Check className="h-3 w-3 stroke-[3]" aria-hidden="true" />}
                </span>
                <input
                  id={inputId}
                  name={question.key}
                  type="checkbox"
                  checked={isChecked}
                  onChange={() =>
                    onCheckboxToggle(question.key as 'q5ContactChannels' | 'q15AiTasks', option)
                  }
                  className="sr-only"
                />
                <span>{option}</span>
              </label>
            );
          })}
        </div>
      )}

      {error && <FieldError message={error} />}
    </div>
  );
}

function FieldError({ message }: { message: string }) {
  return (
    <p className="mt-1.5 flex items-center gap-1.5 text-xs font-medium text-red-600">
      <AlertCircle className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
      <span>{message}</span>
    </p>
  );
}
