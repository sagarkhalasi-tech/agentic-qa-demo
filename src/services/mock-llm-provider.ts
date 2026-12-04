import { ClassifyResponse, TicketCategory, TicketPriority } from '../types/schemas.js';
import { LLMProvider } from './llm-provider.js';

export class MockLLMProvider implements LLMProvider {
  constructor(private seed: number = 42, private simulateNondeterminism: boolean = false) {}

  async classify(ticketText: string): Promise<ClassifyResponse> {
    await new Promise(resolve => setTimeout(resolve, 50));

    const lowerText = ticketText.toLowerCase();
    
    const category = this.categorizeText(lowerText);
    const priority = this.prioritizeText(lowerText);
    const confidence = this.calculateConfidence(lowerText, category);
    const summary = this.summarizeText(ticketText);

    return {
      category,
      priority,
      confidence,
      summary
    };
  }

  private categorizeText(text: string): TicketCategory {
    const categories: Array<[TicketCategory, string[]]> = [
      ['account', ['login', 'password', 'sign in', 'authentication', 'reset']],
      ['billing', ['bill', 'payment', 'charge', 'invoice', 'refund', 'subscription', 'pricing']],
      ['bug-report', ['bug', 'defect', 'glitch']],
      ['feature-request', ['feature request', 'wish', 'suggest', 'add', 'improve', 'enhancement']],
      ['technical', ['error', 'crash', 'not working', 'fail', 'broken']]
    ];

    for (const [category, words] of categories) {
      if (words.some(word => text.includes(word))) {
        if (this.simulateNondeterminism && this.randomBool(0.1)) {
          return this.getRandomCategory();
        }
        return category;
      }
    }
    
    if (text.includes('account') || text.includes('access')) {
      return 'account';
    }

    return 'other';
  }

  private prioritizeText(text: string): TicketPriority {
    const criticalWords = ['urgent', 'critical', 'immediately', 'asap', 'emergency', 'down', 'outage', 'entire system', 'cannot access anything'];
    const highWords = ['important', 'soon', 'quickly', 'major', 'significant', 'charged twice', 'refund', 'incorrect', 'cannot', 'blocking', 'crashes', 'need to'];
    const lowWords = ['when possible', 'minor', 'small', 'cosmetic', 'eventually', 'how do i', 'what are', 'just wanted', 'thank you', 'would be great', 'suggestion'];

    if (criticalWords.some(word => text.includes(word))) {
      return 'critical';
    }
    if (highWords.some(word => text.includes(word))) {
      return 'high';
    }
    if (lowWords.some(word => text.includes(word))) {
      return 'low';
    }

    return 'medium';
  }

  private calculateConfidence(text: string, category: TicketCategory): number {
    const baseConfidence = category === 'other' ? 0.5 : 0.85;
    const lengthBonus = Math.min(text.length / 500, 0.1);
    
    let confidence = baseConfidence + lengthBonus;
    
    if (this.simulateNondeterminism) {
      confidence += (this.random() - 0.5) * 0.15;
    }
    
    return Math.max(0, Math.min(1, confidence));
  }

  private summarizeText(text: string): string {
    const maxLength = 100;
    const summary = text.length > maxLength 
      ? text.substring(0, maxLength).trim() + '...'
      : text.trim();
    
    return summary;
  }

  private random(): number {
    const x = Math.sin(this.seed++) * 10000;
    return x - Math.floor(x);
  }

  private randomBool(probability: number): boolean {
    return this.random() < probability;
  }

  private getRandomCategory(): TicketCategory {
    const categories: TicketCategory[] = [
      'billing', 'technical', 'account', 'feature-request', 'bug-report', 'other'
    ];
    return categories[Math.floor(this.random() * categories.length)];
  }
}
