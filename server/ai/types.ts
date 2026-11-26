export type SupportedLanguage = 'English' | 'Urdu' | 'Roman Urdu' | 'Auto Detect';

export interface ChatMessagePayload {
  role: 'user' | 'assistant' | 'system';
  content: string;
  image?: {
    mimeType: string;
    data: string; // base64
  };
}

export interface AiChatRequest {
  conversationId?: string;
  userId?: string;
  userTier?: 'guest' | 'free' | 'premium';
  message: string;
  language?: SupportedLanguage;
  subject?: string;
  classLevel?: string;
  previousMessages?: ChatMessagePayload[];
  image?: {
    mimeType: string;
    data: string; // base64
  };
  action?: 'standard' | 'explain_simpler' | 'give_example' | 'summarize' | 'important_points' | 'create_quiz' | 'ask_followup';
}

export interface AiChatResponse {
  conversationId: string;
  messageId: string;
  content: string;
  language: string;
  subject?: string;
  model: string;
  usage?: {
    usedToday: number;
    dailyLimit: number;
    remaining: number;
  };
}

export interface AiServiceStatus {
  configured: boolean;
  provider: string;
  model: string;
  visionSupported: boolean;
  streamingSupported: boolean;
}
