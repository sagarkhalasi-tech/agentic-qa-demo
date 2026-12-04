import { TicketCategory, TicketPriority } from '../../types/schemas.js';

export interface GoldenTicket {
  id: string;
  text: string;
  expectedCategory: TicketCategory;
  expectedPriority: TicketPriority;
}

export const goldenDataset: GoldenTicket[] = [
  {
    id: 'billing-001',
    text: 'I was charged twice for my subscription this month. Can I get a refund?',
    expectedCategory: 'billing',
    expectedPriority: 'high'
  },
  {
    id: 'billing-002',
    text: 'My invoice shows an incorrect amount. The pricing on the website says $49 but I was charged $99.',
    expectedCategory: 'billing',
    expectedPriority: 'high'
  },
  {
    id: 'billing-003',
    text: 'When will my payment be processed? Just wanted to check the status.',
    expectedCategory: 'billing',
    expectedPriority: 'low'
  },
  {
    id: 'account-001',
    text: 'I cannot log into my account. It says my password is incorrect.',
    expectedCategory: 'account',
    expectedPriority: 'high'
  },
  {
    id: 'account-002',
    text: 'URGENT: I need to reset my password immediately for a client meeting.',
    expectedCategory: 'account',
    expectedPriority: 'critical'
  },
  {
    id: 'account-003',
    text: 'How do I change my email address on my account?',
    expectedCategory: 'account',
    expectedPriority: 'low'
  },
  {
    id: 'technical-001',
    text: 'The application crashes every time I try to export data. This is blocking my work.',
    expectedCategory: 'technical',
    expectedPriority: 'high'
  },
  {
    id: 'technical-002',
    text: 'CRITICAL: The entire system is down. None of our team can access anything.',
    expectedCategory: 'technical',
    expectedPriority: 'critical'
  },
  {
    id: 'technical-003',
    text: 'The page loads a bit slowly on my old computer. Not urgent.',
    expectedCategory: 'technical',
    expectedPriority: 'low'
  },
  {
    id: 'technical-004',
    text: 'Error message appears when clicking the submit button: "Network error". Cannot complete my task.',
    expectedCategory: 'technical',
    expectedPriority: 'high'
  },
  {
    id: 'feature-001',
    text: 'It would be great if you could add dark mode to the application.',
    expectedCategory: 'feature-request',
    expectedPriority: 'low'
  },
  {
    id: 'feature-002',
    text: 'Please add the ability to export reports in PDF format. This would really improve our workflow.',
    expectedCategory: 'feature-request',
    expectedPriority: 'medium'
  },
  {
    id: 'feature-003',
    text: 'Suggestion: add keyboard shortcuts for common actions.',
    expectedCategory: 'feature-request',
    expectedPriority: 'low'
  },
  {
    id: 'bug-001',
    text: 'Bug: The total calculation is showing incorrect results. 100 + 50 displays as 140.',
    expectedCategory: 'bug-report',
    expectedPriority: 'high'
  },
  {
    id: 'bug-002',
    text: 'Found a defect: User avatars are not displaying properly on the profile page.',
    expectedCategory: 'bug-report',
    expectedPriority: 'medium'
  },
  {
    id: 'bug-003',
    text: 'Minor glitch: Button text is slightly misaligned. Not affecting functionality.',
    expectedCategory: 'bug-report',
    expectedPriority: 'low'
  },
  {
    id: 'other-001',
    text: 'Hello, I just wanted to say thank you for the great service!',
    expectedCategory: 'other',
    expectedPriority: 'low'
  },
  {
    id: 'other-002',
    text: 'What are your office hours?',
    expectedCategory: 'other',
    expectedPriority: 'low'
  },
  {
    id: 'mixed-001',
    text: 'I have a billing question about my invoice and also cannot login to check it.',
    expectedCategory: 'billing',
    expectedPriority: 'high'
  },
  {
    id: 'mixed-002',
    text: 'Need help urgently with technical issue preventing access to billing section.',
    expectedCategory: 'technical',
    expectedPriority: 'critical'
  }
];
