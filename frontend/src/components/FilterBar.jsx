import React from 'react';
import { Search, Plus, Filter, ArrowUpDown } from 'lucide-react';

const FilterBar = ({
  search,
  setSearch,
  status,
  setStatus,
  priority,
  setPriority,
  sortBy,
  setSortBy,
  onAddTaskClick
}) => {
  return (
    <div className="glass rounded-2xl p-4 shadow-sm transition-all duration-200 flex flex-col gap-4 border border-slate-200/50 dark:border-slate-800/50">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        
        {/* Search Input Bar */}
        <div className="relative flex-1 max-w-md">
          <Search className="absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400 dark:text-slate-500" />
          <input
            type="text"
            placeholder="Search tasks by title or description..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full rounded-xl border border-slate-200/60 bg-white/50 py-2.5 pl-11 pr-4 text-sm font-medium text-slate-800 placeholder:text-slate-400 outline-none focus:border-primary-500 focus:ring-2 focus:ring-primary-500/20 dark:border-slate-850 dark:bg-slate-900/30 dark:text-slate-100 dark:placeholder:text-slate-500 dark:focus:border-primary-500"
          />
        </div>

        {/* Action button to add task */}
        <button
          onClick={onAddTaskClick}
          className="flex items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-primary-600 to-indigo-600 px-5 py-2.5 text-sm font-semibold text-white shadow-lg shadow-primary-500/20 hover:opacity-95 hover:shadow-primary-500/30 active:scale-[0.98] transition-all cursor-pointer"
        >
          <Plus className="h-4.5 w-4.5" />
          Add New Task
        </button>

      </div>

      <div className="h-px bg-slate-100 dark:bg-slate-900" />

      {/* Advanced Filters */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="flex flex-wrap items-center gap-4.5">
          
          {/* Status Filters */}
          <div className="flex items-center gap-2">
            <span className="text-xs font-bold text-slate-400 uppercase tracking-wider">Status:</span>
            <div className="flex rounded-xl bg-slate-100/80 p-0.5 dark:bg-slate-900/60 border border-slate-200/30 dark:border-slate-800/30">
              {['all', 'pending', 'completed'].map((s) => (
                <button
                  key={s}
                  onClick={() => setStatus(s)}
                  className={`rounded-lg px-3 py-1.5 text-xs font-semibold uppercase tracking-wide transition-all ${
                    status === s
                      ? 'bg-white text-slate-800 shadow-sm dark:bg-slate-800 dark:text-slate-100'
                      : 'text-slate-500 hover:text-slate-800 dark:text-slate-400 dark:hover:text-slate-200'
                  }`}
                >
                  {s}
                </button>
              ))}
            </div>
          </div>

          {/* Priority Filters */}
          <div className="flex items-center gap-2">
            <span className="text-xs font-bold text-slate-400 uppercase tracking-wider">Priority:</span>
            <select
              value={priority}
              onChange={(e) => setPriority(e.target.value)}
              className="rounded-xl border border-slate-200 bg-white py-1.5 px-3.5 text-xs font-semibold text-slate-600 outline-none hover:border-slate-300 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-300 dark:hover:border-slate-700"
            >
              <option value="all">All Priorities</option>
              <option value="low">Low Priority</option>
              <option value="medium">Medium Priority</option>
              <option value="high">High Priority</option>
            </select>
          </div>

        </div>

        {/* Sorting Dropdowns */}
        <div className="flex items-center gap-2">
          <span className="text-xs font-bold text-slate-400 uppercase tracking-wider">Sort:</span>
          <select
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value)}
            className="rounded-xl border border-slate-200 bg-white py-1.5 px-3.5 text-xs font-semibold text-slate-600 outline-none hover:border-slate-300 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-300 dark:hover:border-slate-700"
          >
            <option value="newest">Newest First</option>
            <option value="deadline">Deadline First</option>
          </select>
        </div>

      </div>
    </div>
  );
};

export default FilterBar;
