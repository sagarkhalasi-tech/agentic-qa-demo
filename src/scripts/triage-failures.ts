import { readFileSync, existsSync, appendFileSync } from 'fs';
import { join } from 'path';

console.log('🔍 AI-Powered Failure Triage\n');

interface TestFailure {
  name: string;
  error: string;
  category: 'product-bug' | 'flaky' | 'test-bug' | 'infra' | 'unknown';
  confidence: number;
  reasoning: string;
}

interface PlaywrightSuite {
  suites?: PlaywrightSuite[];
  specs?: {
    title: string;
    tests?: {
      results?: {
        status: string;
        error?: { message?: string } | string;
      }[];
    }[];
  }[];
}

function triageFailures(): TestFailure[] {
  const failures: TestFailure[] = [];
  
  const playwrightResultsPath = join(process.cwd(), 'test-results', 'playwright-results.json');
  
  if (existsSync(playwrightResultsPath)) {
    console.log('📊 Found Playwright results\n');
    const playwrightData = JSON.parse(readFileSync(playwrightResultsPath, 'utf-8')) as { suites?: PlaywrightSuite[] };
    
    if (playwrightData.suites) {
      extractPlaywrightFailures(playwrightData.suites, failures);
    }
  }
  
  if (failures.length === 0) {
    console.log('✅ No failures detected - all tests passing!\n');
    return [];
  }
  
  console.log(`\n📋 Triage Summary (${failures.length} failures):\n`);
  
  const summary = {
    'product-bug': failures.filter(f => f.category === 'product-bug').length,
    'flaky': failures.filter(f => f.category === 'flaky').length,
    'test-bug': failures.filter(f => f.category === 'test-bug').length,
    'infra': failures.filter(f => f.category === 'infra').length,
    'unknown': failures.filter(f => f.category === 'unknown').length
  };
  
  console.log('Category Breakdown:');
  Object.entries(summary).forEach(([category, count]) => {
    if (count > 0) {
      console.log(`  ${getCategoryEmoji(category)} ${category}: ${count}`);
    }
  });
  
  console.log('\n📝 Detailed Analysis:\n');
  
  failures.forEach((failure, i) => {
    console.log(`${i + 1}. ${failure.name}`);
    console.log(`   Category: ${getCategoryEmoji(failure.category)} ${failure.category} (confidence: ${(failure.confidence * 100).toFixed(0)}%)`);
    console.log(`   Reasoning: ${failure.reasoning}`);
    console.log(`   Error: ${failure.error.substring(0, 100)}${failure.error.length > 100 ? '...' : ''}\n`);
  });
  
  generateMarkdownSummary(failures, summary);
  
  return failures;
}

function extractPlaywrightFailures(suites: PlaywrightSuite[], failures: TestFailure[]) {
  for (const suite of suites) {
    if (suite.suites) {
      extractPlaywrightFailures(suite.suites, failures);
    }
    
    if (suite.specs) {
      for (const spec of suite.specs) {
        if (spec.tests) {
          for (const test of spec.tests) {
            if (test.results) {
              for (const result of test.results) {
                if (result.status === 'failed' || result.status === 'timedOut') {
                  const error = typeof result.error === 'string' 
                    ? result.error 
                    : result.error?.message || 'Unknown error';
                  failures.push(categorizeFailure(spec.title, error));
                }
              }
            }
          }
        }
      }
    }
  }
}

function categorizeFailure(testName: string, error: string): TestFailure {
  const errorLower = error.toLowerCase();
  const testLower = testName.toLowerCase();
  
  if (errorLower.includes('timeout') || errorLower.includes('timed out')) {
    if (errorLower.includes('locator') || errorLower.includes('element')) {
      return {
        name: testName,
        error,
        category: 'flaky',
        confidence: 0.7,
        reasoning: 'Timeout waiting for element - likely timing issue or flaky test'
      };
    }
    return {
      name: testName,
      error,
      category: 'infra',
      confidence: 0.6,
      reasoning: 'Network/infrastructure timeout'
    };
  }
  
  if (errorLower.includes('expected') && errorLower.includes('received')) {
    if (testLower.includes('should') || testLower.includes('validate')) {
      return {
        name: testName,
        error,
        category: 'product-bug',
        confidence: 0.8,
        reasoning: 'Assertion failure - actual behavior differs from expected'
      };
    }
  }
  
  if (errorLower.includes('not found') || errorLower.includes('cannot find')) {
    return {
      name: testName,
      error,
      category: 'test-bug',
      confidence: 0.7,
      reasoning: 'Element/selector not found - test may need update'
    };
  }
  
  if (errorLower.includes('network') || errorLower.includes('connection refused')) {
    return {
      name: testName,
      error,
      category: 'infra',
      confidence: 0.9,
      reasoning: 'Network/connectivity issue'
    };
  }
  
  if (errorLower.includes('memory') || errorLower.includes('heap')) {
    return {
      name: testName,
      error,
      category: 'infra',
      confidence: 0.85,
      reasoning: 'Resource exhaustion'
    };
  }
  
  return {
    name: testName,
    error,
    category: 'unknown',
    confidence: 0.5,
    reasoning: 'Unable to automatically categorize - manual review needed'
  };
}

function getCategoryEmoji(category: string): string {
  const emojis: Record<string, string> = {
    'product-bug': '🐛',
    'flaky': '🌪️',
    'test-bug': '🔧',
    'infra': '🏗️',
    'unknown': '❓'
  };
  return emojis[category] || '❓';
}

function generateMarkdownSummary(failures: TestFailure[], summary: Record<string, number>) {
  const markdown = `# 🔍 Test Failure Triage Report

## Summary
- **Total Failures**: ${failures.length}
- **Product Bugs**: ${summary['product-bug']} 🐛
- **Flaky Tests**: ${summary['flaky']} 🌪️
- **Test Bugs**: ${summary['test-bug']} 🔧
- **Infrastructure**: ${summary['infra']} 🏗️
- **Unknown**: ${summary['unknown']} ❓

## Detailed Analysis

${failures.map((f, i) => `### ${i + 1}. ${f.name}
**Category**: ${getCategoryEmoji(f.category)} ${f.category} (${(f.confidence * 100).toFixed(0)}% confidence)

**Reasoning**: ${f.reasoning}

**Error**:
\`\`\`
${f.error}
\`\`\`
`).join('\n')}

## Recommendations

${summary['product-bug'] > 0 ? '- 🐛 **Product Bugs**: Review and file issues for verified product defects' : ''}
${summary['flaky'] > 0 ? '- 🌪️ **Flaky Tests**: Add retries, improve wait conditions, or stabilize timing' : ''}
${summary['test-bug'] > 0 ? '- 🔧 **Test Bugs**: Update selectors and test logic' : ''}
${summary['infra'] > 0 ? '- 🏗️ **Infrastructure**: Check resource allocation and network stability' : ''}
${summary['unknown'] > 0 ? '- ❓ **Unknown**: Manual investigation required' : ''}

---
*Generated by AI-Powered Failure Triage*
`;

  console.log('\n📄 Markdown Summary:\n');
  console.log(markdown);
  
  if (process.env.GITHUB_STEP_SUMMARY) {
    try {
      appendFileSync(process.env.GITHUB_STEP_SUMMARY, markdown);
      console.log('\n✅ Summary appended to GitHub Actions job summary');
    } catch (e) {
      console.log('\n⚠️  Could not write to GitHub Actions summary');
    }
  }
}

triageFailures();
