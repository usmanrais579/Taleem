export interface SafeUser {
  id: string;
  email: string;
  name: string;
  avatar: string;
  plan: 'guest' | 'free' | 'premium';
  preferredLanguage: 'en' | 'roman_urdu' | 'ur';
  curriculum: string;
  classLevel: string;
  examGoal: string;
  themePreference: 'light' | 'dark';
  streakAlerts: boolean;
  speechRate: string;
  streakDays: number;
  questionsAsked: number;
  quizzesCompleted: number;
  avgScore: number;
  created_at: string;
  updated_at: string;
}

export interface AuthResult {
  token: string;
  user: SafeUser;
}

export interface RegisterParams {
  name: string;
  email: string;
  password: string;
  curriculum?: string;
  classLevel?: string;
  examGoal?: string;
  preferredLanguage?: 'en' | 'roman_urdu' | 'ur';
}

export interface LoginParams {
  email: string;
  password: string;
}

export interface UpdateProfileParams {
  name?: string;
  avatar?: string;
  preferredLanguage?: 'en' | 'roman_urdu' | 'ur';
  curriculum?: string;
  classLevel?: string;
  examGoal?: string;
}

export interface UpdateSettingsParams {
  preferredLanguage?: 'en' | 'roman_urdu' | 'ur';
  themePreference?: 'light' | 'dark';
  streakAlerts?: boolean;
  speechRate?: string;
}

const TOKEN_KEY = 'taleem_auth_token';

export class AuthClient {
  public static getToken(): string | null {
    if (typeof window === 'undefined') return null;
    return localStorage.getItem(TOKEN_KEY);
  }

  public static setToken(token: string): void {
    if (typeof window === 'undefined') return;
    localStorage.setItem(TOKEN_KEY, token);
  }

  public static removeToken(): void {
    if (typeof window === 'undefined') return;
    localStorage.removeItem(TOKEN_KEY);
  }

  public static getAuthHeaders(): Record<string, string> {
    const token = this.getToken();
    return token ? { Authorization: `Bearer ${token}` } : {};
  }

  public static async signup(params: RegisterParams): Promise<AuthResult> {
    const res = await fetch('/api/auth/signup', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(params),
    });

    const data = await res.json();
    if (!res.ok) {
      throw new Error(data.error || 'Failed to create student account');
    }

    if (data.token) {
      this.setToken(data.token);
    }
    return data;
  }

  public static async login(params: LoginParams): Promise<AuthResult> {
    const res = await fetch('/api/auth/login', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(params),
    });

    const data = await res.json();
    if (!res.ok) {
      throw new Error(data.error || 'Invalid credentials');
    }

    if (data.token) {
      this.setToken(data.token);
    }
    return data;
  }

  public static async demoLogin(): Promise<AuthResult> {
    const res = await fetch('/api/auth/demo-login', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
    });

    const data = await res.json();
    if (!res.ok) {
      throw new Error(data.error || 'Demo sign-in failed');
    }

    if (data.token) {
      this.setToken(data.token);
    }
    return data;
  }

  public static async getMe(): Promise<SafeUser | null> {
    const token = this.getToken();
    if (!token) return null;

    try {
      const res = await fetch('/api/auth/me', {
        headers: this.getAuthHeaders(),
      });

      if (!res.ok) {
        if (res.status === 401) {
          this.removeToken();
        }
        return null;
      }

      const data = await res.json();
      return data.user || null;
    } catch {
      return null;
    }
  }

  public static async logout(): Promise<void> {
    try {
      await fetch('/api/auth/logout', {
        method: 'POST',
        headers: this.getAuthHeaders(),
      });
    } catch {
      // ignore
    } finally {
      this.removeToken();
    }
  }

  public static async forgotPassword(
    email: string
  ): Promise<{ success: boolean; resetToken: string; message: string }> {
    const res = await fetch('/api/auth/forgot-password', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email }),
    });

    const data = await res.json();
    if (!res.ok) {
      throw new Error(data.error || 'Failed to request password reset');
    }
    return data;
  }

  public static async resetPassword(
    token: string,
    newPassword: string
  ): Promise<{ success: boolean }> {
    const res = await fetch('/api/auth/reset-password', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ token, newPassword }),
    });

    const data = await res.json();
    if (!res.ok) {
      throw new Error(data.error || 'Failed to reset password');
    }
    return data;
  }

  public static async updateProfile(
    params: UpdateProfileParams
  ): Promise<{ user: SafeUser; message: string }> {
    const res = await fetch('/api/user/profile', {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json',
        ...this.getAuthHeaders(),
      },
      body: JSON.stringify(params),
    });

    const data = await res.json();
    if (!res.ok) {
      throw new Error(data.error || 'Failed to update student profile');
    }
    return data;
  }

  public static async updateSettings(
    params: UpdateSettingsParams
  ): Promise<{ user: SafeUser; message: string }> {
    const res = await fetch('/api/user/settings', {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json',
        ...this.getAuthHeaders(),
      },
      body: JSON.stringify(params),
    });

    const data = await res.json();
    if (!res.ok) {
      throw new Error(data.error || 'Failed to update student settings');
    }
    return data;
  }
}
