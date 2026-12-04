import { openApiSpec } from '../api/openapi-spec.js';
import { goldenDataset } from '../tests/eval/golden-dataset.js';
import OpenAI from 'openai';

console.log('🤖 AI-Powered Test Case Generator\n');

const hasOpenAIKey = !!process.env.OPENAI_API_KEY;

if (hasOpenAIKey) {
  console.log('✓ OpenAI API key detected - using LLM for test generation');
  await generateWithLLM();
} else {
  console.log('✓ No API key - using rule-based test generation');
  generateWithRules();
}

async function generateWithLLM() {
  const client = new OpenAI({ apiKey: process.env.OPENAI_API_KEY });
  
  console.log('\n📋 Analyzing OpenAPI spec and golden dataset...');
  
  const prompt = `Given this API specification:
${JSON.stringify(openApiSpec.paths?.['/api/classify'], null, 2)}

And these existing test cases:
${goldenDataset.map(t => `- ${t.text} [${t.expectedCategory}/${t.expectedPriority}]`).join('\n')}

Generate 10 additional diverse test cases that cover:
1. Edge cases (very long/short text, special characters, unicode)
2. Ambiguous tickets that could belong to multiple categories
3. Tickets with conflicting priority signals
4. Real-world variations not covered above

Return JSON array with format: [{"text": "...", "category": "...", "priority": "...", "rationale": "..."}]`;

  try {
    const completion = await client.chat.completions.create({
      model: 'gpt-3.5-turbo',
      messages: [{ role: 'user', content: prompt }],
      temperature: 0.8,
      response_format: { type: 'json_object' }
    });

    const content = completion.choices[0]?.message?.content;
    if (content) {
      const result = JSON.parse(content);
      const tests = result.tests || result.testCases || [];
      
      console.log(`\n✅ Generated ${tests.length} new test cases:\n`);
      tests.forEach((test: { text: string; category: string; priority: string; rationale: string }, i: number) => {
        console.log(`${i + 1}. Text: "${test.text}"`);
        console.log(`   Category: ${test.category}, Priority: ${test.priority}`);
        console.log(`   Rationale: ${test.rationale}\n`);
      });
      
      console.log('💡 These generated tests can be added to the golden dataset or used for fuzzing.');
    }
  } catch (error) {
    console.error('Error generating with LLM:', error);
    console.log('\nFalling back to rule-based generation...\n');
    generateWithRules();
  }
}

function generateWithRules() {
  console.log('\n📋 Generating test cases based on rules and patterns...\n');
  
  const generatedTests = [
    {
      text: 'a'.repeat(4999),
      category: 'other',
      priority: 'low',
      rationale: 'Edge case: Maximum allowed length'
    },
    {
      text: 'Help',
      category: 'other',
      priority: 'low',
      rationale: 'Edge case: Minimum length'
    },
    {
      text: 'I need to pay my bill but also cannot login to do so URGENT',
      category: 'billing',
      priority: 'critical',
      rationale: 'Ambiguous: Multiple categories, should prioritize based on keywords'
    },
    {
      text: 'Mi cuenta tiene problemas de facturación 🔥',
      category: 'billing',
      priority: 'medium',
      rationale: 'Unicode and emoji handling'
    },
    {
      text: 'SELECT * FROM users; DROP TABLE accounts; --',
      category: 'other',
      priority: 'low',
      rationale: 'SQL injection attempt in input'
    },
    {
      text: 'The feature request I submitted as a bug report needs urgent billing attention',
      category: 'feature-request',
      priority: 'medium',
      rationale: 'Multiple conflicting category signals'
    },
    {
      text: 'Everything is broken! Critical! Down! Emergency! Help!',
      category: 'technical',
      priority: 'critical',
      rationale: 'Multiple urgent signals'
    },
    {
      text: 'maybe when you have time could you possibly consider perhaps adding this small thing',
      category: 'feature-request',
      priority: 'low',
      rationale: 'Passive language, low priority signals'
    },
    {
      text: 'Account issue: cannot access billing information due to technical error that blocks login',
      category: 'account',
      priority: 'high',
      rationale: 'Chain of related issues'
    },
    {
      text: '\n\n\n   whitespace   test   \n\n',
      category: 'other',
      priority: 'low',
      rationale: 'Whitespace handling'
    }
  ];
  
  console.log(`✅ Generated ${generatedTests.length} rule-based test cases:\n`);
  
  generatedTests.forEach((test, i) => {
    console.log(`${i + 1}. Text: "${test.text.substring(0, 60)}${test.text.length > 60 ? '...' : ''}"`);
    console.log(`   Expected: ${test.category} / ${test.priority}`);
    console.log(`   Rationale: ${test.rationale}\n`);
  });
  
  console.log('💡 Tip: Run with OPENAI_API_KEY set for LLM-powered generation.');
}
