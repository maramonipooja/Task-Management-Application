import React, { useState, useEffect } from 'react';
import { X, Calendar, AlertCircle } from 'lucide-react';

const TaskForm = ({ isOpen, onClose, onSubmit, initialTask = null, loading = false }) => {
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [priority, setPriority] = useState('medium');
  const [deadline, setDeadline] = useState('');
  const [validationError, setValidationError] = useState('');

  // Pre-fill form if editing an existing task
  useEffect(() => {
    if (initialTask) {
      setTitle(initialTask.title || '');
      setDescription(initialTask.description || '');
      setPriority(initialTask.priority || 'medium');
      // Format date to YYYY-MM-DD for native input
      if (initialTask.deadline) {
        const d = new Date(initialTask.deadline);
        const yyyy = d.getFullYear();
        const mm = String(d.getMonth() + 1).padStart(2, '0');
        const dd = String(d.getDate()).padStart(2, '0');
        setDeadline(`${yyyy}-${mm}-${dd}`);
      } else {
        setDeadline('');
      }
    } else {
      // Clear form for new task creation
      setTitle('');
      setDescription('');
      setPriority('medium');
      setDeadline('');
    }
    setValidationError('');
  }, [initialTask, isOpen]);

  const handleSubmit = (e) => {
    e.preventDefault();
    setValidationError('');

    if (!title.trim()) {
      setValidationError('Task title is required');
      return;
    }

    const taskData = {
      title: title.trim(),
      description: description.trim(),
      priority,
      deadline: deadline ? new Date(deadline).toISOString() : null
    };

    onSubmit(taskData);
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      
      {/* Dark backdrop blur mask */}
      <div
        onClick={onClose}
        className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm transition-opacity duration-300"
      />

      {/* Modal Dialog Card */}
      <div className="glass relative w-full max-w-lg transform overflow-hidden rounded-3xl bg-white border border-slate-200/80 shadow-2xl transition-all duration-300 dark:border-slate-800 dark:bg-slate-900 animate-slide-up">
        
        {/* Header bar */}
        <div className="flex h-16 items-center justify-between border-b border-slate-100 px-6 dark:border-slate-800/60">
          <h2 className="font-bold text-lg text-slate-800 dark:text-slate-100">
            {initialTask ? 'Edit Task' : 'Create New Task'}
          </h2>
          <button
            onClick={onClose}
            className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-700 dark:hover:bg-slate-800 dark:hover:text-slate-200 transition-colors"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Form Body */}
        <form onSubmit={handleSubmit} className="p-6 space-y-4">
          
          {/* Validation Error Alert */}
          {validationError && (
            <div className="flex items-center gap-2 rounded-xl bg-rose-50 px-4 py-3 text-sm font-semibold text-rose-600 dark:bg-rose-950/20 dark:text-rose-450 border border-rose-100/50 dark:border-rose-900/30">
              <AlertCircle className="h-4.5 w-4.5" />
              {validationError}
            </div>
          )}

          {/* Title Input */}
          <div className="space-y-1">
            <label htmlFor="task-title" className="text-xs font-bold uppercase tracking-wider text-slate-400 dark:text-slate-500">
              Task Title <span className="text-rose-500">*</span>
            </label>
            <input
              id="task-title"
              type="text"
              placeholder="e.g. Design app dashboard landing page"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              className="w-full rounded-xl border border-slate-200/80 bg-white px-4 py-2.5 text-sm font-medium text-slate-800 outline-none focus:border-primary-500 focus:ring-2 focus:ring-primary-500/20 dark:border-slate-800 dark:bg-slate-950 dark:text-slate-100 dark:focus:border-primary-500"
              required
            />
          </div>

          {/* Description Input */}
          <div className="space-y-1">
            <label htmlFor="task-desc" className="text-xs font-bold uppercase tracking-wider text-slate-400 dark:text-slate-500">
              Description
            </label>
            <textarea
              id="task-desc"
              rows={3}
              placeholder="Provide a detailed description of what needs to be done..."
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              className="w-full rounded-xl border border-slate-200/80 bg-white px-4 py-2.5 text-sm font-medium text-slate-800 outline-none focus:border-primary-500 focus:ring-2 focus:ring-primary-500/20 dark:border-slate-800 dark:bg-slate-950 dark:text-slate-100 dark:focus:border-primary-500 resize-none"
            />
          </div>

          {/* Grid for Priority and Deadline */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            
            {/* Priority Selector Grid */}
            <div className="space-y-1">
              <span className="text-xs font-bold uppercase tracking-wider text-slate-400 dark:text-slate-500">
                Priority
              </span>
              <div className="grid grid-cols-3 rounded-xl bg-slate-100/80 p-0.7 dark:bg-slate-950 border border-slate-200/30 dark:border-slate-800/30">
                {['low', 'medium', 'high'].map((p) => {
                  const colors = {
                    low: 'text-emerald-600 bg-white dark:bg-slate-800 dark:text-emerald-400 shadow-sm border border-emerald-100/30 dark:border-emerald-900/30',
                    medium: 'text-amber-600 bg-white dark:bg-slate-800 dark:text-amber-400 shadow-sm border border-amber-100/30 dark:border-amber-900/30',
                    high: 'text-rose-600 bg-white dark:bg-slate-800 dark:text-rose-450 shadow-sm border border-rose-100/30 dark:border-rose-900/30'
                  };
                  const active = priority === p;
                  return (
                    <button
                      key={p}
                      type="button"
                      onClick={() => setPriority(p)}
                      className={`rounded-lg py-2 text-xs font-bold uppercase tracking-wide transition-all ${
                        active
                          ? colors[p]
                          : 'text-slate-400 hover:text-slate-700 dark:hover:text-slate-350'
                      }`}
                    >
                      {p}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Deadline Datepicker */}
            <div className="space-y-1">
              <label htmlFor="task-deadline" className="text-xs font-bold uppercase tracking-wider text-slate-400 dark:text-slate-500">
                Deadline
              </label>
              <div className="relative">
                <input
                  id="task-deadline"
                  type="date"
                  value={deadline}
                  onChange={(e) => setDeadline(e.target.value)}
                  className="w-full rounded-xl border border-slate-200/80 bg-white py-2 px-3.5 pr-8 text-xs font-semibold text-slate-700 outline-none focus:border-primary-500 focus:ring-2 focus:ring-primary-500/20 dark:border-slate-800 dark:bg-slate-950 dark:text-slate-200 dark:focus:border-primary-500"
                />
              </div>
            </div>

          </div>

          {/* Form Actions Footer */}
          <div className="flex items-center justify-end gap-3.5 pt-4 border-t border-slate-100 dark:border-slate-800/60">
            <button
              type="button"
              onClick={onClose}
              className="rounded-xl border border-slate-200 px-5 py-2.5 text-sm font-semibold text-slate-600 hover:bg-slate-50 dark:border-slate-800 dark:text-slate-400 dark:hover:bg-slate-800"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={loading}
              className="rounded-xl bg-gradient-to-r from-primary-600 to-indigo-650 px-6 py-2.5 text-sm font-semibold text-white shadow-md shadow-primary-500/10 hover:opacity-95 active:scale-[0.98] disabled:opacity-50 transition-all cursor-pointer"
            >
              {loading ? 'Saving...' : initialTask ? 'Save Changes' : 'Create Task'}
            </button>
          </div>

        </form>

      </div>
    </div>
  );
};

export default TaskForm;
