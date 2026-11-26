import { IAiProvider } from './provider';
import { GeminiProvider } from './geminiProvider';
import { AiChatRequest, AiChatResponse, AiServiceStatus } from './types';

export class AiService {
  private provider: IAiProvider;

  constructor() {
    this.provider = new GeminiProvider();
  }

  public getStatus(): AiServiceStatus {
    const isConfigured = this.provider.isConfigured();
    return {
      configured: isConfigured,
      provider: this.provider.name,
      model: process.env.AI_MODEL || 'gemini-3.8-flash',
      visionSupported: true,
      streamingSupported: true,
    };
  }

  public validateRequest(request: AiChatRequest): { valid: boolean; error?: string } {
    if (!request.message && !request.image?.data) {
      return { valid: false, error: 'A question or image is required.' };
    }

    if (request.message && typeof request.message !== 'string') {
      return { valid: false, error: 'Message must be a string.' };
    }

    if (request.message && request.message.trim().length > 4000) {
      return { valid: false, error: 'Message is too long. Please keep questions under 4000 characters.' };
    }

    if (request.image?.data) {
      const allowedMimes = ['image/jpeg', 'image/png', 'image/webp', 'image/gif'];
      const mime = request.image.mimeType || 'image/jpeg';
      if (!allowedMimes.includes(mime)) {
        return { valid: false, error: 'Unsupported image format. Please upload JPG, PNG, or WEBP.' };
      }

      // Check approx base64 size (10MB limit)
      const approxSizeBytes = (request.image.data.length * 3) / 4;
      if (approxSizeBytes > 10 * 1024 * 1024) {
        return { valid: false, error: 'Image exceeds maximum allowed size of 10MB.' };
      }
    }

    return { valid: true };
  }

  public async generate(request: AiChatRequest): Promise<AiChatResponse> {
    const validation = this.validateRequest(request);
    if (!validation.valid) {
      throw new Error(validation.error);
    }

    if (!this.provider.isConfigured()) {
      throw new Error('AI_NOT_CONFIGURED');
    }

    try {
      const result = await Promise.race([
        this.provider.generateResponse(request),
        new Promise<never>((_, reject) =>
          setTimeout(() => reject(new Error('AI_TIMEOUT')), 50000)
        ),
      ]);

      const conversationId = request.conversationId || `conv-${Date.now()}`;
      const messageId = `msg-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;

      return {
        conversationId,
        messageId,
        content: result.text,
        language: request.language || 'English',
        subject: request.subject,
        model: result.model,
      };
    } catch (err: any) {
      console.error('[TaleemAI Server] AI Generation Error:', err.message || err);
      if (err.message === 'AI_NOT_CONFIGURED') {
        throw new Error('AI_NOT_CONFIGURED');
      }
      throw new Error('AI_PROVIDER_ERROR');
    }
  }

  public async stream(
    request: AiChatRequest,
    onChunk: (text: string) => void | Promise<void>
  ): Promise<AiChatResponse> {
    const validation = this.validateRequest(request);
    if (!validation.valid) {
      throw new Error(validation.error);
    }

    if (!this.provider.isConfigured()) {
      throw new Error('AI_NOT_CONFIGURED');
    }

    try {
      const result = await Promise.race([
        this.provider.generateStream(request, onChunk),
        new Promise<never>((_, reject) =>
          setTimeout(() => reject(new Error('AI_TIMEOUT')), 60000)
        ),
      ]);

      const conversationId = request.conversationId || `conv-${Date.now()}`;
      const messageId = `msg-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;

      return {
        conversationId,
        messageId,
        content: result.text,
        language: request.language || 'English',
        subject: request.subject,
        model: result.model,
      };
    } catch (err: any) {
      console.error('[TaleemAI Server] AI Streaming Error:', err.message || err);
      if (err.message === 'AI_NOT_CONFIGURED') {
        throw new Error('AI_NOT_CONFIGURED');
      }
      throw new Error('AI_PROVIDER_ERROR');
    }
  }
}

export const aiService = new AiService();
