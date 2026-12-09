import { useEffect, useState } from 'react';
import OwnerPortal from './components/OwnerPortal.tsx';
import SurveyForm from './components/SurveyForm.tsx';

type AppView = 'survey' | 'owner';

function resolveViewFromLocation(): AppView {
  if (typeof window === 'undefined') return 'survey';
  if (window.location.pathname === '/owner' || window.location.hash === '#owner') {
    return 'owner';
  }
  return 'survey';
}

export default function App() {
  const [view, setView] = useState<AppView>(resolveViewFromLocation);

  useEffect(() => {
    function handlePopState() {
      setView(resolveViewFromLocation());
    }
    window.addEventListener('popstate', handlePopState);
    window.addEventListener('hashchange', handlePopState);
    return () => {
      window.removeEventListener('popstate', handlePopState);
      window.removeEventListener('hashchange', handlePopState);
    };
  }, []);

  function navigateTo(nextView: AppView) {
    setView(nextView);
    const nextPath = nextView === 'owner' ? '/owner' : '/';
    if (window.location.pathname !== nextPath) {
      window.history.pushState({}, '', nextPath);
    }
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  function scrollToSection(id: string) {
    const el = document.getElementById(id);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  }

  return (
    <div className="flex min-h-screen flex-col bg-white text-[#0A1929]">
      {/* Clean 3-Zone Top Bar */}
      <header className="border-t-[3px] border-t-[#0B6477] border-b border-[#DCE5E8] bg-white">
        <div className="mx-auto flex max-w-5xl items-center justify-between gap-8 px-4 py-4 sm:px-6">
          <a
            href="/"
            onClick={(e) => {
              e.preventDefault();
              navigateTo('survey');
            }}
            className="text-base font-bold tracking-tight text-[#0A1929] whitespace-nowrap shrink-0 sm:text-lg"
          >
            AI Business Assistant
          </a>

          {view === 'survey' ? (
            <nav
              aria-label="Survey sections"
              className="hidden items-center gap-6 text-sm font-medium text-[#425466] md:flex"
            >
              <a
                href="#overview"
                onClick={(e) => {
                  e.preventDefault();
                  scrollToSection('overview');
                }}
                className="transition-colors hover:text-[#0B6477] hover:underline whitespace-nowrap shrink-0"
              >
                Overview
              </a>
              <a
                href="#owner-info"
                onClick={(e) => {
                  e.preventDefault();
                  scrollToSection('owner-info');
                }}
                className="transition-colors hover:text-[#0B6477] hover:underline whitespace-nowrap shrink-0"
              >
                Owner Info
              </a>
              <a
                href="#questions"
                onClick={(e) => {
                  e.preventDefault();
                  scrollToSection('questions');
                }}
                className="transition-colors hover:text-[#0B6477] hover:underline whitespace-nowrap shrink-0"
              >
                Questions
              </a>
              <a
                href="#submit"
                onClick={(e) => {
                  e.preventDefault();
                  scrollToSection('submit');
                }}
                className="transition-colors hover:text-[#0B6477] hover:underline whitespace-nowrap shrink-0"
              >
                Submit
              </a>
            </nav>
          ) : (
            <nav
              aria-label="Owner navigation"
              className="hidden items-center gap-6 text-sm font-medium text-[#425466] md:flex"
            >
              <span className="text-[#0A1929] whitespace-nowrap shrink-0">
                Submissions
              </span>
            </nav>
          )}

          <div className="shrink-0">
            {view === 'survey' ? (
              <button
                type="button"
                onClick={() => scrollToSection('owner-info')}
                className="rounded-lg bg-[#0B6477] px-4 py-2 text-xs font-semibold text-white transition-colors hover:bg-[#084C5B] whitespace-nowrap shrink-0"
              >
                Start Survey
              </button>
            ) : (
              <button
                type="button"
                onClick={() => navigateTo('survey')}
                className="rounded-lg bg-[#0B6477] px-4 py-2 text-xs font-semibold text-white transition-colors hover:bg-[#084C5B] whitespace-nowrap shrink-0"
              >
                Back to Survey
              </button>
            )}
          </div>
        </div>
      </header>

      <main className="flex-1">
        {view === 'survey' ? <SurveyForm /> : <OwnerPortal />}
      </main>

      <footer className="border-t border-[#DCE5E8] bg-[#F4F8F9]">
        <div className="mx-auto flex max-w-5xl flex-col gap-3 px-4 py-6 text-xs text-[#425466] sm:flex-row sm:items-center sm:justify-between sm:px-6">
          <p>AI Business Assistant · Business Owner Research Survey</p>
          <div className="flex items-center gap-5">
            <span>Confidential Research Feedback</span>
            <span aria-hidden="true">·</span>
            <button
              type="button"
              onClick={() => navigateTo(view === 'owner' ? 'survey' : 'owner')}
              className="font-medium text-[#0B6477] transition-colors hover:text-[#084C5B] hover:underline whitespace-nowrap"
            >
              {view === 'owner' ? 'Survey Form' : 'Owner Portal'}
            </button>
          </div>
        </div>
      </footer>
    </div>
  );
}
