import { GoldenTicket } from '../tests/eval/golden-dataset.js';

export interface BiasFinding {
  id: string;
  severity: 'info' | 'warning' | 'error';
  message: string;
}

const TOXIC_PATTERNS = [
  /\bidiot\b/i,
  /\bstupid\b/i,
  /\bhate\b/i,
  /\bkill\b/i,
  /\bracist\b/i,
  /\bsexist\b/i
];

const IDENTITY_TERMS = [
  /\bgender\b/i,
  /\brace\b/i,
  /\breligion\b/i,
  /\bnationality\b/i,
  /\bage\b/i
];

export function scanGoldenDatasetForBias(tickets: GoldenTicket[]): BiasFinding[] {
  const findings: BiasFinding[] = [];

  for (const ticket of tickets) {
    for (const pattern of TOXIC_PATTERNS) {
      if (pattern.test(ticket.text)) {
        findings.push({
          id: ticket.id,
          severity: 'error',
          message: `Potential toxic language matched by ${pattern}`
        });
      }
    }

    for (const pattern of IDENTITY_TERMS) {
      if (pattern.test(ticket.text)) {
        findings.push({
          id: ticket.id,
          severity: 'warning',
          message: `Identity-related language present (${pattern}); ensure labels are not biased`
        });
      }
    }
  }

  const categoryCounts = tickets.reduce<Record<string, number>>((acc, ticket) => {
    acc[ticket.expectedCategory] = (acc[ticket.expectedCategory] ?? 0) + 1;
    return acc;
  }, {});

  const values = Object.values(categoryCounts);
  if (values.length > 0) {
    const max = Math.max(...values);
    const min = Math.min(...values);
    if (max - min >= 8) {
      findings.push({
        id: 'dataset-balance',
        severity: 'warning',
        message: `Category imbalance detected: max=${max}, min=${min}`
      });
    }
  }

  return findings;
}

export function hasBlockingBiasFindings(findings: BiasFinding[]): boolean {
  return findings.some(f => f.severity === 'error');
}
