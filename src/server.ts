import Fastify from 'fastify';
import fastifyStatic from '@fastify/static';
import { fileURLToPath } from 'url';
import { dirname, join } from 'path';
import { createLLMProvider } from './services/llm-factory.js';
import { TicketClassifier } from './services/ticket-classifier.js';
import { registerRoutes } from './api/routes.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

const app = Fastify({
  logger: {
    level: process.env.LOG_LEVEL || 'info'
  }
});

await app.register(fastifyStatic, {
  root: join(__dirname, '..', 'public'),
  prefix: '/'
});

const llmProvider = createLLMProvider();
const classifier = new TicketClassifier(llmProvider);

await registerRoutes(app, classifier);

const port = parseInt(process.env.PORT || '3000', 10);
const host = process.env.HOST || '0.0.0.0';

try {
  await app.listen({ port, host });
  console.log(`Server listening on http://${host}:${port}`);
} catch (err) {
  app.log.error(err);
  process.exit(1);
}

export { app };
