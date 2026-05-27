import React, { useState } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { useTheme } from '../contexts/ThemeContext';
import { Sun, Moon, LogOut, User, Menu, Bell } from 'lucide-react';

const Navbar = ({ onMenuClick }) => {
  const { user, logout } = useAuth();
  const { isDarkMode, toggleTheme } = useTheme();
  const [showDropdown, setShowDropdown] = useState(false);

  const getInitials = (name) => {
    return name
      ? name
          .split(' ')
          .map((n) => n[0])
          .join('')
          .toUpperCase()
          .slice(0, 2)
      : 'U';
  };

  return (
    <header className="sticky top-0 z-40 w-full border-b border-slate-200/80 bg-white/75 shadow-sm backdrop-blur-md transition-colors duration-200 dark:border-slate-800/80 dark:bg-slate-950/75 dark:shadow-slate-900/10">
      <div className="flex h-16 items-center justify-between px-4 sm:px-6">
        
        {/* Mobile Menu trigger */}
        <div className="flex items-center gap-4">
          <button
            onClick={onMenuClick}
            className="rounded-lg p-2 text-slate-500 hover:bg-slate-100 focus:outline-none dark:text-slate-400 dark:hover:bg-slate-900 md:hidden"
            aria-label="Toggle menu"
          >
            <Menu className="h-6 w-6" />
          </button>
          
          <div className="flex items-center gap-2">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-tr from-primary-600 to-indigo-500 text-white shadow-md shadow-primary-500/20">
              <span className="font-bold text-lg leading-none">T</span>
            </div>
            <span className="font-bold text-xl tracking-tight bg-gradient-to-r from-primary-600 via-indigo-500 to-primary-800 bg-clip-text text-transparent dark:from-primary-400 dark:via-indigo-400 dark:to-primary-300">
              Taskly
            </span>
          </div>
        </div>

        {/* Action Controls */}
        <div className="flex items-center gap-4">
          
          {/* Real-time sync badge indicator */}
          <div className="hidden sm:flex items-center gap-2 rounded-full bg-emerald-50 px-3 py-1 text-xs font-medium text-emerald-600 dark:bg-emerald-950/30 dark:text-emerald-400 border border-emerald-100/50 dark:border-emerald-900/30">
            <span className="relative flex h-2 w-2">
              <span className="absolute inline-flex h-full w-full animate-ping-soft rounded-full bg-emerald-400 opacity-75"></span>
              <span className="relative inline-flex h-2 w-2 rounded-full bg-emerald-500"></span>
            </span>
            Real-time
          </div>

          {/* Theme switcher button */}
          <button
            onClick={toggleTheme}
            className="rounded-xl p-2.5 text-slate-500 hover:bg-slate-100 hover:text-slate-800 focus:outline-none transition-all dark:text-slate-400 dark:hover:bg-slate-900 dark:hover:text-slate-100 border border-slate-200/50 dark:border-slate-800/50"
            aria-label="Toggle theme"
          >
            {isDarkMode ? <Sun className="h-5 w-5" /> : <Moon className="h-5 w-5" />}
          </button>

          {/* Profile User Dropdown */}
          <div className="relative">
            <button
              onClick={() => setShowDropdown(!showDropdown)}
              className="flex items-center gap-2 focus:outline-none rounded-xl p-1 hover:bg-slate-100 dark:hover:bg-slate-900 transition-colors"
            >
              <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-primary-100 font-semibold text-primary-700 dark:bg-primary-900/50 dark:text-primary-300 border border-primary-200/30 dark:border-primary-800/30">
                {getInitials(user?.name)}
              </div>
              <span className="hidden text-sm font-medium text-slate-700 dark:text-slate-300 md:block max-w-[120px] truncate">
                {user?.name}
              </span>
            </button>

            {/* Profile modal toggle dropdown */}
            {showDropdown && (
              <>
                <div
                  onClick={() => setShowDropdown(false)}
                  className="fixed inset-0 z-10"
                />
                <div className="absolute right-0 mt-2.5 w-56 origin-top-right rounded-2xl border border-slate-200/80 bg-white p-2.5 shadow-xl ring-1 ring-black/5 dark:border-slate-800 bg-slate-50/90 dark:bg-slate-900/90 z-20 backdrop-blur-md">
                  <div className="px-3.5 py-2.5 border-b border-slate-100 dark:border-slate-800/60 mb-2">
                    <p className="text-sm font-bold text-slate-800 dark:text-slate-100 truncate">{user?.name}</p>
                    <p className="text-xs text-slate-400 dark:text-slate-400 truncate">{user?.email}</p>
                  </div>
                  <button
                    onClick={() => {
                      setShowDropdown(false);
                      logout();
                    }}
                    className="flex w-full items-center gap-3 rounded-xl px-3.5 py-2.5 text-left text-sm font-medium text-rose-600 hover:bg-rose-50 dark:text-rose-400 dark:hover:bg-rose-950/20 transition-colors"
                  >
                    <LogOut className="h-4.5 w-4.5" />
                    Sign out
                  </button>
                </div>
              </>
            )}
          </div>

        </div>
      </div>
    </header>
  );
};

export default Navbar;
