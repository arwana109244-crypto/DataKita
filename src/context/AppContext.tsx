import React, { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react';
import {
  User,
  createUserWithEmailAndPassword,
  onAuthStateChanged,
  sendEmailVerification,
  signInWithEmailAndPassword,
  signInWithPopup,
  signOut,
  updateProfile,
} from 'firebase/auth';
import {
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocs,
  limit,
  onSnapshot,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
  where,
  writeBatch,
} from 'firebase/firestore';
import {
  AppView,
  ChapterData,
  PRIMARY_ADMIN_EMAIL,
  SCHEMA_LIMITS,
  SpecializationTrack,
  StudentProgress,
  UserProfile,
  VideoResource,
  WorkspaceTab,
} from '../types';
import { DEFAULT_CHAPTERS, DEFAULT_VIDEOS } from '../data/defaultCurriculum';
import { OperationType, auth, db, googleProvider, handleFirestoreError } from '../lib/firebase';

interface AppContextValue {
  authReady: boolean;
  firebaseUser: User | null;
  profile: UserProfile | null;
  isAdmin: boolean;
  authLoading: boolean;
  authError: string | null;
  clearAuthError: () => void;
  loginWithGoogle: () => Promise<void>;
  loginWithEmail: (email: string, password: string) => Promise<void>;
  registerWithEmail: (name: string, email: string, password: string) => Promise<void>;
  logout: () => Promise<void>;

  activeView: AppView;
  setActiveView: (view: AppView) => void;
  activeChapterId: string;
  setActiveChapterId: (id: string) => void;
  activeTab: WorkspaceTab;
  setActiveTab: (tab: WorkspaceTab) => void;
  openChapter: (chapterId: string, tab?: WorkspaceTab) => void;

  chapters: ChapterData[];
  videos: VideoResource[];
  isCloudSeeded: boolean;
  contentLoading: boolean;

  progressMap: Record<string, StudentProgress>;
  getChapterProgress: (chapterId: string) => StudentProgress;
  toggleLessonComplete: (chapterId: string, lessonId: string) => Promise<void>;
  toggleChecklistItem: (chapterId: string, idx: number) => Promise<void>;
  saveNotes: (chapterId: string, notes: string) => Promise<void>;
  saveSqlScript: (chapterId: string, sql: string, challengeSolved?: boolean) => Promise<void>;
  submitQuizScore: (chapterId: string, score: number) => Promise<void>;
  selectTrack: (track: SpecializationTrack) => Promise<void>;

  // Admin CRUD
  seedCurriculumToCloud: () => Promise<void>;
  saveChapter: (chapter: ChapterData, isNew: boolean) => Promise<void>;
  removeChapter: (chapterId: string) => Promise<void>;
  saveVideo: (video: VideoResource, isNew: boolean) => Promise<void>;
  removeVideo: (videoId: string) => Promise<void>;
  toastMessage: string | null;
  showToast: (msg: string) => void;
}

const AppContext = createContext<AppContextValue | null>(null);

const emptyProgress = (userId: string, chapterId: string): StudentProgress => ({
  userId,
  chapterId,
  completedLessonIds: [],
  completedChecklistIndices: [],
  notes: '',
  savedSql: '',
  sqlChallengeSolved: false,
  quizBestScore: 0,
  quizLastScore: 0,
  quizAttempts: 0,
  quizPassed: false,
});

export function AppProvider({ children }: { children: React.ReactNode }) {
  const [authReady, setAuthReady] = useState(false);
  const [firebaseUser, setFirebaseUser] = useState<User | null>(null);
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [isAdminClaimed, setIsAdminClaimed] = useState(false);
  const [authLoading, setAuthLoading] = useState(false);
  const [authError, setAuthError] = useState<string | null>(null);
  const pendingRegisterNameRef = useRef<string | null>(null);

  const clearAuthError = useCallback(() => setAuthError(null), []);

  const [activeView, setActiveView] = useState<AppView>('home');
  const [activeChapterId, setActiveChapterId] = useState<string>('bab-1');
  const [activeTab, setActiveTab] = useState<WorkspaceTab>('materi');

  const [cloudChapters, setCloudChapters] = useState<ChapterData[]>([]);
  const [cloudVideos, setCloudVideos] = useState<VideoResource[]>([]);
  const [hasLoadedChapters, setHasLoadedChapters] = useState(false);
  const [contentLoading, setContentLoading] = useState(true);

  const [progressMap, setProgressMap] = useState<Record<string, StudentProgress>>({});
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  const showToast = useCallback((msg: string) => {
    setToastMessage(msg);
  }, []);

  useEffect(() => {
    if (!toastMessage) return;
    const timer = window.setTimeout(() => setToastMessage(null), 3200);
    return () => window.clearTimeout(timer);
  }, [toastMessage]);

  // 1. Auth & Profile Bootstrap
  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (user) => {
      setFirebaseUser(user);
      setAuthError(null);

      if (!user) {
        setProfile(null);
        setIsAdminClaimed(false);
        setProgressMap({});
        setAuthReady(true);
        return;
      }

      try {
        const userRef = doc(db, 'users', user.uid);
        const userSnap = await getDoc(userRef);

        const adminDocSnap = await getDoc(doc(db, 'admins', user.uid)).catch(() => null);
        const isPrimaryAdmin = Boolean(user.email && user.email === PRIMARY_ADMIN_EMAIL && user.emailVerified);
        const isInAdminsCollection = Boolean(adminDocSnap?.exists());
        const resolvedIsAdmin = isPrimaryAdmin || isInAdminsCollection;

        if (!userSnap.exists()) {
          const initialRole = resolvedIsAdmin ? 'admin' : 'student';
          const resolvedName =
            pendingRegisterNameRef.current ||
            user.displayName ||
            user.email?.split('@')[0] ||
            'Pembelajar';
          pendingRegisterNameRef.current = null;
          const newProfile: UserProfile = {
            uid: user.uid,
            displayName: resolvedName.slice(0, 120),
            email: (user.email || '').slice(0, 200),
            role: initialRole,
            photoURL: (user.photoURL || '').slice(0, 500),
            selectedTrack: 'none',
          };
          await setDoc(userRef, {
            ...newProfile,
            createdAt: serverTimestamp(),
            updatedAt: serverTimestamp(),
          });
          setProfile(newProfile);
          setIsAdminClaimed(resolvedIsAdmin);
        } else {
          const data = userSnap.data() as UserProfile;
          const effectiveRole = resolvedIsAdmin ? 'admin' : data.role;
          setProfile({ ...data, role: effectiveRole });
          setIsAdminClaimed(effectiveRole === 'admin');
        }
      } catch (err) {
        handleFirestoreError(err, OperationType.GET, `users/${user.uid}`);
      } finally {
        setAuthReady(true);
      }
    });

    return () => unsubscribe();
  }, []);

  // 2. Load Curriculum Chapters & Videos (live from Firestore)
  useEffect(() => {
    if (!authReady) return;
    setContentLoading(true);

    const chaptersQuery = isAdminClaimed
      ? query(collection(db, 'chapters'), limit(50))
      : query(collection(db, 'chapters'), where('isPublished', '==', true), limit(50));

    const videosQuery = isAdminClaimed
      ? query(collection(db, 'videos'), limit(100))
      : query(collection(db, 'videos'), where('isPublished', '==', true), limit(100));

    const unsubChapters = onSnapshot(
      chaptersQuery,
      (snapshot) => {
        const list: ChapterData[] = [];
        snapshot.forEach((d) => list.push(d.data() as ChapterData));
        list.sort((a, b) => a.order - b.order);
        setCloudChapters(list);
        setHasLoadedChapters(true);
        setContentLoading(false);
      },
      (error) => {
        setContentLoading(false);
        handleFirestoreError(error, OperationType.LIST, 'chapters');
      }
    );

    const unsubVideos = onSnapshot(
      videosQuery,
      (snapshot) => {
        const list: VideoResource[] = [];
        snapshot.forEach((d) => list.push(d.data() as VideoResource));
        list.sort((a, b) => a.order - b.order);
        setCloudVideos(list);
      },
      (error) => {
        handleFirestoreError(error, OperationType.LIST, 'videos');
      }
    );

    return () => {
      unsubChapters();
      unsubVideos();
    };
  }, [authReady, isAdminClaimed]);

  // 3. Load Authenticated User's Progress
  useEffect(() => {
    if (!authReady || !firebaseUser?.uid) return;
    const uid = firebaseUser.uid;
    const progressPath = `users/${uid}/progress`;
    const q = query(collection(db, progressPath), where('userId', '==', uid), limit(50));

    const unsub = onSnapshot(
      q,
      (snapshot) => {
        const map: Record<string, StudentProgress> = {};
        snapshot.forEach((d) => {
          const item = d.data() as StudentProgress;
          map[item.chapterId] = item;
        });
        setProgressMap(map);
      },
      (error) => {
        handleFirestoreError(error, OperationType.LIST, progressPath);
      }
    );

    return () => unsub();
  }, [authReady, firebaseUser?.uid]);

  const isCloudSeeded = hasLoadedChapters && cloudChapters.length > 0;
  const chapters = useMemo(
    () => (cloudChapters.length > 0 ? cloudChapters : DEFAULT_CHAPTERS),
    [cloudChapters]
  );
  const videos = useMemo(
    () => (cloudChapters.length > 0 ? cloudVideos : DEFAULT_VIDEOS),
    [cloudChapters.length, cloudVideos]
  );

  const loginWithGoogle = useCallback(async () => {
    setAuthLoading(true);
    setAuthError(null);
    try {
      const result = await signInWithPopup(auth, googleProvider);
      const isOwnerAdmin = result.user.email === PRIMARY_ADMIN_EMAIL;
      showToast(
        isOwnerAdmin
          ? `Selamat datang kembali, Admin (${result.user.displayName || result.user.email})`
          : `Berhasil masuk sebagai Siswa (${result.user.displayName || result.user.email})`
      );
      setActiveView(isOwnerAdmin ? 'admin' : 'learn');
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Gagal masuk dengan Google.';
      if (!msg.includes('popup-closed-by-user')) {
        setAuthError('Login Google dibatalkan atau gagal. Silakan coba kembali.');
      }
    } finally {
      setAuthLoading(false);
    }
  }, [showToast]);

  const loginWithEmail = useCallback(
    async (email: string, password: string) => {
      const cleanEmail = email.trim();
      if (!cleanEmail || !password) {
        setAuthError('Email dan kata sandi wajib diisi.');
        return;
      }
      setAuthLoading(true);
      setAuthError(null);
      try {
        const result = await signInWithEmailAndPassword(auth, cleanEmail, password);
        const isOwnerAdmin =
          result.user.email === PRIMARY_ADMIN_EMAIL && result.user.emailVerified;
        showToast(
          isOwnerAdmin
            ? `Selamat datang kembali, Admin (${result.user.displayName || result.user.email})`
            : `Berhasil masuk (${result.user.displayName || result.user.email})`
        );
        setActiveView(isOwnerAdmin ? 'admin' : 'learn');
      } catch (err) {
        const code = (err as { code?: string })?.code || '';
        if (
          code === 'auth/invalid-credential' ||
          code === 'auth/wrong-password' ||
          code === 'auth/user-not-found'
        ) {
          setAuthError('Email atau kata sandi belum tepat.');
        } else if (code === 'auth/invalid-email') {
          setAuthError('Format alamat email tidak valid.');
        } else if (code === 'auth/too-many-requests') {
          setAuthError('Terlalu banyak percobaan gagal. Silakan tunggu sebentar lalu coba lagi.');
        } else if (code === 'auth/operation-not-allowed') {
          setAuthError(
            'Metode Email & Kata Sandi belum diaktifkan di Firebase Console. Aktifkan di Authentication → Sign-in method → Email/Password atau gunakan Masuk dengan Google.'
          );
        } else {
          setAuthError('Gagal masuk ke akun. Silakan coba lagi.');
        }
      } finally {
        setAuthLoading(false);
      }
    },
    [showToast]
  );

  const registerWithEmail = useCallback(
    async (name: string, email: string, password: string) => {
      const cleanName = name.trim().slice(0, 120);
      const cleanEmail = email.trim().slice(0, 200);
      if (!cleanName) {
        setAuthError('Nama lengkap wajib diisi.');
        return;
      }
      if (!cleanEmail) {
        setAuthError('Alamat email wajib diisi.');
        return;
      }
      if (password.length < 6) {
        setAuthError('Kata sandi minimal 6 karakter.');
        return;
      }

      setAuthLoading(true);
      setAuthError(null);
      pendingRegisterNameRef.current = cleanName;
      try {
        const cred = await createUserWithEmailAndPassword(auth, cleanEmail, password);
        await updateProfile(cred.user, { displayName: cleanName }).catch(() => {});
        void sendEmailVerification(cred.user).catch(() => {});
        showToast(`Selamat datang, ${cleanName}! Akun Siswa berhasil didaftarkan.`);
        setActiveView('learn');
      } catch (err) {
        pendingRegisterNameRef.current = null;
        const code = (err as { code?: string })?.code || '';
        if (code === 'auth/email-already-in-use') {
          setAuthError('Email ini sudah terdaftar. Silakan pindah ke tab Masuk.');
        } else if (code === 'auth/invalid-email') {
          setAuthError('Format alamat email tidak valid.');
        } else if (code === 'auth/weak-password') {
          setAuthError('Kata sandi terlalu lemah. Gunakan minimal 6 karakter.');
        } else if (code === 'auth/operation-not-allowed') {
          setAuthError(
            'Pendaftaran Email & Kata Sandi belum diaktifkan di Firebase Console. Aktifkan di Authentication → Sign-in method → Email/Password atau gunakan tombol Google.'
          );
        } else {
          setAuthError('Gagal mendaftarkan akun baru. Silakan coba kembali.');
        }
      } finally {
        setAuthLoading(false);
      }
    },
    [showToast]
  );

  const logout = useCallback(async () => {
    await signOut(auth);
    setActiveView('home');
    showToast('Kamu telah keluar dari akun.');
  }, [showToast]);

  const openChapter = useCallback((chapterId: string, tab: WorkspaceTab = 'materi') => {
    setActiveChapterId(chapterId);
    setActiveTab(tab);
    setActiveView('learn');
  }, []);

  const getChapterProgress = useCallback(
    (chapterId: string): StudentProgress => {
      const uid = firebaseUser?.uid || 'guest';
      return progressMap[chapterId] || emptyProgress(uid, chapterId);
    },
    [firebaseUser?.uid, progressMap]
  );

  const persistProgress = useCallback(
    async (chapterId: string, updater: (current: StudentProgress) => StudentProgress) => {
      if (!firebaseUser?.uid) {
        showToast('Silakan masuk dengan akun Google terlebih dahulu untuk menyimpan progres.');
        return;
      }
      const uid = firebaseUser.uid;
      const current = progressMap[chapterId] || emptyProgress(uid, chapterId);
      const next = updater(current);
      const docPath = `users/${uid}/progress/${chapterId}`;
      const ref = doc(db, 'users', uid, 'progress', chapterId);

      const sanitizedPayload = {
        userId: uid,
        chapterId,
        completedLessonIds: next.completedLessonIds.slice(0, 30),
        completedChecklistIndices: next.completedChecklistIndices.slice(0, 20),
        notes: next.notes.slice(0, SCHEMA_LIMITS.NOTES_MAX),
        savedSql: next.savedSql.slice(0, SCHEMA_LIMITS.SQL_MAX),
        sqlChallengeSolved: Boolean(next.sqlChallengeSolved),
        quizBestScore: Math.max(0, Math.min(100, Math.round(next.quizBestScore))),
        quizLastScore: Math.max(0, Math.min(100, Math.round(next.quizLastScore))),
        quizAttempts: Math.max(0, Math.min(10000, Math.round(next.quizAttempts))),
        quizPassed: Boolean(next.quizPassed),
        updatedAt: serverTimestamp(),
      };

      try {
        const existingSnap = await getDoc(ref);
        if (existingSnap.exists()) {
          const { userId: _u, chapterId: _c, ...updateFields } = sanitizedPayload;
          await updateDoc(ref, updateFields);
        } else {
          await setDoc(ref, sanitizedPayload);
        }
      } catch (err) {
        handleFirestoreError(err, OperationType.WRITE, docPath);
      }
    },
    [firebaseUser?.uid, progressMap, showToast]
  );

  const toggleLessonComplete = useCallback(
    async (chapterId: string, lessonId: string) => {
      await persistProgress(chapterId, (cur) => {
        const exists = cur.completedLessonIds.includes(lessonId);
        const completedLessonIds = exists
          ? cur.completedLessonIds.filter((id) => id !== lessonId)
          : [...cur.completedLessonIds, lessonId];
        return { ...cur, completedLessonIds };
      });
    },
    [persistProgress]
  );

  const toggleChecklistItem = useCallback(
    async (chapterId: string, idx: number) => {
      await persistProgress(chapterId, (cur) => {
        const exists = cur.completedChecklistIndices.includes(idx);
        const completedChecklistIndices = exists
          ? cur.completedChecklistIndices.filter((i) => i !== idx)
          : [...cur.completedChecklistIndices, idx];
        return { ...cur, completedChecklistIndices };
      });
    },
    [persistProgress]
  );

  const saveNotes = useCallback(
    async (chapterId: string, notes: string) => {
      await persistProgress(chapterId, (cur) => ({ ...cur, notes }));
      showToast('Catatan belajarmu berhasil disimpan.');
    },
    [persistProgress, showToast]
  );

  const saveSqlScript = useCallback(
    async (chapterId: string, sql: string, challengeSolved?: boolean) => {
      await persistProgress(chapterId, (cur) => ({
        ...cur,
        savedSql: sql,
        sqlChallengeSolved: challengeSolved !== undefined ? challengeSolved || cur.sqlChallengeSolved : cur.sqlChallengeSolved,
      }));
    },
    [persistProgress]
  );

  const submitQuizScore = useCallback(
    async (chapterId: string, score: number) => {
      const clamped = Math.max(0, Math.min(100, Math.round(score)));
      await persistProgress(chapterId, (cur) => {
        const best = Math.max(cur.quizBestScore, clamped);
        const passed = cur.quizPassed || clamped >= 70;
        return {
          ...cur,
          quizLastScore: clamped,
          quizBestScore: best,
          quizAttempts: cur.quizAttempts + 1,
          quizPassed: passed,
        };
      });
      showToast(
        clamped >= 70
          ? `Skor kuis ${clamped}/100 tersimpan. Selamat, modul lulus!`
          : `Skor kuis ${clamped}/100 tersimpan. Pelajari pembahasannya dan coba lagi.`
      );
    },
    [persistProgress, showToast]
  );

  const selectTrack = useCallback(
    async (track: SpecializationTrack) => {
      if (!firebaseUser?.uid) {
        showToast('Masuk dengan Google terlebih dahulu untuk menyimpan jalur kariermu.');
        return;
      }
      const ref = doc(db, 'users', firebaseUser.uid);
      try {
        await updateDoc(ref, {
          selectedTrack: track,
          updatedAt: serverTimestamp(),
        });
        setProfile((prev) => (prev ? { ...prev, selectedTrack: track } : prev));
        showToast('Pilihan jalur spesialisasi Bab 7 tersimpan.');
      } catch (err) {
        handleFirestoreError(err, OperationType.UPDATE, `users/${firebaseUser.uid}`);
      }
    },
    [firebaseUser?.uid, showToast]
  );

  // --- Admin CRUD Operations ---
  const seedCurriculumToCloud = useCallback(async () => {
    if (!firebaseUser?.uid || !isAdminClaimed) return;
    const uid = firebaseUser.uid;
    try {
      const batch = writeBatch(db);
      for (const ch of DEFAULT_CHAPTERS) {
        const chRef = doc(db, 'chapters', ch.id);
        batch.set(chRef, {
          id: ch.id,
          order: ch.order,
          title: ch.title.slice(0, SCHEMA_LIMITS.TITLE_MAX),
          weekLabel: ch.weekLabel.slice(0, SCHEMA_LIMITS.WEEK_LABEL_MAX),
          target: ch.target.slice(0, SCHEMA_LIMITS.TARGET_MAX),
          summary: ch.summary.slice(0, SCHEMA_LIMITS.SUMMARY_MAX),
          visualizerType: ch.visualizerType,
          isPublished: ch.isPublished,
          lessons: ch.lessons.slice(0, SCHEMA_LIMITS.MAX_LESSONS),
          exerciseTitle: ch.exerciseTitle.slice(0, SCHEMA_LIMITS.EXERCISE_TITLE_MAX),
          exerciseDescription: ch.exerciseDescription.slice(0, SCHEMA_LIMITS.EXERCISE_DESC_MAX),
          exerciseChecklist: ch.exerciseChecklist.slice(0, SCHEMA_LIMITS.MAX_CHECKLIST),
          quizQuestions: ch.quizQuestions.slice(0, SCHEMA_LIMITS.MAX_QUIZ_QUESTIONS),
          updatedBy: uid,
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        });
      }
      for (const vid of DEFAULT_VIDEOS) {
        const vRef = doc(db, 'videos', vid.id);
        batch.set(vRef, {
          id: vid.id,
          chapterId: vid.chapterId,
          youtubeId: vid.youtubeId,
          title: vid.title.slice(0, SCHEMA_LIMITS.VIDEO_TITLE_MAX),
          channelName: vid.channelName.slice(0, SCHEMA_LIMITS.CHANNEL_MAX),
          durationLabel: vid.durationLabel.slice(0, SCHEMA_LIMITS.DURATION_MAX),
          description: vid.description.slice(0, SCHEMA_LIMITS.VIDEO_DESC_MAX),
          timestamps: vid.timestamps.slice(0, SCHEMA_LIMITS.MAX_TIMESTAMPS),
          order: vid.order,
          isPublished: vid.isPublished,
          updatedBy: uid,
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        });
      }
      await batch.commit();
      showToast('7 Bab kurikulum dan 10 video berhasil disinkronkan ke Firestore.');
    } catch (err) {
      handleFirestoreError(err, OperationType.WRITE, 'chapters');
    }
  }, [firebaseUser?.uid, isAdminClaimed, showToast]);

  const saveChapter = useCallback(
    async (chapter: ChapterData, isNew: boolean) => {
      if (!firebaseUser?.uid || !isAdminClaimed) return;
      const uid = firebaseUser.uid;
      const ref = doc(db, 'chapters', chapter.id);
      const path = `chapters/${chapter.id}`;

      const basePayload = {
        order: Math.max(1, Math.min(100, Math.round(chapter.order))),
        title: chapter.title.trim().slice(0, SCHEMA_LIMITS.TITLE_MAX),
        weekLabel: chapter.weekLabel.trim().slice(0, SCHEMA_LIMITS.WEEK_LABEL_MAX),
        target: chapter.target.trim().slice(0, SCHEMA_LIMITS.TARGET_MAX),
        summary: chapter.summary.trim().slice(0, SCHEMA_LIMITS.SUMMARY_MAX),
        visualizerType: chapter.visualizerType,
        isPublished: Boolean(chapter.isPublished),
        lessons: chapter.lessons.slice(0, SCHEMA_LIMITS.MAX_LESSONS),
        exerciseTitle: chapter.exerciseTitle.trim().slice(0, SCHEMA_LIMITS.EXERCISE_TITLE_MAX),
        exerciseDescription: chapter.exerciseDescription.trim().slice(0, SCHEMA_LIMITS.EXERCISE_DESC_MAX),
        exerciseChecklist: chapter.exerciseChecklist.slice(0, SCHEMA_LIMITS.MAX_CHECKLIST),
        quizQuestions: chapter.quizQuestions.slice(0, SCHEMA_LIMITS.MAX_QUIZ_QUESTIONS),
        updatedBy: uid,
        updatedAt: serverTimestamp(),
      };

      try {
        const existingSnap = await getDoc(ref);
        if (!isNew && existingSnap.exists()) {
          await updateDoc(ref, basePayload);
          showToast(`Bab "${chapter.title}" berhasil diperbarui.`);
        } else {
          await setDoc(ref, {
            id: chapter.id,
            ...basePayload,
            createdAt: serverTimestamp(),
          });
          showToast(`Bab "${chapter.title}" berhasil ditambahkan ke database.`);
        }
      } catch (err) {
        handleFirestoreError(err, isNew ? OperationType.CREATE : OperationType.UPDATE, path);
      }
    },
    [firebaseUser?.uid, isAdminClaimed, showToast]
  );

  const removeChapter = useCallback(
    async (chapterId: string) => {
      if (!firebaseUser?.uid || !isAdminClaimed) return;
      const path = `chapters/${chapterId}`;
      try {
        await deleteDoc(doc(db, 'chapters', chapterId));
        if (activeChapterId === chapterId) {
          setActiveChapterId('bab-1');
        }
        showToast('Bab materi berhasil dihapus.');
      } catch (err) {
        handleFirestoreError(err, OperationType.DELETE, path);
      }
    },
    [activeChapterId, firebaseUser?.uid, isAdminClaimed, showToast]
  );

  const saveVideo = useCallback(
    async (video: VideoResource, isNew: boolean) => {
      if (!firebaseUser?.uid || !isAdminClaimed) return;
      const uid = firebaseUser.uid;
      const ref = doc(db, 'videos', video.id);
      const path = `videos/${video.id}`;

      const basePayload = {
        chapterId: video.chapterId,
        youtubeId: video.youtubeId,
        title: video.title.trim().slice(0, SCHEMA_LIMITS.VIDEO_TITLE_MAX),
        channelName: video.channelName.trim().slice(0, SCHEMA_LIMITS.CHANNEL_MAX),
        durationLabel: video.durationLabel.trim().slice(0, SCHEMA_LIMITS.DURATION_MAX),
        description: video.description.trim().slice(0, SCHEMA_LIMITS.VIDEO_DESC_MAX),
        timestamps: video.timestamps.slice(0, SCHEMA_LIMITS.MAX_TIMESTAMPS),
        order: Math.max(1, Math.min(100, Math.round(video.order))),
        isPublished: Boolean(video.isPublished),
        updatedBy: uid,
        updatedAt: serverTimestamp(),
      };

      try {
        const existingSnap = await getDoc(ref);
        if (!isNew && existingSnap.exists()) {
          await updateDoc(ref, basePayload);
          showToast(`Video "${video.title}" berhasil diperbarui.`);
        } else {
          await setDoc(ref, {
            id: video.id,
            ...basePayload,
            createdAt: serverTimestamp(),
          });
          showToast(`Video "${video.title}" berhasil disimpan ke database.`);
        }
      } catch (err) {
        handleFirestoreError(err, isNew ? OperationType.CREATE : OperationType.UPDATE, path);
      }
    },
    [firebaseUser?.uid, isAdminClaimed, showToast]
  );

  const removeVideo = useCallback(
    async (videoId: string) => {
      if (!firebaseUser?.uid || !isAdminClaimed) return;
      const path = `videos/${videoId}`;
      try {
        await deleteDoc(doc(db, 'videos', videoId));
        showToast('Video berhasil dihapus.');
      } catch (err) {
        handleFirestoreError(err, OperationType.DELETE, path);
      }
    },
    [firebaseUser?.uid, isAdminClaimed, showToast]
  );

  // Also ensure admin list check doesn't throw unused import
  void getDocs;

  return (
    <AppContext.Provider
      value={{
        authReady,
        firebaseUser,
        profile,
        isAdmin: isAdminClaimed,
        authLoading,
        authError,
        clearAuthError,
        loginWithGoogle,
        loginWithEmail,
        registerWithEmail,
        logout,
        activeView,
        setActiveView,
        activeChapterId,
        setActiveChapterId,
        activeTab,
        setActiveTab,
        openChapter,
        chapters,
        videos,
        isCloudSeeded,
        contentLoading,
        progressMap,
        getChapterProgress,
        toggleLessonComplete,
        toggleChecklistItem,
        saveNotes,
        saveSqlScript,
        submitQuizScore,
        selectTrack,
        seedCurriculumToCloud,
        saveChapter,
        removeChapter,
        saveVideo,
        removeVideo,
        toastMessage,
        showToast,
      }}
    >
      {children}
    </AppContext.Provider>
  );
}

export function useApp() {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error('useApp harus digunakan di dalam AppProvider');
  return ctx;
}
