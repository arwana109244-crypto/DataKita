import { AnimatePresence, MotionConfig, motion } from 'motion/react';
import { AppProvider, useApp } from './context/AppContext';
import { ErrorBoundary } from './components/ErrorBoundary';
import { DataKitaLogo } from './components/DataKitaLogo';
import { HomeOverview } from './components/HomeOverview';
import { LearningWorkspace } from './components/LearningWorkspace';
import { SqlSandbox } from './components/visualizers/SqlSandbox';
import { VisualMapView } from './components/VisualMapView';
import { ProgressView } from './components/ProgressView';
import { LoginView } from './components/LoginView';
import { AdminDashboard } from './components/AdminDashboard';

const PAGE_EASE = [0.16, 1, 0.3, 1] as const;

function AppShell() {
  const {
    activeView,
    setActiveView,
    activeChapterId,
    activeTab,
    openChapter,
    firebaseUser,
    isAdmin,
    toastMessage,
  } = useApp();

  const navItems: { key: string; label: string; isActive: boolean; onClick: () => void }[] = [
    {
      key: 'home',
      label: 'Beranda',
      isActive: activeView === 'home',
      onClick: () => setActiveView('home'),
    },
    {
      key: 'learn',
      label: 'Kurikulum',
      isActive: activeView === 'learn' && activeTab !== 'kuis',
      onClick: () => openChapter(activeChapterId || 'bab-1', 'materi'),
    },
    {
      key: 'quiz',
      label: 'Kuis',
      isActive: activeView === 'learn' && activeTab === 'kuis',
      onClick: () => openChapter(activeChapterId || 'bab-1', 'kuis'),
    },
    {
      key: 'sql-lab',
      label: 'Lab SQL',
      isActive: activeView === 'sql-lab',
      onClick: () => setActiveView('sql-lab'),
    },
    {
      key: 'progress',
      label: 'Progres',
      isActive: activeView === 'progress',
      onClick: () => setActiveView('progress'),
    },
  ];

  if (isAdmin) {
    navItems.push({
      key: 'admin',
      label: 'Panel Admin',
      isActive: activeView === 'admin',
      onClick: () => setActiveView('admin'),
    });
  }

  return (
    <div className="min-h-screen flex flex-col bg-[#F8FAFC] text-[#0F172A]">
      {/* Strict 3-Zone Top Bar Contract */}
      <header className="sticky top-0 z-30 bg-white/95 backdrop-blur-md border-b border-slate-200/90">
        <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-8">
          {/* Zone 1: Brand Wordmark + Logo */}
          <button
            type="button"
            onClick={() => setActiveView('home')}
            className="whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 rounded-lg"
            aria-label="DataKita Beranda"
          >
            <DataKitaLogo size="md" />
          </button>

          {/* Zone 2: Concise single-line navigation links with smooth sliding indicator */}
          <nav
            aria-label="Navigasi Utama"
            className="hidden md:flex items-center gap-6 text-sm font-medium text-slate-600"
          >
            {navItems.map((item) => (
              <button
                key={item.key}
                type="button"
                onClick={item.onClick}
                className={`relative py-2 whitespace-nowrap shrink-0 transition-colors duration-150 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 rounded ${
                  item.isActive
                    ? 'text-blue-700 font-semibold'
                    : 'hover:text-slate-900'
                }`}
              >
                {item.label}
                {item.isActive && (
                  <motion.span
                    layoutId="nav-active-bar"
                    transition={{ type: 'spring', stiffness: 440, damping: 34 }}
                    className="absolute left-0 right-0 -bottom-0.5 h-0.5 rounded-full bg-amber-500"
                  />
                )}
              </button>
            ))}
          </nav>

          {/* Zone 3: 1 Primary Action */}
          <div className="shrink-0">
            <motion.button
              type="button"
              whileHover={{ y: -1 }}
              whileTap={{ scale: 0.97 }}
              transition={{ duration: 0.14 }}
              onClick={() => setActiveView('login')}
              className="px-4 py-2 text-xs font-semibold text-white bg-slate-900 hover:bg-blue-700 rounded-lg transition-colors duration-150 whitespace-nowrap shrink-0 cursor-pointer"
            >
              {firebaseUser ? (isAdmin ? 'Akun Admin' : 'Akun Siswa') : 'Masuk Akun'}
            </motion.button>
          </div>
        </div>

        {/* Mobile Nav Row (Compact) */}
        <div className="md:hidden border-t border-slate-100 px-4 py-2 flex items-center gap-4 overflow-x-auto text-xs font-medium text-slate-600">
          {navItems.map((item) => (
            <button
              key={item.key}
              type="button"
              onClick={item.onClick}
              className={`whitespace-nowrap shrink-0 py-0.5 cursor-pointer transition-colors ${
                item.isActive
                  ? 'text-blue-700 font-semibold border-b-2 border-amber-500'
                  : 'hover:text-slate-900'
              }`}
            >
              {item.label}
            </button>
          ))}
        </div>
      </header>

      {/* Main Content with Smooth Compositor-Only Transitions */}
      <div className="flex-1">
        <AnimatePresence mode="wait">
          <motion.div
            key={activeView}
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -6 }}
            transition={{ duration: 0.22, ease: PAGE_EASE }}
          >
            {activeView === 'home' && <HomeOverview />}
            {activeView === 'learn' && <LearningWorkspace />}
            {activeView === 'sql-lab' && (
              <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-4">
                <div className="space-y-1">
                  <div className="text-xs font-semibold text-amber-700">
                    Praktik SQL Langsung di Browser
                  </div>
                  <h1 className="font-display text-2xl sm:text-3xl font-bold text-slate-900">
                    Lab SQL Sandbox Minimarket
                  </h1>
                  <p className="text-sm text-slate-600 max-w-2xl">
                    Uji perintah DDL, DML, DQL, JOIN, CTE, Window Functions, hingga EXPLAIN QUERY PLAN langsung pada database Minimarket terisolasi.
                  </p>
                </div>
                <SqlSandbox chapterId="bab-4" />
              </div>
            )}
            {activeView === 'visual-map' && <VisualMapView />}
            {activeView === 'progress' && <ProgressView />}
            {activeView === 'login' && <LoginView />}
            {activeView === 'admin' && <AdminDashboard />}
          </motion.div>
        </AnimatePresence>
      </div>

      {/* Quiet Editorial Footer */}
      {activeView !== 'login' && (
        <footer className="border-t border-slate-200 bg-white mt-12">
          <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-8 py-6 flex flex-wrap items-center justify-between gap-4 text-xs text-slate-500">
            <div className="flex items-center gap-3">
              <DataKitaLogo size="sm" showWordmark={false} />
              <span>DataKita — Platform Belajar Database Interaktif untuk Pemula</span>
            </div>
            <div className="flex items-center gap-5">
              <button
                type="button"
                onClick={() => openChapter(activeChapterId || 'bab-1', 'materi')}
                className="hover:text-blue-700 transition-colors cursor-pointer"
              >
                Kurikulum 7 Bab
              </button>
              <button
                type="button"
                onClick={() => openChapter(activeChapterId || 'bab-1', 'kuis')}
                className="hover:text-blue-700 transition-colors cursor-pointer"
              >
                Kuis Evaluasi
              </button>
              <button
                type="button"
                onClick={() => setActiveView('login')}
                className="hover:text-blue-700 transition-colors cursor-pointer"
              >
                Akses Siswa & Admin
              </button>
            </div>
          </div>
        </footer>
      )}

      {/* Toast Notification */}
      <AnimatePresence>
        {toastMessage && (
          <motion.div
            initial={{ opacity: 0, y: 14, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 10, scale: 0.96 }}
            transition={{ duration: 0.18, ease: PAGE_EASE }}
            className="fixed bottom-5 right-5 z-50 max-w-sm px-4 py-3 bg-slate-900 text-white text-xs font-medium rounded-xl shadow-lg border border-slate-800"
          >
            {toastMessage}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

export default function App() {
  return (
    <ErrorBoundary>
      <MotionConfig reducedMotion="user">
        <AppProvider>
          <AppShell />
        </AppProvider>
      </MotionConfig>
    </ErrorBoundary>
  );
}
