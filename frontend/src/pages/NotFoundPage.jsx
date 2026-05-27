import React from 'react';
import { HelpCircle, ArrowLeft } from 'lucide-react';

const NotFoundPage = ({ onGoHome }) => {
  return (
    <div className="flex min-h-screen items-center justify-center bg-slate-50 px-4 dark:bg-slate-950 transition-colors duration-200">
      <div className="glass max-w-md rounded-3xl p-8 text-center border border-slate-200/60 dark:border-slate-800/80 shadow-2xl dark:bg-slate-900/80 bg-white">
        
        <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-amber-50 text-amber-500 dark:bg-amber-950/20 dark:text-amber-450 border border-amber-100/55 dark:border-amber-900/30 mb-6">
          <HelpCircle className="h-9 w-9" />
        </div>

        <h1 className="font-extrabold text-4xl text-slate-850 dark:text-slate-100 tracking-tight">404</h1>
        
        <h2 className="mt-2 font-bold text-lg text-slate-700 dark:text-slate-200">
          Page Not Found
        </h2>
        
        <p className="mt-3 text-sm text-slate-400 dark:text-slate-500 font-semibold leading-relaxed">
          The page you are looking for doesn't exist or has been moved. Let's get you back on track.
        </p>

        <button
          onClick={onGoHome}
          className="mt-8 flex w-full items-center justify-center gap-2 rounded-2xl bg-gradient-to-r from-primary-600 to-indigo-650 py-3.5 text-sm font-bold text-white shadow-xl hover:opacity-95 transition-all active:scale-[0.98] cursor-pointer"
        >
          <ArrowLeft className="h-4.5 w-4.5" />
          Back to Dashboard
        </button>

      </div>
    </div>
  );
};

export default NotFoundPage;
