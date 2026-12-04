import { FastifyInstance } from 'fastify';
import { ClassifyRequestSchema } from '../types/schemas.js';
import { TicketClassifier } from '../services/ticket-classifier.js';
import { LLMError } from '../services/llm-provider.js';

export async function registerRoutes(
  app: FastifyInstance,
  classifier: TicketClassifier
) {
  app.get('/health', async () => {
    return { status: 'ok' };
  });

  app.post('/api/classify', async (request, reply) => {
    try {
      const validatedRequest = ClassifyRequestSchema.parse(request.body);
      const result = await classifier.classify(validatedRequest);
      return result;
    } catch (error) {
      if (error instanceof LLMError) {
        reply.status(500).send({ error: error.message });
        return;
      }
      
      reply.status(400).send({ 
        error: error instanceof Error ? error.message : 'Invalid request' 
      });
    }
  });
}
