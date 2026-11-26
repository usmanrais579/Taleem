export interface StoredMessage {
  id: string;
  role: 'user' | 'assistant' | 'system';
  content: string;
  timestamp: string;
  image?: string;
}

export interface StoredConversation {
  id: string;
  userId: string;
  title: string;
  subject?: string;
  createdAt: string;
  updatedAt: string;
  messages: StoredMessage[];
}

export interface UsageRecord {
  count: number;
  lastResetDate: string;
}

class MemoryStore {
  private conversations: Map<string, StoredConversation> = new Map();
  private dailyUsage: Map<string, UsageRecord> = new Map();
  private rateLimitWindow: Map<string, number[]> = new Map();

  constructor() {
    this.seedInitialConversations();
  }

  private getTodayDateKey(): string {
    return new Date().toISOString().split('T')[0];
  }

  private seedInitialConversations() {
    const demoId = 'demo-conv-photosynthesis';
    this.conversations.set(demoId, {
      id: demoId,
      userId: 'default-student',
      title: 'Photosynthesis & Leaf Anatomy',
      subject: 'Biology',
      createdAt: new Date(Date.now() - 3600000 * 2).toISOString(),
      updatedAt: new Date(Date.now() - 3600000 * 2).toISOString(),
      messages: [
        {
          id: 'seed-1',
          role: 'user',
          content: 'Explain photosynthesis in simple words.',
          timestamp: '2 hours ago',
        },
        {
          id: 'seed-2',
          role: 'assistant',
          content:
            '**Photosynthesis** is the process through which green plants use sunlight to manufacture glucose food from water and carbon dioxide, releasing oxygen gas into the atmosphere as a vital byproduct.\n\n**Key Reaction:**\n6CO₂ + 6H₂O + Sunlight → C₆H₁₂O₆ + 6O₂',
          timestamp: '2 hours ago',
        },
      ],
    });
  }

  // Conversation methods
  public getConversations(userId: string): StoredConversation[] {
    const list = Array.from(this.conversations.values()).filter(
      (c) => c.userId === userId || c.userId === 'default-student'
    );
    return list.sort(
      (a, b) => new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime()
    );
  }

  public getConversation(id: string): StoredConversation | undefined {
    return this.conversations.get(id);
  }

  public saveConversation(conv: StoredConversation): void {
    conv.updatedAt = new Date().toISOString();
    this.conversations.set(conv.id, conv);
  }

  public deleteConversation(id: string, userId: string): boolean {
    const conv = this.conversations.get(id);
    if (conv && (conv.userId === userId || conv.userId === 'default-student')) {
      return this.conversations.delete(id);
    }
    return false;
  }

  // Usage tracking methods
  public getUsage(identifier: string, tier: 'guest' | 'free' | 'premium' = 'free'): {
    used: number;
    limit: number;
    remaining: number;
  } {
    const today = this.getTodayDateKey();
    const key = `${identifier}_${today}`;
    const record = this.dailyUsage.get(key) || { count: 0, lastResetDate: today };

    const freeLimit = parseInt(process.env.FREE_DAILY_AI_LIMIT || '10', 10);
    const premiumLimit = parseInt(process.env.PREMIUM_DAILY_AI_LIMIT || '100', 10);
    const guestLimit = 3;

    let limit = freeLimit;
    if (tier === 'guest') limit = guestLimit;
    if (tier === 'premium') limit = premiumLimit;

    return {
      used: record.count,
      limit,
      remaining: Math.max(0, limit - record.count),
    };
  }

  public incrementUsage(identifier: string): number {
    const today = this.getTodayDateKey();
    const key = `${identifier}_${today}`;
    const record = this.dailyUsage.get(key) || { count: 0, lastResetDate: today };
    record.count += 1;
    this.dailyUsage.set(key, record);
    return record.count;
  }

  // Rate limiting (max 15 requests per 60 seconds per IP/user)
  public checkRateLimit(identifier: string, maxRequests = 15, windowSeconds = 60): boolean {
    const now = Date.now();
    const windowStart = now - windowSeconds * 1000;
    const timestamps = (this.rateLimitWindow.get(identifier) || []).filter(
      (ts) => ts > windowStart
    );

    if (timestamps.length >= maxRequests) {
      return false; // Rate limited
    }

    timestamps.push(now);
    this.rateLimitWindow.set(identifier, timestamps);
    return true; // Allowed
  }
}

export const memoryStore = new MemoryStore();
