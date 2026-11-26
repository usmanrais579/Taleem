import React, { createContext, useContext, useState, useEffect } from 'react';
import { INITIAL_USER } from '../data/demoData';
import { UserProfile, Language, SavedItem, EducationLevel, UserPlan } from '../types';
import { AiClient, AiStatusResult } from '../services/aiClient';
import { 
  AuthClient, 
  SafeUser, 
  RegisterParams, 
  LoginParams, 
  UpdateProfileParams, 
  UpdateSettingsParams 
} from '../services/authClient';

export interface ToastMessage {
  id: string;
  message: string;
  type: 'success' | 'info' | 'warning';
}

export interface StoredConversationItem {
  id: string;
  title: string;
  subject?: string;
  createdAt: string;
  updatedAt: string;
  messages: any[];
}

interface AppContextType {
  currentPath: string;
  navigate: (path: string, options?: { initialQuestion?: string }) => void;
  isDarkMode: boolean;
  toggleDarkMode: () => void;
  language: Language;
  setLanguage: (lang: Language) => void;
  user: UserProfile;
  setUser: React.Dispatch<React.SetStateAction<UserProfile>>;
  isAuthenticated: boolean;
  authLoading: boolean;
  login: (params: LoginParams) => Promise<void>;
  signup: (params: RegisterParams) => Promise<void>;
  demoLogin: () => Promise<void>;
  logout: () => Promise<void>;
  updateProfile: (params: UpdateProfileParams) => Promise<void>;
  updateSettings: (params: UpdateSettingsParams) => Promise<void>;
  forgotPassword: (email: string) => Promise<{ success: boolean; resetToken: string; message: string }>;
  resetPassword: (token: string, newPassword: string) => Promise<{ success: boolean }>;
  toasts: ToastMessage[];
  showToast: (message: string, type?: 'success' | 'info' | 'warning') => void;
  savedQuestions: string[];
  toggleSaveQuestion: (question: string) => void;
  isSavedQuestion: (question: string) => boolean;
  savedItems: SavedItem[];
  saveItem: (item: Omit<SavedItem, 'id' | 'date'>) => void;
  removeSavedItem: (id: string) => void;
  isItemSaved: (titleOrContent: string) => boolean;
  activeTutorPrompt: string;
  setActiveTutorPrompt: (prompt: string) => void;
  aiStatus: AiStatusResult | null;
  aiUsage: { used: number; limit: number; remaining: number };
  refreshUsage: () => Promise<void>;
  conversations: StoredConversationItem[];
  activeConversationId: string | null;
  setActiveConversationId: (id: string | null) => void;
  startNewChat: () => string;
  deleteConversation: (id: string) => Promise<void>;
  refreshConversations: () => Promise<void>;
}

const AppContext = createContext<AppContextType | undefined>(undefined);

function mapSafeUserToProfile(safe: SafeUser, prev?: UserProfile): UserProfile {
  return {
    id: safe.id,
    name: safe.name,
    email: safe.email,
    avatar: safe.avatar || prev?.avatar || '',
    plan: safe.plan,
    preferredLanguage: safe.preferredLanguage,
    curriculum: safe.curriculum || 'FSc',
    classLevel: safe.classLevel || 'Intermediate (FSc / FA / ICS)',
    level: (safe.classLevel as EducationLevel) || prev?.level || 'Intermediate (FSc / FA / ICS)',
    streakDays: safe.streakDays ?? (prev?.streakDays || 1),
    questionsAsked: safe.questionsAsked ?? (prev?.questionsAsked || 0),
    quizzesCompleted: safe.quizzesCompleted ?? (prev?.quizzesCompleted || 0),
    avgScore: safe.avgScore ?? (prev?.avgScore || 0),
    targetExam: safe.examGoal || prev?.targetExam || 'Board Examinations',
    examGoal: safe.examGoal || 'Board Examinations',
    targetYear: prev?.targetYear || '2026',
    themePreference: safe.themePreference || 'dark',
    streakAlerts: safe.streakAlerts ?? true,
    speechRate: safe.speechRate || '1.0x',
    weakTopics: prev?.weakTopics || ['Cell Biology', 'Genetics', 'Organic Hydrocarbons'],
    created_at: safe.created_at,
    updated_at: safe.updated_at,
  };
}

export const AppProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  // Sync path with window.location
  const [currentPath, setCurrentPath] = useState<string>(() => {
    return window.location.pathname && window.location.pathname !== '' ? window.location.pathname : '/';
  });

  // Dark mode
  const [isDarkMode, setIsDarkMode] = useState<boolean>(() => {
    if (typeof window !== 'undefined') {
      const stored = localStorage.getItem('taleem_theme');
      if (stored) return stored === 'dark';
      return window.matchMedia('(prefers-color-scheme: dark)').matches;
    }
    return false;
  });

  const [language, setLanguage] = useState<Language>('en');
  const [user, setUser] = useState<UserProfile>(INITIAL_USER);
  const [isAuthenticated, setIsAuthenticated] = useState<boolean>(false);
  const [authLoading, setAuthLoading] = useState<boolean>(true);
  const [toasts, setToasts] = useState<ToastMessage[]>([]);
  const [activeTutorPrompt, setActiveTutorPrompt] = useState<string>('');

  // AI & Conversation States
  const [aiStatus, setAiStatus] = useState<AiStatusResult | null>(null);
  const [aiUsage, setAiUsage] = useState<{ used: number; limit: number; remaining: number }>({
    used: 0,
    limit: 10,
    remaining: 10,
  });
  const [conversations, setConversations] = useState<StoredConversationItem[]>([]);
  const [activeConversationId, setActiveConversationId] = useState<string | null>(null);

  // Saved items
  const [savedItems, setSavedItems] = useState<SavedItem[]>(() => {
    if (typeof window !== 'undefined') {
      const stored = localStorage.getItem('taleem_saved_items');
      if (stored) {
        try {
          return JSON.parse(stored);
        } catch {
          // ignore
        }
      }
    }
    return [
      {
        id: 'save-1',
        title: 'Photosynthesis Core Mechanism',
        content: '6CO₂ + 6H₂O + Sunlight → C₆H₁₂O₆ + 6O₂ (Occurs in chloroplasts, photolysis of water releases O₂)',
        subject: 'Biology',
        date: 'Today',
        type: 'explanation',
      },
      {
        id: 'save-2',
        title: "Newton's Second Law of Motion",
        content: 'F = m × a (Force equals mass times acceleration. Unit: Newton)',
        subject: 'Physics',
        date: 'Yesterday',
        type: 'question',
      },
      {
        id: 'save-3',
        title: 'Quadratic Formula Derivation',
        content: 'x = (-b ± √(b² - 4ac)) / (2a) for solving ax² + bx + c = 0',
        subject: 'Mathematics',
        date: '2 days ago',
        type: 'note',
      },
    ];
  });

  const savedQuestions = savedItems.map((s) => s.title);

  useEffect(() => {
    const root = document.documentElement;
    if (isDarkMode) {
      root.classList.add('dark');
      localStorage.setItem('taleem_theme', 'dark');
    } else {
      root.classList.remove('dark');
      localStorage.setItem('taleem_theme', 'light');
    }
  }, [isDarkMode]);

  useEffect(() => {
    localStorage.setItem('taleem_saved_items', JSON.stringify(savedItems));
  }, [savedItems]);

  // Session persistence on initial mount
  useEffect(() => {
    const initAuth = async () => {
      setAuthLoading(true);
      try {
        const token = AuthClient.getToken();
        if (token) {
          const remoteUser = await AuthClient.getMe();
          if (remoteUser) {
            setUser((prev) => mapSafeUserToProfile(remoteUser, prev));
            setIsAuthenticated(true);
            if (remoteUser.preferredLanguage) {
              setLanguage(remoteUser.preferredLanguage);
            }
            if (remoteUser.themePreference) {
              setIsDarkMode(remoteUser.themePreference === 'dark');
            }
          } else {
            setIsAuthenticated(false);
          }
        } else {
          // If no token, check if we want demo state or guest state
          setIsAuthenticated(false);
        }
      } catch (err) {
        console.warn('[AppContext] Auth session init error:', err);
        setIsAuthenticated(false);
      } finally {
        setAuthLoading(false);
        refreshAiStatus();
        refreshUsage();
        refreshConversations();
      }
    };

    initAuth();
  }, []);

  const refreshAiStatus = async () => {
    const status = await AiClient.getStatus();
    setAiStatus(status);
  };

  const refreshUsage = async () => {
    const usage = await AiClient.getUsage(user.id || user.email, user.plan || 'free');
    setAiUsage({
      used: usage.used,
      limit: usage.limit,
      remaining: usage.remaining,
    });
  };

  const refreshConversations = async () => {
    const list = await AiClient.getConversations(user.id || user.email);
    setConversations(list);
  };

  // Auth Action: Sign Up
  const signup = async (params: RegisterParams) => {
    setAuthLoading(true);
    try {
      const res = await AuthClient.signup(params);
      setUser((prev) => mapSafeUserToProfile(res.user, prev));
      setIsAuthenticated(true);
      if (res.user.preferredLanguage) {
        setLanguage(res.user.preferredLanguage);
      }
      showToast(`Welcome to TaleemAI, ${res.user.name}!`, 'success');
      await refreshUsage();
      await refreshConversations();
    } finally {
      setAuthLoading(false);
    }
  };

  // Auth Action: Login
  const login = async (params: LoginParams) => {
    setAuthLoading(true);
    try {
      const res = await AuthClient.login(params);
      setUser((prev) => mapSafeUserToProfile(res.user, prev));
      setIsAuthenticated(true);
      if (res.user.preferredLanguage) {
        setLanguage(res.user.preferredLanguage);
      }
      if (res.user.themePreference) {
        setIsDarkMode(res.user.themePreference === 'dark');
      }
      showToast(`Welcome back, ${res.user.name}!`, 'success');
      await refreshUsage();
      await refreshConversations();
    } finally {
      setAuthLoading(false);
    }
  };

  // Auth Action: One-Click Demo Student
  const demoLogin = async () => {
    setAuthLoading(true);
    try {
      const res = await AuthClient.demoLogin();
      setUser((prev) => mapSafeUserToProfile(res.user, prev));
      setIsAuthenticated(true);
      showToast('Signed in with Demo Student Account (Zainab Ahmed)', 'success');
      await refreshUsage();
      await refreshConversations();
    } catch (err: any) {
      showToast(err.message || 'Demo login failed', 'warning');
    } finally {
      setAuthLoading(false);
    }
  };

  // Auth Action: Logout
  const logout = async () => {
    await AuthClient.logout();
    setIsAuthenticated(false);
    setUser(INITIAL_USER);
    showToast('You have been signed out.', 'info');
    navigate('/');
    await refreshUsage();
  };

  // Auth Action: Update Profile
  const updateProfile = async (params: UpdateProfileParams) => {
    const res = await AuthClient.updateProfile(params);
    setUser((prev) => mapSafeUserToProfile(res.user, prev));
    showToast(res.message || 'Profile saved successfully', 'success');
  };

  // Auth Action: Update Settings
  const updateSettings = async (params: UpdateSettingsParams) => {
    const res = await AuthClient.updateSettings(params);
    setUser((prev) => mapSafeUserToProfile(res.user, prev));
    if (params.themePreference) {
      setIsDarkMode(params.themePreference === 'dark');
    }
    if (params.preferredLanguage) {
      setLanguage(params.preferredLanguage);
    }
    showToast(res.message || 'Settings saved successfully', 'success');
  };

  // Auth Action: Forgot Password
  const forgotPassword = async (email: string) => {
    return await AuthClient.forgotPassword(email);
  };

  // Auth Action: Reset Password
  const resetPassword = async (token: string, newPass: string) => {
    return await AuthClient.resetPassword(token, newPass);
  };

  // Listen to popstate (back/forward browser buttons)
  useEffect(() => {
    const handlePopState = () => {
      setCurrentPath(window.location.pathname || '/');
    };
    window.addEventListener('popstate', handlePopState);
    return () => window.removeEventListener('popstate', handlePopState);
  }, []);

  const navigate = (path: string, options?: { initialQuestion?: string }) => {
    if (options?.initialQuestion) {
      setActiveTutorPrompt(options.initialQuestion);
    }
    window.history.pushState({}, '', path);
    setCurrentPath(path);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const toggleDarkMode = () => {
    const nextDark = !isDarkMode;
    setIsDarkMode(nextDark);
    if (isAuthenticated) {
      AuthClient.updateSettings({ themePreference: nextDark ? 'dark' : 'light' }).catch(() => {});
    }
  };

  const showToast = (message: string, type: 'success' | 'info' | 'warning' = 'info') => {
    const id = Date.now().toString();
    setToasts((prev) => [...prev, { id, message, type }]);
    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 3500);
  };

  const saveItem = (item: Omit<SavedItem, 'id' | 'date'>) => {
    const id = `item-${Date.now()}`;
    const date = 'Just now';
    setSavedItems((prev) => [{ id, date, ...item }, ...prev]);
    showToast(`Saved "${item.title}" to your study archive`, 'success');
  };

  const removeSavedItem = (id: string) => {
    setSavedItems((prev) => prev.filter((s) => s.id !== id));
    showToast('Removed from saved study items', 'info');
  };

  const isItemSaved = (titleOrContent: string) => {
    return savedItems.some(
      (s) =>
        s.title.toLowerCase().includes(titleOrContent.toLowerCase()) ||
        titleOrContent.toLowerCase().includes(s.title.toLowerCase())
    );
  };

  const toggleSaveQuestion = (question: string) => {
    const existing = savedItems.find(
      (s) => s.title.toLowerCase() === question.toLowerCase()
    );

    if (existing) {
      removeSavedItem(existing.id);
    } else {
      saveItem({
        title: question,
        content: `Study question: ${question}`,
        type: 'question',
      });
    }
  };

  const isSavedQuestion = (question: string) => {
    return isItemSaved(question);
  };

  const startNewChat = (): string => {
    const newId = `conv-${Date.now()}`;
    setActiveConversationId(newId);
    return newId;
  };

  const deleteConversation = async (id: string) => {
    await AiClient.deleteConversation(id, user.id || user.email);
    setConversations((prev) => prev.filter((c) => c.id !== id));
    if (activeConversationId === id) {
      startNewChat();
    }
    showToast('Conversation deleted', 'info');
  };

  return (
    <AppContext.Provider
      value={{
        currentPath,
        navigate,
        isDarkMode,
        toggleDarkMode,
        language,
        setLanguage,
        user,
        setUser,
        isAuthenticated,
        authLoading,
        login,
        signup,
        demoLogin,
        logout,
        updateProfile,
        updateSettings,
        forgotPassword,
        resetPassword,
        toasts,
        showToast,
        savedQuestions,
        toggleSaveQuestion,
        isSavedQuestion,
        savedItems,
        saveItem,
        removeSavedItem,
        isItemSaved,
        activeTutorPrompt,
        setActiveTutorPrompt,
        aiStatus,
        aiUsage,
        refreshUsage,
        conversations,
        activeConversationId,
        setActiveConversationId,
        startNewChat,
        deleteConversation,
        refreshConversations,
      }}
    >
      {children}
    </AppContext.Provider>
  );
};

export const useApp = () => {
  const context = useContext(AppContext);
  if (!context) {
    throw new Error('useApp must be used within an AppProvider');
  }
  return context;
};
