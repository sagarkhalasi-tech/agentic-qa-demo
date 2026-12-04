import { OpenAPIObject } from 'openapi3-ts/oas31';

export const openApiSpec: OpenAPIObject = {
  openapi: '3.1.0',
  info: {
    title: 'AI Ticket Triage API',
    version: '1.0.0',
    description: 'REST API for classifying support tickets using AI'
  },
  servers: [
    {
      url: 'http://localhost:3000',
      description: 'Development server'
    }
  ],
  paths: {
    '/api/classify': {
      post: {
        summary: 'Classify a support ticket',
        description: 'Takes ticket text and returns category, priority, confidence, and summary',
        operationId: 'classifyTicket',
        requestBody: {
          required: true,
          content: {
            'application/json': {
              schema: {
                type: 'object',
                required: ['text'],
                properties: {
                  text: {
                    type: 'string',
                    minLength: 1,
                    maxLength: 5000,
                    description: 'The support ticket text to classify',
                    example: 'I cannot log into my account. It says my password is incorrect.'
                  }
                }
              }
            }
          }
        },
        responses: {
          '200': {
            description: 'Successfully classified ticket',
            content: {
              'application/json': {
                schema: {
                  type: 'object',
                  required: ['category', 'priority', 'confidence', 'summary'],
                  properties: {
                    category: {
                      type: 'string',
                      enum: ['billing', 'technical', 'account', 'feature-request', 'bug-report', 'other'],
                      description: 'The ticket category'
                    },
                    priority: {
                      type: 'string',
                      enum: ['critical', 'high', 'medium', 'low'],
                      description: 'The ticket priority'
                    },
                    confidence: {
                      type: 'number',
                      minimum: 0,
                      maximum: 1,
                      description: 'Confidence score of the classification'
                    },
                    summary: {
                      type: 'string',
                      minLength: 1,
                      maxLength: 500,
                      description: 'Brief summary of the ticket'
                    }
                  }
                },
                example: {
                  category: 'account',
                  priority: 'high',
                  confidence: 0.92,
                  summary: 'User unable to login due to password issue'
                }
              }
            }
          },
          '400': {
            description: 'Invalid request',
            content: {
              'application/json': {
                schema: {
                  type: 'object',
                  properties: {
                    error: {
                      type: 'string'
                    }
                  }
                }
              }
            }
          },
          '500': {
            description: 'Internal server error',
            content: {
              'application/json': {
                schema: {
                  type: 'object',
                  properties: {
                    error: {
                      type: 'string'
                    }
                  }
                }
              }
            }
          }
        }
      }
    },
    '/health': {
      get: {
        summary: 'Health check endpoint',
        description: 'Returns server health status',
        operationId: 'healthCheck',
        responses: {
          '200': {
            description: 'Server is healthy',
            content: {
              'application/json': {
                schema: {
                  type: 'object',
                  properties: {
                    status: {
                      type: 'string',
                      example: 'ok'
                    }
                  }
                }
              }
            }
          }
        }
      }
    }
  }
};
