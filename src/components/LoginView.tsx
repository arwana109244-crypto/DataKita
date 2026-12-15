import { FormEvent, useState } from 'react';
import { ArrowRight, Eye, EyeOff, GraduationCap, LogOut, ShieldCheck } from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import { useApp } from '../context/AppContext';
import { DataKitaLogo } from './DataKitaLogo';

const EASE_OUT = [0.16, 1, 0.3, 1] as const;

function GoogleLogoSvg() {
  return (
    <svg className="w-4 h-4 shrink-0" viewBox="0 0 24 24" aria-hidden="true">
      <path
        fill="#4285F4"
        d="M23.745 12.27c0-.7-.06-1.4-.19-2.07H12v4.51h6.6c-.29 1.52-1.14 2.82-2.4 3.68v3.05h3.88c2.27-2.09 3.665-5.17 3.665-9.17Z"
      />
      <path
        fill="#34A853"
        d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.88-3.05c-1.08.72-2.45 1.16-4.05 1.16-3.12 0-5.77-2.11-6.72-4.96H1.29v3.14C3.26 21.3 7.31 24 12 24Z"
      />
      <path
        fill="#FBBC05"
        d="M5.28 14.24c-.24-.72-.38-1.49-.38-2.24s.14-1.52.38-2.24V6.62H1.29C.47 8.24 0 10.06 0 12s.47 3.76 1.29 5.38l3.99-3.14Z"
      />
      <path
        fill="#EA4335"
        d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0 7.31 0 3.26 2.7 1.29 6.62l3.99 3.14c.95-2.85 3.6-4.96 6.72-4.96Z"
      />
    </svg>
  );
}

export function LoginView() {
  const {
    firebaseUser,
    profile,
    isAdmin,
    authLoading,
    authError,
    clearAuthError,
    loginWithGoogle,
    loginWithEmail,
    registerWithEmail,
    logout,
    setActiveView,
    openChapter,
    activeChapterId,
  } = useApp();

  const [mode, setMode] = useState<'login' | 'register'>('login');
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [localError, setLocalError] = useState<string | null>(null);

  const switchMode = (nextMode: 'login' | 'register') => {
    setMode(nextMode);
    setLocalError(null);
    clearAuthError();
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setLocalError(null);
    clearAuthError();

    if (mode === 'register') {
      if (!fullName.trim()) {
        setLocalError('Nama lengkap wajib diisi.');
        return;
      }
      if (password.length < 6) {
        setLocalError('Kata sandi minimal 6 karakter.');
        return;
      }
      if (password !== confirmPassword) {
        setLocalError('Konfirmasi kata sandi tidak cocok.');
        return;
      }
      await registerWithEmail(fullName, email, password);
    } else {
      await loginWithEmail(email, password);
    }
  };

  const visibleError = localError || authError;

  return (
    <div className="min-h-[calc(100vh-4rem)] grid grid-cols-1 lg:grid-cols-2 bg-white">
      {/* Left Architectural Panel: Deep Slate Ink -> Royal Cobalt + Subtle Amber Spark */}
      <div className="relative overflow-hidden bg-gradient-to-br from-[#0F172A] via-[#1E3A8A] to-[#1D4ED8] text-white p-8 sm:p-14 lg:p-16 flex flex-col justify-between min-h-[360px]">
        <motion.svg
          initial={{ opacity: 0, scale: 0.96 }}
          animate={{ opacity: 0.22, scale: 1 }}
          transition={{ duration: 0.7, ease: EASE_OUT }}
          className="absolute inset-0 w-full h-full pointer-events-none"
          viewBox="0 0 700 800"
          fill="none"
          preserveAspectRatio="xMidYMid slice"
          aria-hidden="true"
        >
          <path d="M-80 180 L480 60 C530 260 510 560 410 820" stroke="white" strokeWidth="1.5" />
          <path d="M-80 280 L530 140 C585 340 565 600 475 840" stroke="white" strokeWidth="1.5" />
          <path
            d="M-80 380 L580 220 C640 420 620 650 540 860"
            stroke="#FBBF24"
            strokeWidth="1.5"
            strokeOpacity="0.65"
          />
          <path d="M-80 480 L630 300 C695 500 675 700 605 880" stroke="white" strokeWidth="1.5" />
        </motion.svg>

        <motion.div
          initial={{ opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4, ease: EASE_OUT }}
          className="relative z-10 space-y-8 my-auto py-8"
        >
          <DataKitaLogo size="lg" variant="light" showWordmark={false} />

          <div className="space-y-4 max-w-md">
            <h1 className="font-display text-4xl sm:text-5xl font-bold tracking-tight leading-[1.08] text-white text-balance">
              Halo
              <br />
              <span className="text-amber-300">DataKita!</span>
            </h1>
            <p className="text-sm sm:text-base text-slate-200/90 leading-relaxed">
              Belajar database lebih terarah lewat materi terstruktur, visualisasi interaktif, Lab SQL langsung di browser, dan kuis berpenilaian.
            </p>
          </div>
        </motion.div>

        <div className="relative z-10 text-xs text-slate-300/75">
          © 2026 DataKita. Platform Belajar Database Interaktif.
        </div>
      </div>

      {/* Right Clean Minimal Form Panel */}
      <div className="bg-white p-8 sm:p-14 lg:p-16 flex flex-col justify-center">
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.35, delay: 0.06, ease: EASE_OUT }}
          className="w-full max-w-sm mx-auto space-y-7"
        >
          <button
            type="button"
            onClick={() => setActiveView('home')}
            className="cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 rounded-lg"
          >
            <DataKitaLogo size="md" />
          </button>

          {firebaseUser && profile ? (
            <div className="space-y-6">
              <div className="space-y-1.5">
                <h2 className="font-display text-2xl sm:text-3xl font-bold text-slate-900">
                  Selamat Datang!
                </h2>
                <p className="text-xs text-slate-500 leading-relaxed">
                  Masuk sebagai{' '}
                  <span className="font-semibold text-slate-800">{profile.displayName}</span> (
                  {isAdmin ? 'Admin' : 'Siswa'}) ·{' '}
                  <span className="font-mono">{profile.email}</span>
                </p>
              </div>

              <div className="space-y-3">
                <motion.button
                  type="button"
                  whileHover={{ y: -1 }}
                  whileTap={{ scale: 0.985 }}
                  transition={{ duration: 0.14 }}
                  onClick={() => openChapter(activeChapterId || 'bab-1', 'kuis')}
                  className="w-full py-3 px-4 text-xs font-semibold text-white bg-slate-900 hover:bg-blue-700 rounded-lg transition-colors inline-flex items-center justify-center gap-2 cursor-pointer"
                >
                  <GraduationCap className="w-4 h-4 text-amber-400" />
                  <span>Langsung ke Kuis Modul</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </motion.button>

                <motion.button
                  type="button"
                  whileHover={{ y: -1 }}
                  whileTap={{ scale: 0.985 }}
                  transition={{ duration: 0.14 }}
                  onClick={() => setActiveView('learn')}
                  className="w-full py-3 px-4 text-xs font-semibold text-slate-800 bg-white hover:bg-slate-50 border border-slate-200 rounded-lg transition-colors cursor-pointer"
                >
                  Buka Materi Kurikulum
                </motion.button>

                {isAdmin && (
                  <motion.button
                    type="button"
                    whileHover={{ y: -1 }}
                    whileTap={{ scale: 0.985 }}
                    transition={{ duration: 0.14 }}
                    onClick={() => setActiveView('admin')}
                    className="w-full py-3 px-4 text-xs font-semibold text-amber-900 bg-amber-50 hover:bg-amber-100 border border-amber-200 rounded-lg transition-colors inline-flex items-center justify-center gap-2 cursor-pointer"
                  >
                    <ShieldCheck className="w-4 h-4 text-amber-600" />
                    <span>Kelola Materi & Video (Admin)</span>
                  </motion.button>
                )}
              </div>

              <div className="pt-2 text-center">
                <button
                  type="button"
                  onClick={() => void logout()}
                  className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-500 hover:text-red-600 underline underline-offset-4 transition-colors cursor-pointer"
                >
                  <LogOut className="w-3.5 h-3.5" />
                  Keluar dari akun ini
                </button>
              </div>
            </div>
          ) : (
            <div className="space-y-5">
              {/* Segmented Masuk / Daftar Switch */}
              <div className="grid grid-cols-2 p-1 bg-slate-100 rounded-xl">
                {(['login', 'register'] as const).map((tab) => {
                  const active = mode === tab;
                  return (
                    <button
                      key={tab}
                      type="button"
                      onClick={() => switchMode(tab)}
                      className={`relative py-2 text-xs font-semibold rounded-lg transition-colors cursor-pointer ${
                        active ? 'text-slate-900' : 'text-slate-500 hover:text-slate-800'
                      }`}
                    >
                      {active && (
                        <motion.span
                          layoutId="auth-mode-pill"
                          transition={{ type: 'spring', stiffness: 450, damping: 35 }}
                          className="absolute inset-0 bg-white rounded-lg shadow-xs border border-slate-200/70"
                        />
                      )}
                      <span className="relative z-10">
                        {tab === 'login' ? 'Masuk Akun' : 'Daftar Gratis'}
                      </span>
                    </button>
                  );
                })}
              </div>

              <AnimatePresence mode="wait">
                <motion.div
                  key={mode}
                  initial={{ opacity: 0, y: 6 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -4 }}
                  transition={{ duration: 0.16, ease: EASE_OUT }}
                  className="space-y-5"
                >
                  <div className="space-y-1.5">
                    <h2 className="font-display text-2xl sm:text-3xl font-bold text-slate-900">
                      {mode === 'login' ? 'Selamat Datang Kembali!' : 'Buat Akun Siswa'}
                    </h2>
                    <p className="text-xs text-slate-500 leading-relaxed">
                      {mode === 'login' ? (
                        <>
                          Belum punya akun?{' '}
                          <button
                            type="button"
                            onClick={() => switchMode('register')}
                            className="font-semibold text-blue-700 underline underline-offset-2 cursor-pointer"
                          >
                            Daftar gratis sekarang
                          </button>{' '}
                          dalam hitungan detik.
                        </>
                      ) : (
                        <>
                          Sudah punya akun?{' '}
                          <button
                            type="button"
                            onClick={() => switchMode('login')}
                            className="font-semibold text-blue-700 underline underline-offset-2 cursor-pointer"
                          >
                            Masuk di sini
                          </button>{' '}
                          untuk melanjutkan progresmu.
                        </>
                      )}
                    </p>
                  </div>

                  {visibleError && (
                    <div className="p-3 bg-red-50 border border-red-200 rounded-lg text-xs text-red-800 leading-relaxed">
                      {visibleError}
                    </div>
                  )}

                  <form onSubmit={(e) => void handleSubmit(e)} className="space-y-3.5">
                    {mode === 'register' && (
                      <div>
                        <label
                          htmlFor="auth-name"
                          className="block text-xs font-medium text-slate-700 mb-1"
                        >
                          Nama Lengkap
                        </label>
                        <input
                          id="auth-name"
                          type="text"
                          required
                          maxLength={120}
                          value={fullName}
                          onChange={(e) => setFullName(e.target.value)}
                          placeholder="Contoh: Budi Santoso"
                          className="w-full px-3.5 py-2.5 text-sm bg-slate-50 border border-slate-200 rounded-lg focus:outline-none focus:bg-white focus:ring-2 focus:ring-blue-600 transition-colors"
                        />
                      </div>
                    )}

                    <div>
                      <label
                        htmlFor="auth-email"
                        className="block text-xs font-medium text-slate-700 mb-1"
                      >
                        Email
                      </label>
                      <input
                        id="auth-email"
                        type="email"
                        required
                        maxLength={200}
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        placeholder="nama@email.com"
                        className="w-full px-3.5 py-2.5 text-sm bg-slate-50 border border-slate-200 rounded-lg focus:outline-none focus:bg-white focus:ring-2 focus:ring-blue-600 transition-colors"
                      />
                    </div>

                    <div>
                      <label
                        htmlFor="auth-password"
                        className="block text-xs font-medium text-slate-700 mb-1"
                      >
                        Kata Sandi
                      </label>
                      <div className="relative">
                        <input
                          id="auth-password"
                          type={showPassword ? 'text' : 'password'}
                          required
                          minLength={6}
                          value={password}
                          onChange={(e) => setPassword(e.target.value)}
                          placeholder="Minimal 6 karakter"
                          className="w-full pl-3.5 pr-10 py-2.5 text-sm bg-slate-50 border border-slate-200 rounded-lg focus:outline-none focus:bg-white focus:ring-2 focus:ring-blue-600 transition-colors"
                        />
                        <button
                          type="button"
                          onClick={() => setShowPassword((v) => !v)}
                          aria-label={showPassword ? 'Sembunyikan kata sandi' : 'Lihat kata sandi'}
                          className="absolute right-2.5 top-1/2 -translate-y-1/2 p-1 text-slate-400 hover:text-slate-700 cursor-pointer"
                        >
                          {showPassword ? (
                            <EyeOff className="w-4 h-4" />
                          ) : (
                            <Eye className="w-4 h-4" />
                          )}
                        </button>
                      </div>
                    </div>

                    {mode === 'register' && (
                      <div>
                        <label
                          htmlFor="auth-confirm-password"
                          className="block text-xs font-medium text-slate-700 mb-1"
                        >
                          Konfirmasi Kata Sandi
                        </label>
                        <input
                          id="auth-confirm-password"
                          type={showPassword ? 'text' : 'password'}
                          required
                          minLength={6}
                          value={confirmPassword}
                          onChange={(e) => setConfirmPassword(e.target.value)}
                          placeholder="Ulangi kata sandi"
                          className="w-full px-3.5 py-2.5 text-sm bg-slate-50 border border-slate-200 rounded-lg focus:outline-none focus:bg-white focus:ring-2 focus:ring-blue-600 transition-colors"
                        />
                      </div>
                    )}

                    <motion.button
                      type="submit"
                      whileHover={{ y: -1 }}
                      whileTap={{ scale: 0.985 }}
                      transition={{ duration: 0.14 }}
                      disabled={authLoading}
                      className="w-full py-3 px-4 text-xs font-semibold text-white bg-slate-900 hover:bg-blue-700 disabled:opacity-50 rounded-lg transition-colors cursor-pointer"
                    >
                      {authLoading
                        ? 'Memproses...'
                        : mode === 'register'
                        ? 'Daftar Sekarang'
                        : 'Masuk Sekarang'}
                    </motion.button>
                  </form>

                  <div className="space-y-2.5">
                    <motion.button
                      type="button"
                      whileHover={{ y: -1 }}
                      whileTap={{ scale: 0.985 }}
                      transition={{ duration: 0.14 }}
                      disabled={authLoading}
                      onClick={() => void loginWithGoogle()}
                      className="w-full py-3 px-4 text-xs font-semibold text-slate-800 bg-white hover:bg-slate-50 border border-slate-200 rounded-lg transition-colors inline-flex items-center justify-center gap-2.5 disabled:opacity-50 cursor-pointer"
                    >
                      <GoogleLogoSvg />
                      <span>
                        {mode === 'register' ? 'Daftar Cepat dengan Google' : 'Masuk dengan Google'}
                      </span>
                    </motion.button>

                    <motion.button
                      type="button"
                      whileHover={{ y: -1 }}
                      whileTap={{ scale: 0.985 }}
                      transition={{ duration: 0.14 }}
                      onClick={() => openChapter(activeChapterId || 'bab-1', 'kuis')}
                      className="w-full py-3 px-4 text-xs font-semibold text-blue-700 bg-blue-50/80 hover:bg-blue-100/80 border border-blue-200 rounded-lg transition-colors inline-flex items-center justify-center gap-2 cursor-pointer"
                    >
                      <GraduationCap className="w-4 h-4 text-amber-600" />
                      <span>Langsung ke Kuis Modul</span>
                      <ArrowRight className="w-3.5 h-3.5" />
                    </motion.button>
                  </div>
                </motion.div>
              </AnimatePresence>
            </div>
          )}
        </motion.div>
      </div>
    </div>
  );
}
