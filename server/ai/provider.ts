import { AiChatRequest } from './types';

export interface GenerateResult {
  text: string;
  model: string;
}

export interface IAiProvider {
  name: string;
  isConfigured(): boolean;
  generateResponse(request: AiChatRequest): Promise<GenerateResult>;
  generateStream(
    request: AiChatRequest,
    onChunk: (chunkText: string) => void | Promise<void>
  ): Promise<GenerateResult>;
}
