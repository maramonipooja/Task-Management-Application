import React from 'react';
import { Calendar, Trash2, Edit2, AlertCircle, CheckCircle2 } from 'lucide-react';

const TaskCard = ({ task, onEdit, onDelete, onToggleComplete }) => {
  const { _id, title, description, status, priority, deadline } = task;

  const isCompleted = status === 'completed';

  // Dynamic priority styling
  const priorityStyles = {
    high: 'bg-rose-50 text-rose-700 border-rose-100 dark:bg-rose-950/20 dark:text-rose-400 dark:border-rose-900/30',
    medium: 'bg-amber-50 text-amber-700 border-amber-100 dark:bg-amber-950/20 dark:text-amber-400 dark:border-amber-900/30',
    low: 'bg-emerald-50 text-emerald-700 border-emerald-100 dark:bg-emerald-950/20 dark:text-emerald-400 dark:border-emerald-900/30'
  };

  // Formatter for human-readable deadlines
  const formatDeadline = (dateStr) => {
    if (!dateStr) return null;
    const date = new Date(dateStr);
    return date.toLocaleDateString(undefined, { year: 'numeric', month: 'short', day: 'numeric' });
  };

  // Check if task is overdue
  const getOverdueStatus = () => {
    if (!deadline || isCompleted) return { overdue: false, message: '' };
    
    const deadlineDate = new Date(deadline);
    deadlineDate.setHours(23, 59, 59, 999); // End of deadline day
    const today = new Date();
    
    if (deadlineDate < today) {
      return { overdue: true, message: 'Overdue' };
    }
    
    const timeDiff = deadlineDate.getTime() - today.getTime();
    const daysDiff = Math.ceil(timeDiff / (1000 * 3600 * 24));
    
    if (daysDiff === 0 || daysDiff === 1) {
      return { overdue: false, urgent: true, message: 'Due soon' };
    }
    
    return { overdue: false, message: '' };
  };

  const { overdue, urgent, message } = getOverdueStatus();
  const formattedDate = formatDeadline(deadline);

  return (
    <div
      className={`glass group relative rounded-2xl p-5 border shadow-sm transition-all duration-300 hover:-translate-y-1 hover:shadow-md ${
        isCompleted
          ? 'border-slate-200/50 bg-slate-50/50 dark:border-slate-800/40 dark:bg-slate-900/20 opacity-70'
          : 'border-slate-200/60 bg-white dark:border-slate-800/70 dark:bg-slate-900/80'
      }`}
    >
      <div className="flex items-start gap-4">
        
        {/* Custom Completed Checkbox */}
        <button
          onClick={() => onToggleComplete(task)}
          className={`mt-1 flex h-5.5 w-5.5 shrink-0 items-center justify-center rounded-lg border transition-all ${
            isCompleted
              ? 'bg-primary-600 border-primary-600 text-white dark:bg-primary-500 dark:border-primary-500'
              : 'border-slate-300 hover:border-primary-500 dark:border-slate-700 dark:hover:border-primary-500 bg-white dark:bg-slate-950'
          }`}
          aria-label={isCompleted ? 'Mark task as pending' : 'Mark task as completed'}
        >
          {isCompleted && <CheckCircle2 className="h-4.5 w-4.5 fill-current" />}
        </button>

        {/* Task Info details */}
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-2 mb-1.5">
            {/* Priority Badge */}
            <span
              className={`rounded-lg border px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wider ${
                priorityStyles[priority] || priorityStyles.medium
              }`}
            >
              {priority}
            </span>

            {/* Overdue/Urgent Alerts */}
            {overdue && (
              <span className="flex items-center gap-1 rounded-lg bg-rose-50 border border-rose-100 text-rose-700 px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wider dark:bg-rose-950/20 dark:text-rose-400 dark:border-rose-900/30">
                <AlertCircle className="h-3 w-3" />
                {message}
              </span>
            )}
            {urgent && (
              <span className="flex items-center gap-1 rounded-lg bg-amber-50 border border-amber-100 text-amber-700 px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wider dark:bg-amber-950/20 dark:text-amber-400 dark:border-amber-900/30">
                <AlertCircle className="h-3 w-3" />
                {message}
              </span>
            )}
          </div>

          <h3
            className={`font-bold text-base leading-snug text-slate-800 dark:text-slate-100 truncate ${
              isCompleted ? 'line-through text-slate-400 dark:text-slate-500' : ''
            }`}
          >
            {title}
          </h3>

          <p
            className={`mt-1.5 text-sm text-slate-500 dark:text-slate-400 line-clamp-2 ${
              isCompleted ? 'text-slate-400/80 dark:text-slate-500/80' : ''
            }`}
          >
            {description || <span className="italic text-slate-350 dark:text-slate-650">No description provided</span>}
          </p>

          {/* Task footer section */}
          {formattedDate && (
            <div className="mt-4 flex items-center gap-2.5 text-xs font-semibold text-slate-400 dark:text-slate-500">
              <Calendar className="h-4 w-4 text-slate-400" />
              <span className={`${overdue ? 'text-rose-500 font-bold' : ''}`}>
                {formattedDate}
              </span>
            </div>
          )}
        </div>

      </div>

      {/* Hover action bar overlay */}
      <div className="absolute right-3.5 bottom-3.5 flex items-center gap-1 opacity-0 group-hover:opacity-100 focus-within:opacity-100 transition-opacity duration-200 bg-white/95 dark:bg-slate-900/95 pl-2 py-0.5 rounded-lg border border-slate-100 dark:border-slate-800 shadow-sm">
        <button
          onClick={() => onEdit(task)}
          className="rounded-lg p-2 text-slate-500 hover:bg-slate-100 hover:text-slate-800 focus:outline-none dark:text-slate-400 dark:hover:bg-slate-800 dark:hover:text-slate-100 transition-colors"
          aria-label="Edit task"
        >
          <Edit2 className="h-3.8 w-3.8" />
        </button>
        <button
          onClick={() => onDelete(_id)}
          className="rounded-lg p-2 text-rose-500 hover:bg-rose-50 focus:outline-none dark:text-rose-450 dark:hover:bg-rose-955/20 transition-colors"
          aria-label="Delete task"
        >
          <Trash2 className="h-3.8 w-3.8" />
        </button>
      </div>

    </div>
  );
};

export default TaskCard;
