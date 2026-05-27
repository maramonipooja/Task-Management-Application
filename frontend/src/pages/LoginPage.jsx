import React, { useState } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { Mail, Lock, AlertCircle, ArrowRight } from 'lucide-react';

const LoginPage = ({ onNavigateToRegister }) => {
  const { login, loading } = useAuth();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    if (!email.trim() || !password.trim()) {
      setError('Please fill in all fields');
      return;
    }

    try {
      await login(email.trim(), password);
    } catch (err) {
      setError(err.message || 'Incorrect credentials');
    }
  };

  return (
    <div className="flex min-h-screen items-center justify-center bg-gradient-to-br from-primary-50 via-slate-50 to-indigo-100 px-4 py-12 dark:from-slate-950 dark:via-slate-900 dark:to-indigo-950/20">
      
      {/* Background blobs for premium decoration */}
      <div className="absolute top-1/4 left-1/4 h-72 w-72 rounded-full bg-primary-400/20 blur-3xl filter animate-pulse dark:bg-primary-900/10" />
      <div className="absolute bottom-1/4 right-1/4 h-80 w-80 rounded-full bg-indigo-400/20 blur-3xl filter animate-pulse dark:bg-indigo-900/10" />

      {/* Login Card */}
      <div className="glass relative w-full max-w-md rounded-3xl bg-white/70 p-8 border border-white/60 shadow-2xl dark:border-slate-800 dark:bg-slate-900/65 backdrop-blur-lg">
        
        {/* Logo and Greeting */}
        <div className="text-center mb-8">
          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-gradient-to-tr from-primary-600 to-indigo-500 text-white shadow-lg shadow-primary-500/20 mb-4">
            <span className="font-extrabold text-2xl">T</span>
          </div>
          <h1 className="font-extrabold text-2xl tracking-tight text-slate-800 dark:text-slate-100">
            Welcome Back!
          </h1>
          <p className="mt-2 text-sm font-semibold text-slate-400 dark:text-slate-500">
            Sign in to manage and sync your tasks in real-time.
          </p>
        </div>

        {/* Error Alert Box */}
        {error && (
          <div className="mb-6 flex items-center gap-2 rounded-2xl bg-rose-50 px-4.5 py-3.5 text-sm font-semibold text-rose-600 dark:bg-rose-950/20 dark:text-rose-450 border border-rose-100/50 dark:border-rose-900/30 animate-shake">
            <AlertCircle className="h-4.5 w-4.5" />
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          
          {/* Email Input */}
          <div className="space-y-1">
            <label htmlFor="login-email" className="text-xs font-bold uppercase tracking-wider text-slate-400 dark:text-slate-500">
              Email Address
            </label>
            <div className="relative">
              <Mail className="absolute left-3.5 top-1/2 h-4.5 w-4.5 -translate-y-1/2 text-slate-400 dark:text-slate-500" />
              <input
                id="login-email"
                type="email"
                placeholder="you@example.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full rounded-2xl border border-slate-200 bg-white/50 py-3.5 pl-11 pr-4 text-sm font-medium text-slate-800 placeholder:text-slate-400 outline-none focus:border-primary-500 focus:ring-2 focus:ring-primary-500/20 dark:border-slate-800 dark:bg-slate-950 dark:text-slate-100 dark:placeholder:text-slate-650 dark:focus:border-primary-500"
                required
              />
            </div>
          </div>

          {/* Password Input */}
          <div className="space-y-1">
            <div className="flex items-center justify-between">
              <label htmlFor="login-password" className="text-xs font-bold uppercase tracking-wider text-slate-400 dark:text-slate-500">
                Password
              </label>
            </div>
            <div className="relative">
              <Lock className="absolute left-3.5 top-1/2 h-4.5 w-4.5 -translate-y-1/2 text-slate-400 dark:text-slate-500" />
              <input
                id="login-password"
                type="password"
                placeholder="••••••••"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full rounded-2xl border border-slate-200 bg-white/50 py-3.5 pl-11 pr-4 text-sm font-medium text-slate-800 placeholder:text-slate-400 outline-none focus:border-primary-500 focus:ring-2 focus:ring-primary-500/20 dark:border-slate-800 dark:bg-slate-950 dark:text-slate-100 dark:placeholder:text-slate-650 dark:focus:border-primary-500"
                required
              />
            </div>
          </div>

          {/* Submit Trigger */}
          <button
            type="submit"
            disabled={loading}
            className="flex w-full items-center justify-center gap-2 rounded-2xl bg-gradient-to-r from-primary-600 to-indigo-650 py-3.5 text-sm font-bold text-white shadow-xl shadow-primary-500/20 hover:opacity-95 hover:shadow-primary-500/30 active:scale-[0.98] disabled:opacity-50 transition-all cursor-pointer"
          >
            {loading ? 'Signing in...' : 'Sign In'}
            {!loading && <ArrowRight className="h-4 w-4" />}
          </button>

        </form>

        {/* Navigation to Register */}
        <p className="mt-8 text-center text-sm font-medium text-slate-400 dark:text-slate-500">
          Don't have an account?{' '}
          <button
            onClick={onNavigateToRegister}
            className="font-bold text-primary-600 hover:text-primary-750 dark:text-primary-400 dark:hover:text-primary-300 transition-colors"
          >
            Create an account
          </button>
        </p>

      </div>
    </div>
  );
};

export default LoginPage;
