import { mkdirSync, writeFileSync } from 'fs';
import { join } from 'path';
import { MockLLMProvider } from '../../services/mock-llm-provider.js';
import { goldenDataset } from './golden-dataset.js';
import { ClassifyResponse } from '../../types/schemas.js';

interface EvalResult {
  id: string;
  text: string;
  expected: { category: string; priority: string };
  actual: ClassifyResponse;
  categoryMatch: boolean;
  priorityMatch: boolean;
  schemaValid: boolean;
  error?: string;
}

interface EvalSummary {
  totalTests: number;
  runs: number;
  categoryAccuracy: number;
  priorityAccuracy: number;
  overallAccuracy: number;
  schemaValidityRate: number;
  categoryAccuracyByRun: number[];
  priorityAccuracyByRun: number[];
  passed: boolean;
  details: {
    categoryThreshold: number;
    priorityThreshold: number;
    schemaThreshold: number;
  };
}

const CATEGORY_THRESHOLD = 0.75;
const PRIORITY_THRESHOLD = 0.65;
const SCHEMA_VALIDITY_THRESHOLD = 1.0;
const NUM_RUNS = 5;

async function runEvaluation(): Promise<EvalSummary> {
  console.log('🧪 Running LLM Evaluation Tests');
  console.log(`Dataset: ${goldenDataset.length} tickets`);
  console.log(`Runs: ${NUM_RUNS}`);
  console.log(`Thresholds: Category ${CATEGORY_THRESHOLD * 100}%, Priority ${PRIORITY_THRESHOLD * 100}%, Schema ${SCHEMA_VALIDITY_THRESHOLD * 100}%\n`);

  const allResults: EvalResult[] = [];
  const categoryAccuracyByRun: number[] = [];
  const priorityAccuracyByRun: number[] = [];

  for (let run = 0; run < NUM_RUNS; run++) {
    console.log(`Run ${run + 1}/${NUM_RUNS}...`);
    
    const provider = new MockLLMProvider(42 + run, true);
    const runResults: EvalResult[] = [];

    for (const ticket of goldenDataset) {
      try {
        const result = await provider.classify(ticket.text);
        
        const evalResult: EvalResult = {
          id: ticket.id,
          text: ticket.text,
          expected: {
            category: ticket.expectedCategory,
            priority: ticket.expectedPriority
          },
          actual: result,
          categoryMatch: result.category === ticket.expectedCategory,
          priorityMatch: result.priority === ticket.expectedPriority,
          schemaValid: isSchemaValid(result)
        };
        
        runResults.push(evalResult);
        allResults.push(evalResult);
      } catch (error) {
        const evalResult: EvalResult = {
          id: ticket.id,
          text: ticket.text,
          expected: {
            category: ticket.expectedCategory,
            priority: ticket.expectedPriority
          },
          actual: { category: 'other', priority: 'low', confidence: 0, summary: '' },
          categoryMatch: false,
          priorityMatch: false,
          schemaValid: false,
          error: error instanceof Error ? error.message : String(error)
        };
        
        runResults.push(evalResult);
        allResults.push(evalResult);
      }
    }

    const categoryMatches = runResults.filter(r => r.categoryMatch).length;
    const priorityMatches = runResults.filter(r => r.priorityMatch).length;
    const categoryAcc = categoryMatches / runResults.length;
    const priorityAcc = priorityMatches / runResults.length;
    
    categoryAccuracyByRun.push(categoryAcc);
    priorityAccuracyByRun.push(priorityAcc);
    
    console.log(`  Category: ${(categoryAcc * 100).toFixed(1)}%, Priority: ${(priorityAcc * 100).toFixed(1)}%`);
  }

  const categoryMatches = allResults.filter(r => r.categoryMatch).length;
  const priorityMatches = allResults.filter(r => r.priorityMatch).length;
  const schemaValid = allResults.filter(r => r.schemaValid).length;
  const bothMatch = allResults.filter(r => r.categoryMatch && r.priorityMatch).length;

  const categoryAccuracy = categoryMatches / allResults.length;
  const priorityAccuracy = priorityMatches / allResults.length;
  const overallAccuracy = bothMatch / allResults.length;
  const schemaValidityRate = schemaValid / allResults.length;

  const passed = 
    categoryAccuracy >= CATEGORY_THRESHOLD &&
    priorityAccuracy >= PRIORITY_THRESHOLD &&
    schemaValidityRate >= SCHEMA_VALIDITY_THRESHOLD;

  console.log('\n📊 Evaluation Summary:');
  console.log(`Category Accuracy: ${(categoryAccuracy * 100).toFixed(1)}% (threshold: ${CATEGORY_THRESHOLD * 100}%) ${categoryAccuracy >= CATEGORY_THRESHOLD ? '✅' : '❌'}`);
  console.log(`Priority Accuracy: ${(priorityAccuracy * 100).toFixed(1)}% (threshold: ${PRIORITY_THRESHOLD * 100}%) ${priorityAccuracy >= PRIORITY_THRESHOLD ? '✅' : '❌'}`);
  console.log(`Overall Accuracy: ${(overallAccuracy * 100).toFixed(1)}%`);
  console.log(`Schema Validity: ${(schemaValidityRate * 100).toFixed(1)}% (threshold: ${SCHEMA_VALIDITY_THRESHOLD * 100}%) ${schemaValidityRate >= SCHEMA_VALIDITY_THRESHOLD ? '✅' : '❌'}`);
  console.log(`\nResult: ${passed ? '✅ PASSED' : '❌ FAILED'}`);

  const summary: EvalSummary = {
    totalTests: goldenDataset.length,
    runs: NUM_RUNS,
    categoryAccuracy,
    priorityAccuracy,
    overallAccuracy,
    schemaValidityRate,
    categoryAccuracyByRun,
    priorityAccuracyByRun,
    passed,
    details: {
      categoryThreshold: CATEGORY_THRESHOLD,
      priorityThreshold: PRIORITY_THRESHOLD,
      schemaThreshold: SCHEMA_VALIDITY_THRESHOLD
    }
  };

  return summary;
}

function isSchemaValid(result: ClassifyResponse): boolean {
  const validCategories = ['billing', 'technical', 'account', 'feature-request', 'bug-report', 'other'];
  const validPriorities = ['critical', 'high', 'medium', 'low'];
  
  return (
    validCategories.includes(result.category) &&
    validPriorities.includes(result.priority) &&
    result.confidence >= 0 &&
    result.confidence <= 1 &&
    typeof result.summary === 'string' &&
    result.summary.length > 0 &&
    result.summary.length <= 500
  );
}

const summary = await runEvaluation();

const outDir = join(process.cwd(), 'reports', 'eval');
mkdirSync(outDir, { recursive: true });
writeFileSync(join(outDir, 'latest.json'), JSON.stringify({
  timestamp: new Date().toISOString(),
  categoryAccuracy: summary.categoryAccuracy,
  priorityAccuracy: summary.priorityAccuracy,
  schemaValidityRate: summary.schemaValidityRate,
  overallAccuracy: summary.overallAccuracy,
  runs: summary.runs,
  totalTests: summary.totalTests,
  passed: summary.passed
}, null, 2));

process.exit(summary.passed ? 0 : 1);
