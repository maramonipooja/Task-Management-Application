import React, { useState, useEffect, useRef } from 'react';
import { useAuth } from '../contexts/AuthContext';
import taskService from '../services/taskService';
import FilterBar from '../components/FilterBar';
import TaskCard from '../components/TaskCard';
import TaskForm from '../components/TaskForm';
import LoadingSpinner from '../components/LoadingSpinner';
import { io } from 'socket.io-client';
import { 
  CheckSquare, 
  Clock, 
  CheckCircle, 
  AlertTriangle, 
  Calendar as CalendarIcon, 
  ArrowLeft, 
  ArrowRight,
  Plus
} from 'lucide-react';

const DashboardPage = ({ activeTab = 'dashboard' }) => {
  const { user } = useAuth();
  
  // Tasks state
  const [tasks, setTasks] = useState([]);
  const [statistics, setStatistics] = useState({
    total: 0,
    pending: 0,
    completed: 0,
    priorityHigh: 0,
    priorityMedium: 0,
    priorityLow: 0
  });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  // Filtering/Searching/Sorting State
  const [search, setSearch] = useState('');
  const [status, setStatus] = useState('all');
  const [priority, setPriority] = useState('all');
  const [sortBy, setSortBy] = useState('newest');

  // Modal Dialog Form State
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [selectedTask, setSelectedTask] = useState(null);
  const [formLoading, setFormLoading] = useState(false);

  // Calendar Date Navigation
  const [currentDate, setCurrentDate] = useState(new Date());

  // Socket reference
  const socketRef = useRef(null);

  // 1. Fetch Tasks from API
  const fetchTasks = async () => {
    try {
      setLoading(true);
      setError('');
      
      const filters = {};
      if (search.trim()) filters.search = search.trim();
      if (status !== 'all') filters.status = status;
      if (priority !== 'all') filters.priority = priority;
      filters.sortBy = sortBy;

      const response = await taskService.getTasks(filters);
      if (response.success) {
        setTasks(response.data);
        if (response.statistics) {
          setStatistics(response.statistics);
        }
      }
    } catch (err) {
      setError(err.response?.data?.message || err.message || 'Failed to fetch tasks');
    } finally {
      setLoading(false);
    }
  };

  // Re-fetch tasks whenever filters change
  useEffect(() => {
    // Basic debounce for search input
    const delayDebounceFn = setTimeout(() => {
      fetchTasks();
    }, search ? 300 : 0);

    return () => clearTimeout(delayDebounceFn);
  }, [search, status, priority, sortBy]);

  // 2. Real-Time Socket.IO Synchronization
  useEffect(() => {
    // Establish connection to host server
    const socket = io(window.location.origin || 'http://localhost:5000');
    socketRef.current = socket;

    socket.on('connect', () => {
      console.log('Socket connected to backend:', socket.id);
      // Join user specific secure room
      socket.emit('join', user?._id);
    });

    // Real-time task event handlers
    socket.on('task_created', (newTask) => {
      // Append task and trigger stats update
      setTasks((prev) => [newTask, ...prev]);
      recomputeStats();
    });

    socket.on('task_updated', (updatedTask) => {
      setTasks((prev) => 
        prev.map((t) => (t._id === updatedTask._id ? updatedTask : t))
      );
      recomputeStats();
    });

    socket.on('task_deleted', (deletedTaskId) => {
      setTasks((prev) => prev.filter((t) => t._id !== deletedTaskId));
      recomputeStats();
    });

    return () => {
      if (socket) {
        socket.disconnect();
      }
    };
  }, [user?._id]);

  // Trigger helper to recompute stats on socket changes
  const recomputeStats = async () => {
    try {
      const response = await taskService.getTasks();
      if (response.success && response.statistics) {
        setStatistics(response.statistics);
      }
    } catch (err) {
      console.error('Failed to sync statistics:', err);
    }
  };

  // 3. Form Submit Handler (Create or Update)
  const handleFormSubmit = async (taskData) => {
    try {
      setFormLoading(true);
      setError('');
      
      if (selectedTask) {
        // Edit Mode
        const response = await taskService.updateTask(selectedTask._id, taskData);
        if (response.success) {
          // Socket event will update local tasks, but we update locally as fallback
          setTasks((prev) =>
            prev.map((t) => (t._id === selectedTask._id ? response.data : t))
          );
        }
      } else {
        // Create Mode
        const response = await taskService.createTask(taskData);
        if (response.success) {
          // Fallback local update
          setTasks((prev) => [response.data, ...prev]);
        }
      }
      setIsFormOpen(false);
      setSelectedTask(null);
      recomputeStats();
    } catch (err) {
      setError(err.response?.data?.message || err.message || 'Failed to save task');
    } finally {
      setFormLoading(false);
    }
  };

  // Toggle Completion Status directly
  const handleToggleComplete = async (task) => {
    try {
      const updatedStatus = task.status === 'completed' ? 'pending' : 'completed';
      const response = await taskService.updateTask(task._id, { status: updatedStatus });
      if (response.success) {
        setTasks((prev) =>
          prev.map((t) => (t._id === task._id ? response.data : t))
        );
        recomputeStats();
      }
    } catch (err) {
      setError('Failed to update task completion state');
    }
  };

  // Delete Action Trigger
  const handleDeleteTask = async (taskId) => {
    if (window.confirm('Are you sure you want to delete this task?')) {
      try {
        const response = await taskService.deleteTask(taskId);
        if (response.success) {
          setTasks((prev) => prev.filter((t) => t._id !== taskId));
          recomputeStats();
        }
      } catch (err) {
        setError('Failed to delete task');
      }
    }
  };

  const handleEditClick = (task) => {
    setSelectedTask(task);
    setIsFormOpen(true);
  };

  const handleAddTaskClick = () => {
    setSelectedTask(null);
    setIsFormOpen(true);
  };

  // 4. HTML5 Drag-and-Drop Handlers for Kanban Board
  const handleDragStart = (e, taskId) => {
    e.dataTransfer.setData('text/plain', taskId);
    e.dataTransfer.effectAllowed = 'move';
  };

  const handleDrop = async (e, targetStatus) => {
    e.preventDefault();
    const taskId = e.dataTransfer.getData('text/plain');
    if (!taskId) return;

    const task = tasks.find((t) => t._id === taskId);
    if (!task || task.status === targetStatus) return;

    try {
      // Optimistic Local Update
      setTasks((prev) =>
        prev.map((t) => (t._id === taskId ? { ...t, status: targetStatus } : t))
      );

      const response = await taskService.updateTask(taskId, { status: targetStatus });
      if (!response.success) {
        // Rollback on fail
        fetchTasks();
      } else {
        recomputeStats();
      }
    } catch (err) {
      console.error('Kanban drag-drop sync error:', err);
      fetchTasks();
    }
  };

  // 5. Calendar Grid Calculation Handlers
  const getDaysInMonth = (year, month) => new Date(year, month + 1, 0).getDate();
  const getFirstDayOfMonth = (year, month) => new Date(year, month, 1).getDay();

  const handlePrevMonth = () => {
    setCurrentDate(new Date(currentDate.getFullYear(), currentDate.getMonth() - 1, 1));
  };

  const handleNextMonth = () => {
    setCurrentDate(new Date(currentDate.getFullYear(), currentDate.getMonth() + 1, 1));
  };

  const renderCalendar = () => {
    const year = currentDate.getFullYear();
    const month = currentDate.getMonth();

    const daysInMonth = getDaysInMonth(year, month);
    const firstDayIndex = getFirstDayOfMonth(year, month); // Day of week (0-6)
    
    const daysArray = [];

    // Fill blank buffer days before 1st of month
    for (let i = 0; i < firstDayIndex; i++) {
      daysArray.push({ blank: true });
    }

    // Populate actual month days
    for (let day = 1; day <= daysInMonth; day++) {
      const dateObj = new Date(year, month, day);
      // Find tasks belonging to this day
      const dayTasks = tasks.filter((task) => {
        if (!task.deadline) return false;
        const taskDate = new Date(task.deadline);
        return (
          taskDate.getFullYear() === year &&
          taskDate.getMonth() === month &&
          taskDate.getDate() === day
        );
      });

      daysArray.push({
        blank: false,
        day,
        date: dateObj,
        tasks: dayTasks
      });
    }

    const monthNames = [
      'January', 'February', 'March', 'April', 'May', 'June',
      'July', 'August', 'September', 'October', 'November', 'December'
    ];

    const weekDays = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

    return (
      <div className="glass rounded-3xl p-6 border border-slate-200/50 dark:border-slate-800/50 bg-white/80 dark:bg-slate-900/60 shadow-sm animate-fade-in">
        
        {/* Calendar Nav controls */}
        <div className="flex items-center justify-between mb-6">
          <h2 className="font-extrabold text-xl text-slate-850 dark:text-slate-100">
            {monthNames[month]} {year}
          </h2>
          <div className="flex items-center gap-2">
            <button
              onClick={handlePrevMonth}
              className="rounded-xl border border-slate-200/60 p-2 text-slate-500 hover:bg-slate-100 hover:text-slate-850 dark:border-slate-800 dark:text-slate-400 dark:hover:bg-slate-800 transition-colors"
            >
              <ArrowLeft className="h-4.5 w-4.5" />
            </button>
            <button
              onClick={() => setCurrentDate(new Date())}
              className="rounded-xl border border-slate-200/60 px-4 py-2 text-xs font-bold text-slate-600 hover:bg-slate-100 dark:border-slate-800 dark:text-slate-350 dark:hover:bg-slate-800 transition-colors"
            >
              Today
            </button>
            <button
              onClick={handleNextMonth}
              className="rounded-xl border border-slate-200/60 p-2 text-slate-500 hover:bg-slate-100 hover:text-slate-850 dark:border-slate-800 dark:text-slate-400 dark:hover:bg-slate-800 transition-colors"
            >
              <ArrowRight className="h-4.5 w-4.5" />
            </button>
          </div>
        </div>

        {/* Week Day headers */}
        <div className="grid grid-cols-7 gap-2 mb-2 text-center">
          {weekDays.map((wd) => (
            <div key={wd} className="text-xs font-bold uppercase tracking-wider text-slate-400 py-1.5 dark:text-slate-500">
              {wd}
            </div>
          ))}
        </div>

        {/* Calendar Monthly Grid */}
        <div className="grid grid-cols-7 gap-2">
          {daysArray.map((cell, idx) => {
            if (cell.blank) {
              return <div key={`blank-${idx}`} className="aspect-square rounded-2xl bg-slate-50/20 dark:bg-slate-900/10" />;
            }

            const isToday = 
              new Date().getFullYear() === year &&
              new Date().getMonth() === month &&
              new Date().getDate() === cell.day;

            return (
              <div
                key={`day-${cell.day}`}
                onClick={(e) => {
                  // Prevent opening create modal if task container clicked
                  if (e.target === e.currentTarget) {
                    const selectedYear = cell.date.getFullYear();
                    const selectedMonth = String(cell.date.getMonth() + 1).padStart(2, '0');
                    const selectedDay = String(cell.date.getDate()).padStart(2, '0');
                    setSelectedTask(null);
                    // Pre-fill date in native format YYYY-MM-DD
                    setIsFormOpen(true);
                    setTimeout(() => {
                      const dateInput = document.getElementById('task-deadline');
                      if (dateInput) dateInput.value = `${selectedYear}-${selectedMonth}-${selectedDay}`;
                    }, 50);
                  }
                }}
                className={`min-h-[90px] aspect-square rounded-2xl border p-2 flex flex-col justify-between cursor-pointer transition-all duration-200 ${
                  isToday
                    ? 'border-primary-500 bg-primary-50/20 dark:border-primary-500/80 dark:bg-primary-950/10'
                    : 'border-slate-100 bg-white/30 hover:border-slate-200 dark:border-slate-850 dark:bg-slate-950/25 dark:hover:border-slate-800'
                }`}
              >
                <div className="flex justify-between items-center">
                  <span className={`text-xs font-bold ${isToday ? 'text-primary-600 dark:text-primary-400' : 'text-slate-500 dark:text-slate-400'}`}>
                    {cell.day}
                  </span>
                  
                  {/* Floating addition prompt */}
                  <span className="opacity-0 hover:opacity-100 text-[10px] text-primary-500 font-bold hidden sm:inline-block">
                    + Add
                  </span>
                </div>

                {/* Day Tasks Container */}
                <div className="mt-1 flex-1 overflow-y-auto space-y-1 scrollbar-thin">
                  {cell.tasks.slice(0, 3).map((task) => {
                    const colors = {
                      high: 'bg-rose-50 text-rose-700 border-rose-100 dark:bg-rose-950/30 dark:text-rose-400 dark:border-rose-900/30',
                      medium: 'bg-amber-50 text-amber-700 border-amber-100 dark:bg-amber-950/30 dark:text-amber-400 dark:border-amber-900/30',
                      low: 'bg-emerald-50 text-emerald-700 border-emerald-100 dark:bg-emerald-950/30 dark:text-emerald-400 dark:border-emerald-900/30'
                    };
                    return (
                      <div
                        key={task._id}
                        onClick={(e) => {
                          e.stopPropagation();
                          handleEditClick(task);
                        }}
                        className={`text-[9px] font-bold px-2 py-0.7 rounded-lg truncate border leading-tight ${colors[task.priority]} ${
                          task.status === 'completed' ? 'line-through opacity-50' : ''
                        }`}
                        title={task.title}
                      >
                        {task.title}
                      </div>
                    );
                  })}
                  {cell.tasks.length > 3 && (
                    <div className="text-[8px] text-slate-400 font-bold text-center">
                      +{cell.tasks.length - 3} more
                    </div>
                  )}
                </div>

              </div>
            );
          })}
        </div>

      </div>
    );
  };

  // Render Stats Grid
  const renderStats = () => {
    const cards = [
      {
        title: 'Total Tasks',
        value: statistics.total,
        gradient: 'from-blue-500 to-indigo-650',
        text: 'All tasks created',
        icon: CheckSquare
      },
      {
        title: 'Pending Tasks',
        value: statistics.pending,
        gradient: 'from-amber-400 to-orange-650',
        text: 'Tasks to be done',
        icon: Clock
      },
      {
        title: 'Completed Tasks',
        value: statistics.completed,
        gradient: 'from-emerald-400 to-teal-650',
        text: 'Finished items',
        icon: CheckCircle
      },
      {
        title: 'High Priority',
        value: statistics.priorityHigh,
        gradient: 'from-rose-500 to-red-650',
        text: 'Requires urgent action',
        icon: AlertTriangle
      }
    ];

    return (
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4.5 mb-6">
        {cards.map((c, idx) => {
          const Icon = c.icon;
          return (
            <div
              key={idx}
              className={`relative overflow-hidden rounded-3xl p-5 shadow-sm border border-slate-200/50 dark:border-slate-800/50 bg-white dark:bg-slate-900/90 hover:shadow-md transition-all duration-300`}
            >
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-xs font-bold text-slate-400 uppercase tracking-wider">{c.title}</p>
                  <h3 className="mt-2 font-black text-3xl text-slate-800 dark:text-slate-100 tracking-tight leading-none">
                    {c.value}
                  </h3>
                </div>
                
                {/* Circular Gradient Icon Container */}
                <div className={`flex h-11 w-11 items-center justify-center rounded-2xl bg-gradient-to-tr ${c.gradient} text-white shadow-md`}>
                  <Icon className="h-5.5 w-5.5" />
                </div>
              </div>

              {/* Stat footer progress visual bar helper */}
              <div className="mt-4">
                <div className="h-1.5 w-full rounded-full bg-slate-100 dark:bg-slate-850">
                  <div
                    className={`h-full rounded-full bg-gradient-to-r ${c.gradient} transition-all duration-500`}
                    style={{
                      width: `${statistics.total > 0 ? (c.value / statistics.total) * 100 : 0}%`
                    }}
                  />
                </div>
                <p className="mt-2 text-[10px] font-semibold text-slate-400 dark:text-slate-500">
                  {c.text}
                </p>
              </div>

            </div>
          );
        })}
      </div>
    );
  };

  return (
    <div className="space-y-6">
      
      {/* Visual Error handling notification */}
      {error && (
        <div className="flex items-center gap-2 rounded-2xl bg-rose-50 px-5 py-4 text-sm font-semibold text-rose-600 dark:bg-rose-950/20 dark:text-rose-455 border border-rose-100/50 dark:border-rose-900/30">
          <AlertTriangle className="h-5 w-5" />
          {error}
          <button onClick={() => setError('')} className="ml-auto text-xs font-bold hover:underline">Dismiss</button>
        </div>
      )}

      {/* RENDER ACTIVE NAVIGATION VIEW TAB */}
      
      {/* 1. STANDARD DASHBOARD VIEW */}
      {activeTab === 'dashboard' && (
        <>
          {renderStats()}
          <FilterBar
            search={search}
            setSearch={setSearch}
            status={status}
            setStatus={setStatus}
            priority={priority}
            setPriority={setPriority}
            sortBy={sortBy}
            setSortBy={setSortBy}
            onAddTaskClick={handleAddTaskClick}
          />
          
          {loading ? (
            <LoadingSpinner size="lg" />
          ) : tasks.length === 0 ? (
            <div className="glass rounded-3xl p-12 text-center border border-slate-200/50 dark:border-slate-800/50 bg-white/50 dark:bg-slate-900/50">
              <p className="text-base text-slate-400 dark:text-slate-505 font-semibold">
                No tasks found matching your filters.
              </p>
              <button
                onClick={handleAddTaskClick}
                className="mt-4 inline-flex items-center gap-2 rounded-xl bg-primary-600 px-4.5 py-2.5 text-xs font-bold text-white shadow hover:bg-primary-700 transition-all cursor-pointer"
              >
                <Plus className="h-4 w-4" /> Create First Task
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
              {tasks.map((task) => (
                <TaskCard
                  key={task._id}
                  task={task}
                  onEdit={handleEditClick}
                  onDelete={handleDeleteTask}
                  onToggleComplete={handleToggleComplete}
                />
              ))}
            </div>
          )}
        </>
      )}

      {/* 2. KANBAN BOARD DRAG & DROP VIEW */}
      {activeTab === 'board' && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 h-full items-start">
          
          {/* Column Pending (status = pending) */}
          <div
            onDragOver={(e) => e.preventDefault()}
            onDrop={(e) => handleDrop(e, 'pending')}
            className="rounded-3xl border border-slate-200/60 bg-slate-100/50 p-5 dark:border-slate-800/60 dark:bg-slate-950/20 min-h-[500px] flex flex-col"
          >
            <div className="flex items-center justify-between mb-4.5">
              <div className="flex items-center gap-2.5">
                <span className="h-3.5 w-3.5 rounded-full bg-amber-400 shadow-sm animate-pulse" />
                <h2 className="font-extrabold text-base text-slate-750 dark:text-slate-100">
                  Pending Actions
                </h2>
              </div>
              <span className="rounded-lg bg-amber-50 px-2.5 py-1 text-xs font-bold text-amber-700 dark:bg-amber-950/20 dark:text-amber-400">
                {tasks.filter((t) => t.status === 'pending').length}
              </span>
            </div>

            <div className="flex-1 space-y-4">
              {tasks.filter((t) => t.status === 'pending').length === 0 ? (
                <div className="flex flex-col items-center justify-center py-12 border-2 border-dashed border-slate-200/50 rounded-2xl text-center px-4 dark:border-slate-850">
                  <p className="text-xs text-slate-400 font-bold uppercase tracking-wider">Drag pending tasks here</p>
                </div>
              ) : (
                tasks
                  .filter((t) => t.status === 'pending')
                  .map((task) => (
                    <div
                      key={task._id}
                      draggable
                      onDragStart={(e) => handleDragStart(e, task._id)}
                      className="cursor-grab active:cursor-grabbing"
                    >
                      <TaskCard
                        task={task}
                        onEdit={handleEditClick}
                        onDelete={handleDeleteTask}
                        onToggleComplete={handleToggleComplete}
                      />
                    </div>
                  ))
              )}
            </div>
          </div>

          {/* Column Completed (status = completed) */}
          <div
            onDragOver={(e) => e.preventDefault()}
            onDrop={(e) => handleDrop(e, 'completed')}
            className="rounded-3xl border border-slate-200/60 bg-slate-100/50 p-5 dark:border-slate-800/60 dark:bg-slate-950/20 min-h-[500px] flex flex-col"
          >
            <div className="flex items-center justify-between mb-4.5">
              <div className="flex items-center gap-2.5">
                <span className="h-3.5 w-3.5 rounded-full bg-emerald-450 shadow-sm" />
                <h2 className="font-extrabold text-base text-slate-750 dark:text-slate-100">
                  Finished Milestones
                </h2>
              </div>
              <span className="rounded-lg bg-emerald-50 px-2.5 py-1 text-xs font-bold text-emerald-700 dark:bg-emerald-950/20 dark:text-emerald-400">
                {tasks.filter((t) => t.status === 'completed').length}
              </span>
            </div>

            <div className="flex-1 space-y-4">
              {tasks.filter((t) => t.status === 'completed').length === 0 ? (
                <div className="flex flex-col items-center justify-center py-12 border-2 border-dashed border-slate-200/50 rounded-2xl text-center px-4 dark:border-slate-850">
                  <p className="text-xs text-slate-400 font-bold uppercase tracking-wider">Drag completed tasks here</p>
                </div>
              ) : (
                tasks
                  .filter((t) => t.status === 'completed')
                  .map((task) => (
                    <div
                      key={task._id}
                      draggable
                      onDragStart={(e) => handleDragStart(e, task._id)}
                      className="cursor-grab active:cursor-grabbing"
                    >
                      <TaskCard
                        task={task}
                        onEdit={handleEditClick}
                        onDelete={handleDeleteTask}
                        onToggleComplete={handleToggleComplete}
                      />
                    </div>
                  ))
              )}
            </div>
          </div>

        </div>
      )}

      {/* 3. MONTHLY CALENDAR GRID VIEW */}
      {activeTab === 'calendar' && renderCalendar()}

      {/* Reusable creation/edit dialog modal */}
      <TaskForm
        isOpen={isFormOpen}
        onClose={() => {
          setIsFormOpen(false);
          setSelectedTask(null);
        }}
        onSubmit={handleFormSubmit}
        initialTask={selectedTask}
        loading={formLoading}
      />

    </div>
  );
};

export default DashboardPage;
