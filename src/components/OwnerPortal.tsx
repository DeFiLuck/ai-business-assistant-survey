import { useCallback, useEffect, useMemo, useState } from 'react';
import { onAuthStateChanged, signInWithPopup, signOut, type User } from 'firebase/auth';
import {
  AlertCircle,
  ChevronDown,
  ChevronUp,
  Download,
  Loader2,
  Lock,
  LogOut,
  RefreshCw,
  Search,
} from 'lucide-react';
import { SURVEY_QUESTIONS } from '../data/surveyQuestions.ts';
import { auth, googleAuthProvider } from '../lib/firebase.ts';

interface SubmissionItem {
  id: number;
  ownerName: string;
  businessName: string;
  contactNumber: string;
  emailAddress: string;
  businessType: string;
  q1BusinessName: string;
  q2BusinessType: string;
  q2Other: string | null;
  q3OperatingDuration: string;
  q4PrimaryLocation: string;
  q5ContactChannels: string[];
  q6DailyEnquiries: string;
  q7ResponseMethod: string;
  q8StruggleOnTime: string;
  q9LostCustomer: string;
  q10CommonQuestions: string;
  q11BiggestChallenge: string;
  q11Other: string | null;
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
  q25AdditionalSuggestions: string | null;
  notificationSent: boolean;
  notificationStatus: string;
  createdAt: string;
}

function formatSubmissionAnswer(sub: SubmissionItem, key: keyof SubmissionItem): string {
  const val = sub[key];
  if (Array.isArray(val)) {
    return val.length > 0 ? val.join(', ') : 'None';
  }
  if (typeof val === 'string' && val.trim()) {
    if (key === 'q2BusinessType' && val === 'Other' && sub.q2Other) {
      return `Other (${sub.q2Other})`;
    }
    if (key === 'q11BiggestChallenge' && val === 'Other' && sub.q11Other) {
      return `Other (${sub.q11Other})`;
    }
    return val;
  }
  return '—';
}

function escapeCsvCell(value: string): string {
  const safe = value.replaceAll('"', '""');
  return `"${safe}"`;
}

export default function OwnerPortal() {
  const [authUser, setAuthUser] = useState<User | null>(null);
  const [authReady, setAuthReady] = useState(false);
  const [submissions, setSubmissions] = useState<SubmissionItem[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [searchQuery, setSearchQuery] = useState('');
  const [expandedId, setExpandedId] = useState<number | null>(null);

  const loadSubmissions = useCallback(async (user: User) => {
    setLoading(true);
    setError('');
    try {
      const idToken = await user.getIdToken();
      const response = await fetch('/api/submissions', {
        headers: {
          Authorization: `Bearer ${idToken}`,
        },
      });

      const data = await response.json().catch(() => ({}));
      if (!response.ok) {
        setSubmissions([]);
        setError(data.error || 'Unable to verify owner permissions.');
        return;
      }

      const items = Array.isArray(data.submissions) ? (data.submissions as SubmissionItem[]) : [];
      setSubmissions(items);
      if (items.length > 0) {
        setExpandedId((prev) => prev ?? items[0].id);
      }
    } catch {
      setError('Failed to connect to the server to load submissions.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (user) => {
      setAuthUser(user);
      setAuthReady(true);
      if (user) {
        loadSubmissions(user);
      } else {
        setSubmissions([]);
        setError('');
      }
    });
    return unsubscribe;
  }, [loadSubmissions]);

  async function handleSignIn() {
    setError('');
    try {
      await signInWithPopup(auth, googleAuthProvider);
    } catch {
      setError('Sign-in was cancelled or could not be completed. Please try again.');
    }
  }

  async function handleSignOut() {
    await signOut(auth);
    setSubmissions([]);
    setError('');
  }

  const filteredSubmissions = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return submissions;
    return submissions.filter((s) =>
      [s.businessName, s.ownerName, s.businessType, s.emailAddress]
        .join(' ')
        .toLowerCase()
        .includes(q)
    );
  }, [submissions, searchQuery]);

  const metrics = useMemo(() => {
    const total = submissions.length;
    const willingYes = submissions.filter((s) => s.q24WillingToTry === 'Yes').length;
    const interestedYes = submissions.filter((s) => s.q14InterestedInAi === 'Yes').length;
    const emailedCount = submissions.filter((s) => s.notificationSent).length;
    return { total, willingYes, interestedYes, emailedCount };
  }, [submissions]);

  function handleExportCsv() {
    if (submissions.length === 0) return;

    const headers = [
      'ID',
      'Submitted At',
      'Owner Name',
      'Business Name',
      'Contact Number',
      'Email Address',
      'Type of Business',
      ...SURVEY_QUESTIONS.map((q) => q.prompt),
    ];

    const rows = submissions.map((s) => [
      String(s.id),
      new Date(s.createdAt).toISOString(),
      s.ownerName,
      s.businessName,
      s.contactNumber,
      s.emailAddress,
      s.businessType,
      ...SURVEY_QUESTIONS.map((q) => formatSubmissionAnswer(s, q.key as keyof SubmissionItem)),
    ]);

    const csvContent = [
      headers.map(escapeCsvCell).join(','),
      ...rows.map((r) => r.map(escapeCsvCell).join(',')),
    ].join('\n');

    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `ai-business-assistant-survey-responses-${new Date().toISOString().slice(0, 10)}.csv`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  }

  if (!authReady) {
    return (
      <div className="mx-auto flex max-w-4xl items-center justify-center px-4 py-24 text-sm text-slate-500">
        <Loader2 className="mr-2 h-4 w-4 animate-spin" aria-hidden="true" />
        Checking authentication...
      </div>
    );
  }

  if (!authUser) {
    return (
      <section className="mx-auto max-w-lg px-4 py-16 sm:px-6 md:py-24">
        <div className="rounded-xl border border-[#DCE5E8] bg-white p-8">
          <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-[#EDF6F8] text-[#0B6477]">
            <Lock className="h-5 w-5" aria-hidden="true" />
          </div>
          <h1 className="mt-5 text-2xl font-bold tracking-tight text-[#0A1929]">
            Owner Submissions Portal
          </h1>
          <p className="mt-2 text-sm leading-relaxed text-[#425466]">
            Sign in with your authorized Google account to review business owner survey responses
            and export results.
          </p>

          {error && (
            <div
              role="alert"
              className="mt-5 flex items-start gap-2 rounded-lg border border-red-200 bg-red-50 px-3.5 py-2.5 text-xs font-medium text-red-800"
            >
              <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-red-600" aria-hidden="true" />
              <span>{error}</span>
            </div>
          )}

          <button
            type="button"
            onClick={handleSignIn}
            className="mt-6 inline-flex min-h-[44px] w-full items-center justify-center rounded-lg bg-[#0B6477] px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-[#084C5B]"
          >
            Sign in with Google
          </button>
        </div>
      </section>
    );
  }

  return (
    <div className="mx-auto max-w-5xl px-4 pb-20 pt-10 sm:px-6">
      <div className="flex flex-col gap-4 border-b border-[#DCE5E8] pb-6 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-xs font-medium text-[#0B6477]">
            Owner Portal · Signed in as {authUser.email}
          </p>
          <h1 className="mt-1 text-2xl font-bold tracking-tight text-[#0A1929] sm:text-3xl">
            Survey Submissions
          </h1>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <button
            type="button"
            onClick={() => loadSubmissions(authUser)}
            disabled={loading}
            className="inline-flex min-h-[40px] items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3.5 py-2 text-xs font-medium text-slate-700 transition-colors hover:border-slate-300 hover:text-slate-900 disabled:opacity-50 whitespace-nowrap"
          >
            <RefreshCw className={`h-3.5 w-3.5 ${loading ? 'animate-spin' : ''}`} aria-hidden="true" />
            Refresh
          </button>
          <button
            type="button"
            onClick={handleExportCsv}
            disabled={submissions.length === 0}
            className="inline-flex min-h-[40px] items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3.5 py-2 text-xs font-medium text-slate-700 transition-colors hover:border-slate-300 hover:text-slate-900 disabled:opacity-50 whitespace-nowrap"
          >
            <Download className="h-3.5 w-3.5" aria-hidden="true" />
            Download CSV
          </button>
          <button
            type="button"
            onClick={handleSignOut}
            className="inline-flex min-h-[40px] items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3.5 py-2 text-xs font-medium text-slate-700 transition-colors hover:border-slate-300 hover:text-slate-900 whitespace-nowrap"
          >
            <LogOut className="h-3.5 w-3.5" aria-hidden="true" />
            Sign Out
          </button>
        </div>
      </div>

      {error ? (
        <div
          role="alert"
          className="mt-8 flex items-start gap-2.5 rounded-xl border border-red-200 bg-red-50 p-5 text-sm text-red-800"
        >
          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-red-600" aria-hidden="true" />
          <div>
            <p className="font-semibold">Access Restricted</p>
            <p className="mt-1">{error}</p>
          </div>
        </div>
      ) : (
        <>
          {/* Summary Strip */}
          <div className="mt-8 grid grid-cols-2 gap-4 sm:grid-cols-4">
            <div className="rounded-lg border border-slate-200 bg-white p-4">
              <p className="text-xs text-slate-500">Total Responses</p>
              <p className="mt-1 font-mono text-2xl font-semibold text-slate-900 tabular-nums">
                {metrics.total}
              </p>
            </div>
            <div className="rounded-lg border border-slate-200 bg-white p-4">
              <p className="text-xs text-slate-500">Interested in AI (Yes)</p>
              <p className="mt-1 font-mono text-2xl font-semibold text-slate-900 tabular-nums">
                {metrics.interestedYes}
              </p>
            </div>
            <div className="rounded-lg border border-slate-200 bg-white p-4">
              <p className="text-xs text-slate-500">Willing to Try Today (Yes)</p>
              <p className="mt-1 font-mono text-2xl font-semibold text-slate-900 tabular-nums">
                {metrics.willingYes}
              </p>
            </div>
            <div className="rounded-lg border border-slate-200 bg-white p-4">
              <p className="text-xs text-slate-500">Email Alerts Sent</p>
              <p className="mt-1 font-mono text-2xl font-semibold text-slate-900 tabular-nums">
                {metrics.emailedCount}
              </p>
            </div>
          </div>

          {/* Search */}
          <div className="mt-8">
            <div className="relative">
              <Search
                className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400"
                aria-hidden="true"
              />
              <input
                type="search"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search by business name, owner name, email, or business type..."
                className="block w-full rounded-lg border border-[#CBD8DD] bg-white py-2.5 pl-10 pr-4 text-sm text-[#0A1929] placeholder:text-slate-400 focus:border-[#0B6477] focus:outline-none focus:ring-2 focus:ring-[#0B6477]/20"
              />
            </div>
          </div>

          {/* Submissions List */}
          <div className="mt-6 space-y-4">
            {loading && submissions.length === 0 ? (
              <div className="flex items-center justify-center rounded-xl border border-[#DCE5E8] py-16 text-sm text-[#425466]">
                <Loader2 className="mr-2 h-4 w-4 animate-spin" aria-hidden="true" />
                Loading survey submissions...
              </div>
            ) : filteredSubmissions.length === 0 ? (
              <div className="rounded-xl border border-[#DCE5E8] bg-[#F4F8F9] py-14 text-center text-sm text-[#425466]">
                {submissions.length === 0
                  ? 'No survey responses have been submitted yet.'
                  : 'No submissions match your search filter.'}
              </div>
            ) : (
              filteredSubmissions.map((sub) => {
                const isExpanded = expandedId === sub.id;
                return (
                  <article
                    key={sub.id}
                    className="overflow-hidden rounded-xl border border-[#DCE5E8] bg-white"
                  >
                    <button
                      type="button"
                      onClick={() => setExpandedId(isExpanded ? null : sub.id)}
                      className="flex w-full items-center justify-between gap-4 px-5 py-4 text-left transition-colors hover:bg-[#F7FAFB]"
                    >
                      <div className="min-w-0">
                        <div className="flex flex-wrap items-center gap-x-2 gap-y-1">
                          <h2 className="truncate text-base font-semibold text-[#0A1929]">
                            {sub.businessName}
                          </h2>
                          <span className="text-slate-300" aria-hidden="true">
                            ·
                          </span>
                          <span className="text-sm text-[#425466]">{sub.ownerName}</span>
                        </div>
                        <div className="mt-1 flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-slate-500">
                          <span className="font-mono tabular-nums">#{sub.id}</span>
                          <span aria-hidden="true">·</span>
                          <span>{sub.businessType}</span>
                          <span aria-hidden="true">·</span>
                          <span>Willing to try: {sub.q24WillingToTry}</span>
                          <span aria-hidden="true">·</span>
                          <span className="tabular-nums">
                            {new Date(sub.createdAt).toLocaleString()}
                          </span>
                        </div>
                      </div>

                      <span className="shrink-0 text-[#0B6477]">
                        {isExpanded ? (
                          <ChevronUp className="h-5 w-5" aria-hidden="true" />
                        ) : (
                          <ChevronDown className="h-5 w-5" aria-hidden="true" />
                        )}
                      </span>
                    </button>

                    {isExpanded && (
                      <div className="border-t border-[#DCE5E8] bg-[#F4F8F9]/70 px-5 py-6">
                        <div className="grid grid-cols-1 gap-4 border-b border-slate-200 pb-5 text-sm sm:grid-cols-2 lg:grid-cols-4">
                          <div>
                            <p className="text-xs text-slate-500">Owner Name</p>
                            <p className="mt-0.5 font-medium text-slate-900">{sub.ownerName}</p>
                          </div>
                          <div>
                            <p className="text-xs text-slate-500">Contact Number</p>
                            <p className="mt-0.5 font-medium text-slate-900">{sub.contactNumber}</p>
                          </div>
                          <div>
                            <p className="text-xs text-slate-500">Email Address</p>
                            <p className="mt-0.5 break-all font-medium text-slate-900">
                              {sub.emailAddress}
                            </p>
                          </div>
                          <div>
                            <p className="text-xs text-slate-500">Email Notification</p>
                            <p className="mt-0.5 font-medium text-slate-900">
                              {sub.notificationSent ? 'Sent' : `Pending (${sub.notificationStatus})`}
                            </p>
                          </div>
                        </div>

                        <dl className="mt-5 grid grid-cols-1 gap-4 md:grid-cols-2">
                          {SURVEY_QUESTIONS.map((q) => (
                            <div
                              key={q.key}
                              className={
                                q.type === 'textarea' ? 'md:col-span-2' : undefined
                              }
                            >
                              <dt className="text-xs font-medium text-slate-500">{q.prompt}</dt>
                              <dd className="mt-1 whitespace-pre-wrap text-sm text-slate-900">
                                {formatSubmissionAnswer(sub, q.key as keyof SubmissionItem)}
                              </dd>
                            </div>
                          ))}
                        </dl>
                      </div>
                    )}
                  </article>
                );
              })
            )}
          </div>
        </>
      )}
    </div>
  );
}
