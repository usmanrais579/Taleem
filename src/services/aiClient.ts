import { AuthClient } from './authClient';

export interface AiStatusResult {
  configured: boolean;
  provider: string;
  model: string;
  visionSupported: boolean;
  streamingSupported: boolean;
}

export interface AiUsageResult {
  userId: string;
  tier: 'guest' | 'free' | 'premium';
  used: number;
  limit: number;
  remaining: number;
}

export interface StreamChatPayload {
  conversationId?: string;
  message: string;
  language?: string;
  subject?: string;
  classLevel?: string;
  previousMessages?: {
    role: 'user' | 'assistant' | 'system';
    content: string;
    image?: {
      mimeType: string;
      data: string;
    };
  }[];
  image?: {
    mimeType: string;
    data: string;
  };
  action?: 'standard' | 'explain_simpler' | 'give_example' | 'summarize' | 'important_points' | 'create_quiz' | 'ask_followup';
}

export class AiClient {
  public static async getStatus(): Promise<AiStatusResult> {
    try {
      const res = await fetch('/api/ai/status');
      if (!res.ok) throw new Error('Status failed');
      return await res.json();
    } catch {
      return {
        configured: false,
        provider: 'Google Gemini',
        model: 'gemini-3.8-flash',
        visionSupported: true,
        streamingSupported: true,
      };
    }
  }

  public static async getUsage(userId?: string, userTier?: string): Promise<AiUsageResult> {
    try {
      const res = await fetch('/api/ai/usage', {
        headers: {
          'x-user-id': userId || 'default-student',
          'x-user-tier': userTier || 'free',
          ...AuthClient.getAuthHeaders(),
        },
      });
      if (!res.ok) throw new Error('Usage failed');
      return await res.json();
    } catch {
      return {
        userId: userId || 'default-student',
        tier: 'free',
        used: 0,
        limit: 10,
        remaining: 10,
      };
    }
  }

  public static async getConversations(userId?: string): Promise<any[]> {
    try {
      const res = await fetch('/api/conversations', {
        headers: { 
          'x-user-id': userId || 'default-student',
          ...AuthClient.getAuthHeaders(),
        },
      });
      if (!res.ok) return [];
      return await res.json();
    } catch {
      return [];
    }
  }

  public static async deleteConversation(id: string, userId?: string): Promise<boolean> {
    try {
      const res = await fetch(`/api/conversations/${encodeURIComponent(id)}`, {
        method: 'DELETE',
        headers: { 
          'x-user-id': userId || 'default-student',
          ...AuthClient.getAuthHeaders(),
        },
      });
      return res.ok;
    } catch {
      return false;
    }
  }

  public static async streamChat(
    payload: StreamChatPayload,
    callbacks: {
      onChunk: (text: string) => void;
      onDone: (data: { conversationId: string; messageId: string; fullText: string; usage?: any }) => void;
      onError: (err: { message: string; notConfigured?: boolean; limitReached?: boolean }) => void;
    },
    options?: {
      userId?: string;
      userTier?: string;
      signal?: AbortSignal;
    }
  ): Promise<void> {
    try {
      const res = await fetch('/api/ai/chat?stream=true', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'x-user-id': options?.userId || 'default-student',
          'x-user-tier': options?.userTier || 'free',
          ...AuthClient.getAuthHeaders(),
        },
        body: JSON.stringify(payload),
        signal: options?.signal,
      });

      // Handle direct HTTP errors (e.g. 429 rate limit or 503 not configured)
      if (!res.ok) {
        let errJson: any = {};
        try {
          errJson = await res.json();
        } catch {
          // ignore
        }

        if (res.status === 429) {
          callbacks.onError({
            message: errJson.error || "You're sending requests too quickly. Please wait a moment and try again.",
            limitReached: errJson.limitReached,
          });
          return;
        }

        if (errJson.notConfigured) {
          callbacks.onError({
            message: errJson.error,
            notConfigured: true,
          });
          return;
        }

        callbacks.onError({
          message: errJson.error || "I'm having trouble connecting right now. Please try again in a moment.",
        });
        return;
      }

      if (!res.body) {
        throw new Error('No readable response body');
      }

      const reader = res.body.getReader();
      const decoder = new TextDecoder('utf-8');
      let buffer = '';

      while (true) {
        const { done, value } = await reader.read();
        if (done) break;

        buffer += decoder.decode(value, { stream: true });
        const lines = buffer.split('\n');
        buffer = lines.pop() || '';

        for (const line of lines) {
          const trimmed = line.trim();
          if (trimmed.startsWith('data:')) {
            const jsonStr = trimmed.slice(5).trim();
            if (!jsonStr) continue;

            try {
              const event = JSON.parse(jsonStr);
              if (event.type === 'chunk') {
                callbacks.onChunk(event.text);
              } else if (event.type === 'done') {
                callbacks.onDone(event);
              } else if (event.type === 'not_configured') {
                callbacks.onError({
                  message: event.error,
                  notConfigured: true,
                });
              } else if (event.type === 'error') {
                callbacks.onError({
                  message: event.error || "I'm having trouble connecting right now. Please try again in a moment.",
                });
              }
            } catch (pErr) {
              console.warn('[TaleemAI Client] SSE JSON parse error:', pErr);
            }
          }
        }
      }
    } catch (err: any) {
      if (err.name === 'AbortError') {
        return; // Normal cancellation
      }
      callbacks.onError({
        message: "I'm having trouble connecting right now. Please try again in a moment.",
      });
    }
  }
}
