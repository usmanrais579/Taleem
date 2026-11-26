import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import crypto from 'crypto';
import { db, UserRecord, SafeUser } from '../db/database';

export interface AuthTokenPayload {
  userId: string;
  email: string;
  plan: 'guest' | 'free' | 'premium';
}

export interface RegisterDTO {
  name: string;
  email: string;
  password: string;
  curriculum?: string;
  classLevel?: string;
  examGoal?: string;
  preferredLanguage?: 'en' | 'roman_urdu' | 'ur';
}

export interface LoginDTO {
  email: string;
  password: string;
}

export interface UpdateProfileDTO {
  name?: string;
  avatar?: string;
  preferredLanguage?: 'en' | 'roman_urdu' | 'ur';
  curriculum?: string;
  classLevel?: string;
  examGoal?: string;
}

export interface UpdateSettingsDTO {
  preferredLanguage?: 'en' | 'roman_urdu' | 'ur';
  themePreference?: 'light' | 'dark';
  streakAlerts?: boolean;
  speechRate?: string;
}

export interface AuthResult {
  token: string;
  user: SafeUser;
}

class AuthService {
  private get jwtSecret(): string {
    return process.env.JWT_SECRET || 'taleem_ai_production_secret_key_2026';
  }

  // Generate secure JWT
  public generateToken(payload: AuthTokenPayload): string {
    return jwt.sign(payload, this.jwtSecret, { expiresIn: '14d' });
  }

  // Verify and decode JWT
  public verifyToken(token: string): AuthTokenPayload | null {
    try {
      const decoded = jwt.verify(token, this.jwtSecret) as AuthTokenPayload;
      return decoded;
    } catch {
      return null;
    }
  }

  // 1. User Registration
  public async register(dto: RegisterDTO): Promise<AuthResult> {
    const { name, email, password, curriculum, classLevel, examGoal, preferredLanguage } = dto;

    if (!name || name.trim().length < 2) {
      throw new Error('Please enter a valid student name (at least 2 characters).');
    }

    if (!email || !this.isValidEmail(email)) {
      throw new Error('Please provide a valid email address.');
    }

    if (!password || password.length < 6) {
      throw new Error('Password must be at least 6 characters long.');
    }

    const existing = db.findUserByEmail(email);
    if (existing) {
      throw new Error('An account with this email address already exists. Please sign in instead.');
    }

    // Secure password hashing with bcrypt
    const passwordHash = await bcrypt.hash(password, 10);

    const newUser: UserRecord = {
      id: `usr_${Date.now()}_${Math.random().toString(36).substring(2, 7)}`,
      email: email.trim().toLowerCase(),
      passwordHash,
      name: name.trim(),
      avatar: '',
      // Always enforce plan = 'free' for new users (client cannot modify)
      plan: 'free',
      preferredLanguage: preferredLanguage || 'en',
      curriculum: curriculum || 'FSc',
      classLevel: classLevel || 'Intermediate (FSc / FA / ICS)',
      examGoal: examGoal || 'Board Examinations',
      themePreference: 'dark',
      streakAlerts: true,
      speechRate: '1.0x',
      streakDays: 1,
      questionsAsked: 0,
      quizzesCompleted: 0,
      avgScore: 0,
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
    };

    const safeUser = db.createUser(newUser);
    const token = this.generateToken({
      userId: safeUser.id,
      email: safeUser.email,
      plan: safeUser.plan,
    });

    return { token, user: safeUser };
  }

  // 2. User Login
  public async login(dto: LoginDTO): Promise<AuthResult> {
    const { email, password } = dto;

    if (!email || !password) {
      throw new Error('Please provide both email and password.');
    }

    const user = db.findUserByEmail(email);
    if (!user) {
      throw new Error('Invalid email or password. Please check your credentials.');
    }

    const isMatch = await bcrypt.compare(password, user.passwordHash);
    if (!isMatch) {
      throw new Error('Invalid email or password. Please check your credentials.');
    }

    const safeUser = db.toSafeUser(user);
    const token = this.generateToken({
      userId: safeUser.id,
      email: safeUser.email,
      plan: safeUser.plan,
    });

    return { token, user: safeUser };
  }

  // 3. Demo Student Fast Login
  public async demoLogin(): Promise<AuthResult> {
    let demoUser = db.findUserByEmail('demo@taleem.ai');
    if (!demoUser) {
      // Create if missing
      const hash = await bcrypt.hash('password123', 10);
      const userRec: UserRecord = {
        id: 'usr_demo_zainab',
        email: 'demo@taleem.ai',
        passwordHash: hash,
        name: 'Zainab Ahmed',
        avatar: '',
        plan: 'free',
        preferredLanguage: 'en',
        curriculum: 'FSc',
        classLevel: 'Intermediate (FSc / FA / ICS)',
        examGoal: 'Federal Board Exam 2026 & MDCAT',
        themePreference: 'dark',
        streakAlerts: true,
        speechRate: '1.0x',
        streakDays: 12,
        questionsAsked: 142,
        quizzesCompleted: 24,
        avgScore: 86,
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString(),
      };
      db.createUser(userRec);
      demoUser = db.findUserByEmail('demo@taleem.ai')!;
    }

    const safeUser = db.toSafeUser(demoUser);
    const token = this.generateToken({
      userId: safeUser.id,
      email: safeUser.email,
      plan: safeUser.plan,
    });

    return { token, user: safeUser };
  }

  // 4. Request Password Reset (generates 1-hour secure token)
  public async requestPasswordReset(email: string): Promise<{ success: boolean; resetToken: string; message: string }> {
    if (!email || !this.isValidEmail(email)) {
      throw new Error('Please enter a valid registered email address.');
    }

    const user = db.findUserByEmail(email);
    if (!user) {
      // To prevent account enumeration in production, or provide clear dev feedback
      return {
        success: true,
        resetToken: '',
        message: 'If an account exists with this email, a password reset link has been dispatched.',
      };
    }

    // Generate random 32-byte hex token
    const token = crypto.randomBytes(24).toString('hex');
    const expiry = Date.now() + 3600 * 1000; // 1 hour

    db.updateUser(user.id, {
      resetToken: token,
      resetTokenExpiry: expiry,
    });

    return {
      success: true,
      resetToken: token,
      message: 'Password reset code generated. Use the code to set your new password.',
    };
  }

  // 5. Complete Password Reset
  public async resetPassword(token: string, newPassword: string): Promise<{ success: boolean }> {
    if (!token) {
      throw new Error('Password reset token is required.');
    }

    if (!newPassword || newPassword.length < 6) {
      throw new Error('New password must be at least 6 characters long.');
    }

    const user = db.findUserByResetToken(token);
    if (!user) {
      throw new Error('Invalid or expired password reset link. Please request a new one.');
    }

    const passwordHash = await bcrypt.hash(newPassword, 10);
    db.updateUser(user.id, {
      passwordHash,
      resetToken: null,
      resetTokenExpiry: null,
    });

    return { success: true };
  }

  // 6. Update Profile
  public async updateProfile(userId: string, data: UpdateProfileDTO): Promise<SafeUser> {
    const existing = db.findUserById(userId);
    if (!existing) {
      throw new Error('Student account not found.');
    }

    // Strict validation
    const updates: Partial<UserRecord> = {};

    if (data.name !== undefined) {
      if (data.name.trim().length < 2) {
        throw new Error('Student name must be at least 2 characters.');
      }
      updates.name = data.name.trim();
    }

    if (data.avatar !== undefined) {
      updates.avatar = data.avatar;
    }

    if (data.preferredLanguage !== undefined) {
      updates.preferredLanguage = data.preferredLanguage;
    }

    if (data.curriculum !== undefined) {
      updates.curriculum = data.curriculum;
    }

    if (data.classLevel !== undefined) {
      updates.classLevel = data.classLevel;
    }

    if (data.examGoal !== undefined) {
      updates.examGoal = data.examGoal.trim();
    }

    // Notice: plan is NOT allowed to be updated here, preventing frontend tampering!

    const updated = db.updateUser(userId, updates);
    if (!updated) {
      throw new Error('Failed to update student profile.');
    }

    return updated;
  }

  // 7. Update Settings
  public async updateSettings(userId: string, data: UpdateSettingsDTO): Promise<SafeUser> {
    const existing = db.findUserById(userId);
    if (!existing) {
      throw new Error('Student account not found.');
    }

    const updates: Partial<UserRecord> = {};

    if (data.preferredLanguage !== undefined) {
      updates.preferredLanguage = data.preferredLanguage;
    }

    if (data.themePreference !== undefined) {
      updates.themePreference = data.themePreference;
    }

    if (data.streakAlerts !== undefined) {
      updates.streakAlerts = Boolean(data.streakAlerts);
    }

    if (data.speechRate !== undefined) {
      updates.speechRate = data.speechRate;
    }

    const updated = db.updateUser(userId, updates);
    if (!updated) {
      throw new Error('Failed to update student settings.');
    }

    return updated;
  }

  public getSafeUser(userId: string): SafeUser | null {
    const user = db.findUserById(userId);
    return user ? db.toSafeUser(user) : null;
  }

  private isValidEmail(email: string): boolean {
    return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
  }
}

export const authService = new AuthService();
