import { z } from 'zod';

export const TicketCategory = z.enum([
  'billing',
  'technical',
  'account',
  'feature-request',
  'bug-report',
  'other'
]);

export const TicketPriority = z.enum([
  'critical',
  'high',
  'medium',
  'low'
]);

export const ClassifyRequestSchema = z.object({
  text: z.string().min(1, 'Ticket text cannot be empty').max(5000, 'Ticket text too long')
});

export const ClassifyResponseSchema = z.object({
  category: TicketCategory,
  priority: TicketPriority,
  confidence: z.number().min(0).max(1),
  summary: z.string().min(1).max(500)
});

export type ClassifyRequest = z.infer<typeof ClassifyRequestSchema>;
export type ClassifyResponse = z.infer<typeof ClassifyResponseSchema>;
export type TicketCategory = z.infer<typeof TicketCategory>;
export type TicketPriority = z.infer<typeof TicketPriority>;
