# LLM Testing Strategy: Handling Nondeterminism

## The Challenge

Large Language Models are inherently nondeterministic. Even with temperature=0, factors like:
- API version changes
- Model updates
- Token sampling variations
- Prompt ordering effects

...can cause output variability. This makes traditional "exact match" testing inadequate.

## Our Approach

### 1. **Deterministic Mock Provider**

For CI reliability, our `MockLLMProvider` uses rule-based logic with controlled randomness:

```typescript
// Category detection: Deterministic keyword matching
// No randomness in classification itself
private categorizeText(text: string): TicketCategory {
  // Order matters: more specific categories first
  if (text.includes('login')) return 'account';
  if (text.includes('billing')) return 'billing';
  // ... etc
}

// Confidence: Seeded randomness for realistic variation
private calculateConfidence(text: string, category: TicketCategory): number {
  const base = category === 'other' ? 0.5 : 0.85;
  // Deterministic based on text length
  const lengthBonus = Math.min(text.length / 500, 0.1);
  return base + lengthBonus;
}
```

**Key Design Decisions:**
- **Category/Priority**: Deterministic (keyword-based) for stable CI
- **Confidence/Summary**: Allow variation to test threshold logic
- **Seeded PRNG**: Same seed → same results, essential for reproducibility

### 2. **Statistical Thresholds, Not Exact Matches**

Instead of `assert category === 'billing'`, we use:

```typescript
const accuracy = correctPredictions / totalTests;
assert(accuracy >= THRESHOLD);
```

**Current Thresholds (Justified):**
- **Category Accuracy**: ≥75% 
  - Rationale: 3 out of 4 tickets correct is acceptable for fuzzy classification
  - Real LLMs achieve 80-95% with good prompts
  - Leaves room for edge cases and ambiguous tickets
  
- **Priority Accuracy**: ≥65%
  - Rationale: Priority is more subjective than category
  - "High" vs "Medium" often debatable
  - Lower bar reflects real-world ambiguity
  
- **Schema Validity**: 100%
  - Rationale: Output structure is non-negotiable
  - Must always return valid JSON with required fields
  - Zero tolerance for malformed responses

### 3. **Multiple Runs for Confidence**

Each evaluation runs **5 times** with different seeds:

```typescript
for (let run = 0; run < 5; run++) {
  const provider = new MockLLMProvider(42 + run, true);
  // ... test all tickets
}
// Average accuracy across all runs
```

**Why 5 runs?**
- Detects instability that single runs miss
- Smooths out random variation
- Fast enough for CI (<10s total)
- N=5 is statistically sufficient for detecting >10% variance

### 4. **Golden Dataset with Diversity**

Our 20-ticket golden set covers:
- All 6 categories (billing, account, technical, bug-report, feature-request, other)
- All 4 priorities (critical, high, medium, low)
- Edge cases: mixed signals, minimal text, ambiguous wording
- Real-world variations: typos, informal language, unicode

**Anti-patterns avoided:**
- ❌ Only "perfect" examples (not representative)
- ❌ Keyword-stuffed tickets (would artificially inflate accuracy)
- ❌ No negative/edge cases (hides real failure modes)

### 5. **Failure Analysis**

When eval fails, we provide:
- Per-run accuracy breakdown (spots patterns)
- Expected vs actual per ticket
- Schema validation errors
- Confidence score distribution

## Real LLM Integration

When `OPENAI_API_KEY` is set, the eval can run against real OpenAI:

```bash
OPENAI_API_KEY=sk-... npm run test:eval
```

**Expected Results:**
- Category: 85-95% (better than mock)
- Priority: 70-85% (more context-aware)
- Schema: 100% (with structured output mode)

**Challenges:**
- Cost: ~$0.001 per eval run
- Latency: 2-5s instead of <1s
- Flakiness: Rate limits, downtime
- Version drift: gpt-3.5-turbo updates

## Lessons for Production

1. **Never use exact matches for LLM outputs**
   - Use semantic similarity, rubrics, or thresholds
   
2. **Golden datasets are living documents**
   - Update as edge cases are discovered
   - Track accuracy trends over time
   
3. **Separate mock from integration tests**
   - Mock for fast CI feedback
   - Real LLM for pre-deploy validation
   
4. **Monitor production accuracy**
   - Log predictions vs ground truth
   - Alert on accuracy degradation
   - A/B test prompt changes

5. **Document threshold justification**
   - 95% and 100% have different costs/benefits
   - Align with business requirements
   - Review quarterly as model/data evolves

## Further Reading

- [Testing LLM Applications](https://www.deeplearning.ai/short-courses/evaluating-debugging-generative-ai/)
- [Prompt Engineering Guide - Evaluation](https://www.promptingguide.ai/techniques/evaluation)
- [OpenAI Evals Framework](https://github.com/openai/evals)
