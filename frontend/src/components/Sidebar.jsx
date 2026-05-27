import React from 'react';
import { useAuth } from '../contexts/AuthContext';
import { LayoutDashboard, CheckSquare, Calendar, LogOut, X, Users, Settings } from 'lucide-react';

const Sidebar = ({ isOpen, onClose, activeTab = 'dashboard', setActiveTab }) => {
  const { logout, user } = useAuth();

  const navigation = [
    { id: 'dashboard', name: 'Dashboard', icon: LayoutDashboard },
    { id: 'board', name: 'Kanban Board', icon: CheckSquare },
    { id: 'calendar', name: 'Calendar View', icon: Calendar },
  ];

  const sidebarContent = (
    <div className="flex h-full flex-col border-r border-slate-200/80 bg-white dark:border-slate-800/80 dark:bg-slate-950 transition-colors duration-200">
      
      {/* Sidebar Header Brand */}
      <div className="flex h-16 items-center justify-between px-6 border-b border-slate-100 dark:border-slate-900">
        <div className="flex items-center gap-2">
          <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-tr from-primary-600 to-indigo-500 text-white shadow-md">
            <span className="font-bold text-lg">T</span>
          </div>
          <span className="font-bold text-xl tracking-tight text-slate-800 dark:text-slate-100">
            Taskly
          </span>
        </div>
        {/* Mobile close button */}
        <button
          onClick={onClose}
          className="rounded-lg p-1.5 text-slate-500 hover:bg-slate-100 dark:text-slate-400 dark:hover:bg-slate-900 md:hidden"
          aria-label="Close sidebar"
        >
          <X className="h-5 w-5" />
        </button>
      </div>

      {/* Navigation Items */}
      <div className="flex-1 overflow-y-auto px-4 py-6 space-y-1.5">
        {navigation.map((item) => {
          const Icon = item.icon;
          const isActive = activeTab === item.id;
          return (
            <button
              key={item.id}
              onClick={() => {
                setActiveTab(item.id);
                if (onClose) onClose(); // Close mobile drawer
              }}
              className={`flex w-full items-center gap-3.5 rounded-xl px-4 py-3 text-left text-sm font-semibold transition-all ${
                isActive
                  ? 'bg-primary-50 text-primary-700 dark:bg-primary-950/40 dark:text-primary-400 shadow-sm border-l-4 border-primary-600'
                  : 'text-slate-500 hover:bg-slate-50 hover:text-slate-900 dark:text-slate-400 dark:hover:bg-slate-900 dark:hover:text-slate-200'
              }`}
            >
              <Icon className={`h-5 w-5 ${isActive ? 'text-primary-600 dark:text-primary-400' : 'text-slate-400'}`} />
              {item.name}
            </button>
          );
        })}
      </div>

      {/* Sidebar Footer User & Logout */}
      <div className="p-4 border-t border-slate-100 dark:border-slate-900">
        <div className="flex items-center gap-3 px-3 py-2 rounded-2xl bg-slate-50 dark:bg-slate-900/40 border border-slate-100 dark:border-slate-850">
          <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-indigo-100 font-bold text-indigo-700 dark:bg-indigo-950/50 dark:text-indigo-400">
            {user?.name ? user.name[0].toUpperCase() : 'U'}
          </div>
          <div className="min-w-0 flex-1">
            <p className="text-xs font-bold text-slate-800 dark:text-slate-100 truncate">{user?.name}</p>
            <p className="text-[10px] text-slate-400 truncate">{user?.email}</p>
          </div>
        </div>
        <button
          onClick={logout}
          className="mt-3 flex w-full items-center gap-3.5 rounded-xl px-4 py-3 text-left text-sm font-semibold text-slate-500 hover:bg-rose-50 hover:text-rose-600 dark:text-slate-400 dark:hover:bg-rose-950/20 dark:hover:text-rose-400 transition-colors"
        >
          <LogOut className="h-5 w-5 text-slate-400 group-hover:text-rose-600" />
          Sign Out
        </button>
      </div>

    </div>
  );

  return (
    <>
      {/* Desktop Sidebar (Permanent) */}
      <aside className="hidden h-screen w-64 shrink-0 md:block sticky top-0">
        {sidebarContent}
      </aside>

      {/* Mobile Drawer (Absolute overlay) */}
      {isOpen && (
        <div className="fixed inset-0 z-50 flex md:hidden">
          {/* Overlay backdrop */}
          <div
            onClick={onClose}
            className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm transition-opacity duration-300"
          />
          {/* Drawer content panel */}
          <div className="relative flex w-64 max-w-xs flex-col transition-all duration-300 ease-in-out shadow-2xl h-full animate-slide-in">
            {sidebarContent}
          </div>
        </div>
      )}
    </>
  );
};

export default Sidebar;
