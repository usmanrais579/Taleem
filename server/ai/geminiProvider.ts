import { GoogleGenAI } from '@google/genai';
import { IAiProvider, GenerateResult } from './provider';
import { AiChatRequest } from './types';
import { buildSystemInstruction } from './systemPrompt';

export class GeminiProvider implements IAiProvider {
  public name = 'Google Gemini';
  private client: GoogleGenAI | null = null;
  private modelName: string;

  constructor() {
    this.modelName = process.env.AI_MODEL || 'gemini-3.8-flash';
    const apiKey = process.env.GEMINI_API_KEY || process.env.AI_API_KEY;
    if (apiKey) {
      this.client = new GoogleGenAI({
        apiKey,
        httpOptions: {
          headers: {
            'User-Agent': 'aistudio-build',
          },
        },
      });
    }
  }

  public isConfigured(): boolean {
    const key = process.env.GEMINI_API_KEY || process.env.AI_API_KEY;
    return Boolean(key && key.trim().length > 0 && !key.includes('MY_GEMINI_API_KEY'));
  }

  private ensureClient(): GoogleGenAI {
    if (!this.client || !this.isConfigured()) {
      const apiKey = process.env.GEMINI_API_KEY || process.env.AI_API_KEY;
      if (!apiKey || apiKey.includes('MY_GEMINI_API_KEY')) {
        throw new Error('AI_NOT_CONFIGURED');
      }
      this.client = new GoogleGenAI({
        apiKey,
        httpOptions: {
          headers: {
            'User-Agent': 'aistudio-build',
          },
        },
      });
    }
    return this.client;
  }

  private preparePrompt(request: AiChatRequest): string {
    let finalPrompt = request.message;

    switch (request.action) {
      case 'explain_simpler':
        finalPrompt = `${request.message}\n\nPlease explain the above concept in much simpler, intuitive terms as if teaching a younger student or beginner. Use a friendly everyday analogy and very simple language.`;
        break;
      case 'give_example':
        finalPrompt = `${request.message}\n\nPlease provide 2-3 vivid, practical, real-world examples illustrating this topic in daily life or laboratory practice.`;
        break;
      case 'summarize':
        finalPrompt = `${request.message}\n\nPlease summarize this topic concisely in 3-4 high-yield revision bullet points with the core formula or takeaway.`;
        break;
      case 'important_points':
        finalPrompt = `${request.message}\n\nPlease extract the essential exam-yield points, key definitions, and common pitfalls for this topic.`;
        break;
      case 'create_quiz':
        finalPrompt = `${request.message}\n\nPlease generate 3 multiple-choice practice quiz questions (MCQs) on this topic with 4 options (A, B, C, D), indicating the correct answer and a brief explanation for each.`;
        break;
      case 'ask_followup':
        // Standard continuation
        break;
      default:
        break;
    }

    return finalPrompt;
  }

  private prepareContents(request: AiChatRequest) {
    const contents: any[] = [];

    // Include recent history for continuous conversation context (up to last 8 messages)
    if (request.previousMessages && request.previousMessages.length > 0) {
      const recent = request.previousMessages.slice(-8);
      for (const msg of recent) {
        const role = msg.role === 'assistant' ? 'model' : 'user';
        const parts: any[] = [];

        if (msg.image?.data) {
          parts.push({
            inlineData: {
              mimeType: msg.image.mimeType || 'image/jpeg',
              data: msg.image.data,
            },
          });
        }

        if (msg.content) {
          parts.push({ text: msg.content });
        }

        if (parts.length > 0) {
          contents.push({ role, parts });
        }
      }
    }

    // Current turn
    const currentParts: any[] = [];
    if (request.image?.data) {
      currentParts.push({
        inlineData: {
          mimeType: request.image.mimeType || 'image/jpeg',
          data: request.image.data,
        },
      });
    }

    const modifiedPrompt = this.preparePrompt(request);
    currentParts.push({ text: modifiedPrompt });

    contents.push({
      role: 'user',
      parts: currentParts,
    });

    return contents;
  }

  public async generateResponse(request: AiChatRequest): Promise<GenerateResult> {
    const ai = this.ensureClient();
    const systemInstruction = buildSystemInstruction(
      request.language,
      request.subject,
      request.classLevel
    );
    const contents = this.prepareContents(request);

    const response = await ai.models.generateContent({
      model: this.modelName,
      contents,
      config: {
        systemInstruction,
        temperature: 0.7,
      },
    });

    const text = response.text || '';
    return {
      text,
      model: this.modelName,
    };
  }

  public async generateStream(
    request: AiChatRequest,
    onChunk: (chunkText: string) => void | Promise<void>
  ): Promise<GenerateResult> {
    const ai = this.ensureClient();
    const systemInstruction = buildSystemInstruction(
      request.language,
      request.subject,
      request.classLevel
    );
    const contents = this.prepareContents(request);

    const streamResponse = await ai.models.generateContentStream({
      model: this.modelName,
      contents,
      config: {
        systemInstruction,
        temperature: 0.7,
      },
    });

    let fullText = '';
    for await (const chunk of streamResponse) {
      const chunkText = chunk.text || '';
      if (chunkText) {
        fullText += chunkText;
        await onChunk(chunkText);
      }
    }

    return {
      text: fullText,
      model: this.modelName,
    };
  }
}
