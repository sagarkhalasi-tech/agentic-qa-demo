import { ClassifyRequest, ClassifyResponse } from '../types/schemas.js';
import { LLMProvider } from './llm-provider.js';

export class TicketClassifier {
  constructor(private llmProvider: LLMProvider) {}

  async classify(request: ClassifyRequest): Promise<ClassifyResponse> {
    return this.llmProvider.classify(request.text);
  }
}
