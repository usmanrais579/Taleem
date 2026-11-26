/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { AppProvider, useApp } from './context/AppContext';
import { Navbar } from './components/common/Navbar';
import { Footer } from './components/common/Footer';
import { ToastContainer } from './components/common/ToastContainer';

// Pages
import { HomePage } from './pages/HomePage';
import { AiTutorPage } from './pages/AiTutorPage';
import { SubjectsPage } from './pages/SubjectsPage';
import { QuizzesPage } from './pages/QuizzesPage';
import { ExamPrepPage } from './pages/ExamPrepPage';
import { NotesPage } from './pages/NotesPage';
import { DashboardPage } from './pages/DashboardPage';
import { StudyPlannerPage } from './pages/StudyPlannerPage';
import { SavedPage } from './pages/SavedPage';
import { HistoryPage } from './pages/HistoryPage';
import { ProfilePage } from './pages/ProfilePage';
import { SettingsPage } from './pages/SettingsPage';
import { PricingPage } from './pages/PricingPage';
import { FaqPage } from './pages/FaqPage';
import { AuthPage } from './pages/AuthPage';

// Protected Route Guard
const ProtectedRoute: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { isAuthenticated, authLoading } = useApp();

  if (authLoading) {
    return (
      <div className="min-h-[60vh] flex flex-col items-center justify-center gap-3">
        <div className="w-9 h-9 border-3 border-blue-600 border-t-cyan-400 rounded-full animate-spin"></div>
        <p className="text-xs text-slate-500 font-medium">Checking TaleemAI student session...</p>
      </div>
    );
  }

  if (!isAuthenticated) {
    return <AuthPage initialMode="login" />;
  }

  return <>{children}</>;
};

const AppContent: React.FC = () => {
  const { currentPath } = useApp();

  const renderPage = () => {
    // Normalize path by stripping trailing slash if any
    const normalized = currentPath.length > 1 && currentPath.endsWith('/') 
      ? currentPath.slice(0, -1) 
      : currentPath;

    switch (normalized) {
      case '/':
        return <HomePage />;
      case '/ai-tutor':
        return <AiTutorPage />;
      case '/subjects':
        return <SubjectsPage />;
      case '/quizzes':
        return <QuizzesPage />;
      case '/exam-prep':
        return <ExamPrepPage />;
      case '/notes':
        return <NotesPage />;
      case '/dashboard':
        return <DashboardPage />;
      case '/study-planner':
        return <StudyPlannerPage />;
      case '/saved':
        return <SavedPage />;
      case '/history':
        return <HistoryPage />;
      case '/profile':
        return (
          <ProtectedRoute>
            <ProfilePage />
          </ProtectedRoute>
        );
      case '/settings':
        return (
          <ProtectedRoute>
            <SettingsPage />
          </ProtectedRoute>
        );
      case '/pricing':
        return <PricingPage />;
      case '/faq':
        return <FaqPage />;
      case '/login':
        return <AuthPage initialMode="login" />;
      case '/signup':
        return <AuthPage initialMode="signup" />;
      case '/forgot-password':
        return <AuthPage initialMode="forgot-password" />;
      default:
        return <HomePage />;
    }
  };

  const isTutorPage = currentPath === '/ai-tutor';

  return (
    <div className="min-h-screen flex flex-col bg-slate-50 dark:bg-[#090e17] text-slate-900 dark:text-slate-100 transition-colors">
      <Navbar />
      <main className="flex-1">
        {renderPage()}
      </main>
      {/* On AI Tutor page, skip bulky footer so chat gets maximum viewport height */}
      {!isTutorPage && <Footer />}
      <ToastContainer />
    </div>
  );
};

export default function App() {
  return (
    <AppProvider>
      <AppContent />
    </AppProvider>
  );
}
