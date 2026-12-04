import { describe, it, expect, beforeAll, afterAll } from 'vitest';
import Fastify, { FastifyInstance } from 'fastify';
import fastifyStatic from '@fastify/static';
import { fileURLToPath } from 'url';
import { dirname, join } from 'path';
import { MockLLMProvider } from '../../services/mock-llm-provider.js';
import { TicketClassifier } from '../../services/ticket-classifier.js';
import { registerRoutes } from '../../api/routes.js';
import { openApiSpec } from '../../api/openapi-spec.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

describe('API Contract Tests', () => {
  let app: FastifyInstance;

  beforeAll(async () => {
    app = Fastify({ logger: false });
    
    await app.register(fastifyStatic, {
      root: join(__dirname, '..', '..', '..', 'public'),
      prefix: '/'
    });

    const llmProvider = new MockLLMProvider();
    const classifier = new TicketClassifier(llmProvider);
    
    await registerRoutes(app, classifier);
    await app.ready();
  });

  afterAll(async () => {
    await app.close();
  });

  describe('POST /api/classify', () => {
    it('should conform to OpenAPI spec for valid request', async () => {
      const response = await app.inject({
        method: 'POST',
        url: '/api/classify',
        payload: { text: 'I cannot login to my account' }
      });

      expect(response.statusCode).toBe(200);
      
      const body = JSON.parse(response.body);
      
      expect(body).toHaveProperty('category');
      expect(body).toHaveProperty('priority');
      expect(body).toHaveProperty('confidence');
      expect(body).toHaveProperty('summary');
      
      expect(['billing', 'technical', 'account', 'feature-request', 'bug-report', 'other']).toContain(body.category);
      expect(['critical', 'high', 'medium', 'low']).toContain(body.priority);
      expect(body.confidence).toBeGreaterThanOrEqual(0);
      expect(body.confidence).toBeLessThanOrEqual(1);
      expect(typeof body.summary).toBe('string');
      expect(body.summary.length).toBeGreaterThan(0);
      expect(body.summary.length).toBeLessThanOrEqual(500);
    });

    it('should return 400 for missing text field', async () => {
      const response = await app.inject({
        method: 'POST',
        url: '/api/classify',
        payload: {}
      });

      expect(response.statusCode).toBe(400);
      const body = JSON.parse(response.body);
      expect(body).toHaveProperty('error');
    });

    it('should return 400 for empty text', async () => {
      const response = await app.inject({
        method: 'POST',
        url: '/api/classify',
        payload: { text: '' }
      });

      expect(response.statusCode).toBe(400);
      const body = JSON.parse(response.body);
      expect(body).toHaveProperty('error');
    });

    it('should return 400 for text exceeding max length', async () => {
      const response = await app.inject({
        method: 'POST',
        url: '/api/classify',
        payload: { text: 'a'.repeat(5001) }
      });

      expect(response.statusCode).toBe(400);
      const body = JSON.parse(response.body);
      expect(body).toHaveProperty('error');
    });

    it('should handle various ticket types correctly', async () => {
      const testCases = [
        { text: 'Billing issue with my invoice', expectedFields: ['category', 'priority', 'confidence', 'summary'] },
        { text: 'Technical problem with the app', expectedFields: ['category', 'priority', 'confidence', 'summary'] },
        { text: 'Account login problem', expectedFields: ['category', 'priority', 'confidence', 'summary'] }
      ];

      for (const testCase of testCases) {
        const response = await app.inject({
          method: 'POST',
          url: '/api/classify',
          payload: { text: testCase.text }
        });

        expect(response.statusCode).toBe(200);
        const body = JSON.parse(response.body);
        
        testCase.expectedFields.forEach(field => {
          expect(body).toHaveProperty(field);
        });
      }
    });

    it('should handle special characters in input', async () => {
      const response = await app.inject({
        method: 'POST',
        url: '/api/classify',
        payload: { text: 'Issue with <script>alert("test")</script> in user input' }
      });

      expect(response.statusCode).toBe(200);
      const body = JSON.parse(response.body);
      expect(body).toHaveProperty('category');
    });

    it('should handle unicode characters', async () => {
      const response = await app.inject({
        method: 'POST',
        url: '/api/classify',
        payload: { text: 'Mi cuenta tiene un problema con contraseña 🔒' }
      });

      expect(response.statusCode).toBe(200);
      const body = JSON.parse(response.body);
      expect(body).toHaveProperty('category');
    });
  });

  describe('GET /health', () => {
    it('should return health status', async () => {
      const response = await app.inject({
        method: 'GET',
        url: '/health'
      });

      expect(response.statusCode).toBe(200);
      const body = JSON.parse(response.body);
      expect(body).toEqual({ status: 'ok' });
    });
  });

  describe('OpenAPI Spec Validation', () => {
    it('should have valid OpenAPI 3.1.0 spec', () => {
      expect(openApiSpec.openapi).toBe('3.1.0');
      expect(openApiSpec.info).toBeDefined();
      expect(openApiSpec.paths).toBeDefined();
    });

    it('should document POST /api/classify endpoint', () => {
      expect(openApiSpec.paths?.['/api/classify']).toBeDefined();
      expect(openApiSpec.paths?.['/api/classify']?.post).toBeDefined();
      
      const post = openApiSpec.paths?.['/api/classify']?.post;
      expect(post?.requestBody).toBeDefined();
      expect(post?.responses?.['200']).toBeDefined();
      expect(post?.responses?.['400']).toBeDefined();
      expect(post?.responses?.['500']).toBeDefined();
    });

    it('should document GET /health endpoint', () => {
      expect(openApiSpec.paths?.['/health']).toBeDefined();
      expect(openApiSpec.paths?.['/health']?.get).toBeDefined();
    });
  });
});
