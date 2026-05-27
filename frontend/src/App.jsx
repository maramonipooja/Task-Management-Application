import React, { useState } from 'react';
import { AuthProvider, useAuth } from './contexts/AuthContext';
import { ThemeProvider } from './contexts/ThemeContext';
import Navbar from './components/Navbar';
import Sidebar from './components/Sidebar';
import DashboardPage from './pages/DashboardPage';
import LoginPage from './pages/LoginPage';
import RegisterPage from './pages/RegisterPage';
import LoadingSpinner from './components/LoadingSpinner';

const MainAppLayout = () => {
  const { user, loading } = useAuth();
  const [currentPage, setCurrentPage] = useState('login'); // local auth page router
  const [activeTab, setActiveTab] = useState('dashboard'); // sidebar views router
  const [sidebarOpen, setSidebarOpen] = useState(false); // mobile drawer toggle

  // Initial loading spinner while checking Auth Context
  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-slate-50 dark:bg-slate-950 transition-colors">
        <div className="text-center">
          <LoadingSpinner size="lg" />
          <p className="mt-4 text-sm font-semibold text-slate-400 dark:text-slate-500 animate-pulse">
            Syncing workspace sessions...
          </p>
        </div>
      </div>
    );
  }

  // 1. Unauthenticated Router (Login / Register Toggle)
  if (!user) {
    if (currentPage === 'register') {
      return (
        <RegisterPage 
          onNavigateToLogin={() => setCurrentPage('login')} 
        />
      );
    }
    return (
      <LoginPage 
        onNavigateToRegister={() => setCurrentPage('register')} 
      />
    );
  }

  // 2. Authenticated Dashboard Layout
  return (
    <div className="flex h-screen overflow-hidden bg-slate-50 text-slate-800 dark:bg-slate-950 dark:text-slate-100 transition-colors duration-300">
      
      {/* Navigation Sidebar Panel (Desktop & Mobile Drawer Drawer overlay) */}
      <Sidebar 
        isOpen={sidebarOpen} 
        onClose={() => setSidebarOpen(false)}
        activeTab={activeTab}
        setActiveTab={setActiveTab}
      />

      {/* Main Container */}
      <div className="flex flex-1 flex-col overflow-hidden">
        
        {/* Top Navbar Header */}
        <Navbar 
          onMenuClick={() => setSidebarOpen(true)} 
        />

        {/* Scrollable Dashboard Workspace Content Panel */}
        <main className="flex-1 overflow-y-auto px-4 py-6 sm:px-6 md:px-8 bg-slate-50/50 dark:bg-slate-950/50">
          <div className="mx-auto max-w-7xl">
            <DashboardPage 
              activeTab={activeTab} 
            />
          </div>
        </main>

      </div>
    </div>
  );
};

function App() {
  return (
    <AuthProvider>
      <ThemeProvider>
        <MainAppLayout />
      </ThemeProvider>
    </AuthProvider>
  );
}

export default App;
