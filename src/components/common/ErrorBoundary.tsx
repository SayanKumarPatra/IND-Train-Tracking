import React from 'react';
import { AlertTriangle, RefreshCw } from 'lucide-react';

interface ErrorBoundaryState {
  hasError: boolean;
}

export class ErrorBoundary extends React.Component<
  { children: React.ReactNode },
  ErrorBoundaryState
> {
  state: ErrorBoundaryState = { hasError: false };

  static getDerivedStateFromError(): ErrorBoundaryState {
    return { hasError: true };
  }

  render() {
    if (this.state.hasError) {
      const lang = typeof document !== 'undefined' ? document.documentElement.lang : 'en';
      const copy =
        lang === 'bn'
          ? {
              title: 'কিছু সমস্যা হয়েছে',
              body: 'IND Train Tracking-এ একটি অনাকাঙ্ক্ষিত ত্রুটি দেখা দিয়েছে। চালিয়ে যেতে রিফ্রেশ করুন।',
              reload: 'পুনরায় লোড করুন',
            }
          : lang === 'hi'
            ? {
                title: 'कुछ गलत हो गया',
                body: 'IND Train Tracking में एक अनपेक्षित त्रुटि आई। जारी रखने के लिए रिफ्रेश करें।',
                reload: 'रीलोड करें',
              }
            : {
                title: 'Something went wrong',
                body: 'IND Train Tracking encountered an unexpected view error. Refresh to continue.',
                reload: 'Reload',
              };

      return (
        <div className="flex min-h-[60vh] flex-col items-center justify-center p-6 text-center">
          <AlertTriangle className="mb-3 h-10 w-10 text-[#DC2626]" />
          <h2 className="text-lg font-semibold text-[#292929] dark:text-[#F2F2F2]">
            {copy.title}
          </h2>
          <p className="mt-1 max-w-sm text-sm text-[#777777] dark:text-[#A3A3A3]">
            {copy.body}
          </p>
          <button
            type="button"
            onClick={() => window.location.reload()}
            className="btn-press mt-4 inline-flex min-h-[48px] items-center gap-2 rounded-[12px] bg-[#F07818] px-5 text-sm font-semibold text-white hover:bg-[#D4650F] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#F07818]"
          >
            <RefreshCw className="h-4 w-4" />
            {copy.reload}
          </button>
        </div>
      );
    }
    return this.props.children;
  }
}
